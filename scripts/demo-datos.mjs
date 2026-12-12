import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const accountDefinitions = {
  empresa: { mailbox: "empresa", role: "empresa", full_name: "Plásticos del Caribe S.A.S.", company_name: "Plásticos del Caribe S.A.S." },
  org: { mailbox: "organizacion", role: "organizacion", full_name: "Asociación Recicladores La Boquilla", company_name: "Asociación Recicladores La Boquilla" },
  "reciclador-1": { mailbox: "reciclador1", role: "reciclador", subrole: "miembro", full_name: "Lina Martínez" },
  "reciclador-2": { mailbox: "reciclador2", role: "reciclador", subrole: "miembro", full_name: "Andrés Rojas" },
  individual: { mailbox: "independiente", role: "reciclador", subrole: "individual", full_name: "Camila Torres" },
  persona: { mailbox: "avistador", role: "avistador", subrole: "persona", full_name: "María Pérez" },
  comercio: { mailbox: "hotel", role: "avistador", subrole: "comercio", full_name: "Hotel Brisa de Bocagrande", company_name: "Hotel Brisa de Bocagrande" },
};

const loosePet = "Cristal suelto";
const compactedPet = "Cristal compactado";
const spotDefinitions = {
  bocagrande: { title: "Botellas en Playa de Bocagrande", lat: 10.40479, lng: -75.55578, est_kg: 25, reporter: "comercio", presentation: loosePet },
  boquilla: { title: "Botellas en Playa La Boquilla", lat: 10.47840, lng: -75.49536, est_kg: 45, reporter: "persona", presentation: compactedPet },
  castillogrande: { title: "Envases en Playa de Castillogrande", lat: 10.39316, lng: -75.55952, est_kg: 18, reporter: "comercio", presentation: "Verde" },
  cienaga: { title: "Plásticos en la bocana de la Ciénaga de la Virgen", lat: 10.45200, lng: -75.50719, est_kg: 55, reporter: "persona", presentation: "Ambar" },
  angola: { title: "Botellas junto al Canal Juan Angola", lat: 10.44219, lng: -75.53233, est_kg: 32, reporter: "persona", presentation: compactedPet },
  getsemani: { title: "Envases en la Plaza de la Trinidad, Getsemaní", lat: 10.42061, lng: -75.54540, est_kg: 12, reporter: "persona", presentation: "Ambar" },
  marbella: { title: "Botellas en Playa de Marbella", lat: 10.43520, lng: -75.53913, est_kg: 38, reporter: "comercio", presentation: loosePet },
  manga: { title: "Envases en el sector portuario de Manga", lat: 10.40615, lng: -75.53421, est_kg: 26, reporter: "comercio", presentation: "Verde" },
};

const offerDefinitions = [
  {
    name: "Envases de zonas turísticas", stage: "pendiente", presentation: "Ambar",
    condition: "limpio", quantity: 90, price: 850,
    terms: "Entregar en sacos rotulados, separados por color.", routes: [],
  },
  {
    name: "Recolección en playas urbanas", stage: "en_proceso", presentation: loosePet,
    condition: "limpio", quantity: 60, price: 2100,
    terms: "Entregar botellas escurridas en el punto de acopio.",
    routes: [
      { collector: "reciclador-2", spot: "bocagrande", notes: "Punto de encuentro junto al paseo marítimo." },
      { collector: "reciclador-1", spot: "marbella", weight: 35, origin: "Playa de Marbella" },
    ],
  },
  {
    name: "Circuito de la bahía", stage: "enviado", presentation: "Verde",
    condition: "suelto", quantity: 42, price: 1100,
    terms: "Separar PET verde y pesar cada saco antes del despacho.",
    routes: [
      { collector: "reciclador-1", spot: "castillogrande", weight: 18, origin: "Playa de Castillogrande" },
      { collector: "reciclador-2", spot: "manga", weight: 24, origin: "Sector portuario de Manga" },
    ],
  },
  {
    name: "Recuperación de playa y canal", stage: "recibido", presentation: compactedPet,
    condition: "compactado", quantity: 75, price: 2500,
    terms: "Compactar en el acopio y entregar el lote en horario de la mañana.",
    routes: [
      { collector: "reciclador-1", spot: "boquilla", weight: 45, origin: "Playa La Boquilla" },
      { collector: "reciclador-2", spot: "angola", weight: 30, origin: "Canal Juan Angola" },
    ],
  },
];

async function readLocalConfig() {
  let source;
  try {
    source = await readFile(".env.local", "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
  const config = {};
  for (const line of source.split(/\r?\n/)) {
    const entry = /^\s*(?:export\s+)?(\w+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^#]*))/.exec(line);
    if (entry) config[entry[1]] = (entry[2] ?? entry[3] ?? entry[4]).trim();
  }
  return config;
}

class MissingSupabaseConfig extends Error {}

// ---------- Fotos de evidencia ----------
// En DEMO_FOTOS (por defecto scripts/demo-fotos) cada foco usa <clave>.jpg y su
// entrega <clave>-entrega.jpg (si no existe, la del foco). Claves: las de
// spotDefinitions. Ver scripts/demo-fotos/README.md.
const PHOTO_TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // el mismo limite que la app (src/lib/storage.ts)

async function loadPhotos(dir) {
  let names;
  try {
    names = await readdir(dir);
  } catch (error) {
    if (error.code === "ENOENT") return new Map();
    throw error;
  }
  const photos = new Map();
  for (const name of names) {
    const ext = extname(name).toLowerCase();
    if (!PHOTO_TYPES[ext]) continue;
    const bytes = await readFile(join(dir, name));
    assert.ok(bytes.length <= MAX_PHOTO_BYTES, `${name} pesa mas de 4 MB; reducela antes de subirla`);
    photos.set(name.slice(0, -ext.length).toLowerCase(), { name, bytes, ext, type: PHOTO_TYPES[ext] });
  }
  return photos;
}

const uploaded = new Map();

/** Sube la foto con la sesion de la cuenta y devuelve su URL publica (una vez por archivo y cuenta). */
async function uploadPhoto(account, photo) {
  const cacheKey = `${account.id}:${photo.name}`;
  if (uploaded.has(cacheKey)) return uploaded.get(cacheKey);
  // Ruta opaca, como la app: la URL publica no revela el id del usuario.
  const path = `${randomUUID()}/${randomUUID()}${photo.ext}`;
  const { error } = await account.db.storage.from("evidence")
    .upload(path, photo.bytes, { contentType: photo.type });
  if (error) throw new Error(`No se pudo subir ${photo.name}: ${error.message}`);
  const url = account.db.storage.from("evidence").getPublicUrl(path).data.publicUrl;
  uploaded.set(cacheKey, url);
  return url;
}

async function step(label, run) {
  try {
    const result = await run();
    console.log(`OK  ${label}`);
    return result;
  } catch (error) {
    console.error(`FALLA  ${label}: ${error?.message ?? String(error)}`);
    throw error;
  }
}

async function loadConfig() {
  const local = await readLocalConfig();
  const value = (name) => process.env[name] || local[name];
  const url = value("NEXT_PUBLIC_SUPABASE_URL");
  const key = value("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const emailBase = value("DEMO_EMAIL_BASE");
  const emailDomain = value("DEMO_EMAIL_DOMAIN");
  if (!url || !key) {
    throw new MissingSupabaseConfig("Define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en el entorno o en .env.local para el proyecto de demo.");
  }
  let emailFor = (alias, mailbox) => emailDomain ? `${alias}.demo@${emailDomain}` : `${mailbox}@reciclo.demo`;
  if (emailBase) {
    const address = /^([^@\s]+)@([^@\s]+)$/.exec(emailBase);
    if (!address) throw new Error("DEMO_EMAIL_BASE debe ser una dirección de correo válida, como persona@gmail.com.");
    const [, mailbox, domain] = address;
    emailFor = (alias) => `${mailbox}+${alias}@${domain}`;
  }
  return {
    url, key, password: value("DEMO_PASSWORD") || "Reciclo2026!", emailFor,
    photosDir: value("DEMO_FOTOS") || join("scripts", "demo-fotos"),
  };
}

// newInviteCode: solo para miembros; se llama si hay que registrar la cuenta (0006: un codigo por registro).
async function openAccount(db, email, password, metadata, expectedOrg, newInviteCode) {
  const signedIn = await db.auth.signInWithPassword({ email, password });
  let session = signedIn.data.session;
  if (signedIn.error?.code === "email_not_confirmed") {
    throw new Error("Confirma el correo de esta cuenta demo en Supabase Auth y vuelve a ejecutar el script.");
  }
  if (signedIn.error) {
    if (signedIn.error.code !== "invalid_credentials") throw signedIn.error;
    const signUpData = newInviteCode ? { ...metadata, invite_code: await newInviteCode() } : metadata;
    const { data, error } = await db.auth.signUp({ email, password, options: { data: signUpData } });
    if (error?.code === "user_already_exists" || error?.code === "email_exists" || data.user?.identities?.length === 0) {
      throw new Error("La cuenta demo ya existe. Usa su contraseña actual en DEMO_PASSWORD.");
    }
    if (error) throw error;
    session = data.session;
  }
  if (!session) {
    throw new Error('Para cuentas nuevas, desactiva "Confirm email" en el proyecto de demo o confirma los correos y vuelve a ejecutar el script.');
  }

  const { data: profile } = await db.from("profiles").select("id,role,subrole,org_id")
    .eq("id", session.user.id).single().throwOnError();
  assert.equal(profile.role, metadata.role, "El correo ya pertenece a un perfil con otro rol");
  assert.equal(profile.subrole, metadata.subrole ?? null, "El correo ya pertenece a un perfil con otro subrol");
  if (expectedOrg) assert.equal(profile.org_id, expectedOrg, "El reciclador pertenece a otra organización");
  if (profile.role === "organizacion" || profile.role === "reciclador") {
    assert.ok(profile.org_id, "El perfil no tiene organización");
  }
  return { db, email, id: profile.id, orgId: profile.org_id };
}

async function ensureSpot(reporter, material, spot, photo) {
  const { data: existing } = await reporter.db.from("spots").select("id,photo_url")
    .eq("reporter_id", reporter.id).eq("title", spot.title).maybeSingle().throwOnError();
  if (existing) {
    // Focos creados antes sin foto: el autor puede completar photo_url.
    if (!existing.photo_url && photo) {
      await reporter.db.from("spots").update({ photo_url: await uploadPhoto(reporter, photo) })
        .eq("id", existing.id).throwOnError();
    }
    return existing.id;
  }
  const { data: created } = await reporter.db.from("spots").insert({
    reporter_id: reporter.id, material_type_id: material, title: spot.title,
    lat: spot.lat, lng: spot.lng, est_kg: spot.est_kg,
    photo_url: photo ? await uploadPhoto(reporter, photo) : null,
  }).select("id").single().throwOnError();
  return created.id;
}

async function ensureOffer(company, material, spec) {
  const terms = `Demo · ${spec.name}. ${spec.terms}`;
  const fields = "id,status,accepted_by_org,material_type_id,material_condition";
  const { data: existing } = await company.db.from("offers").select(fields)
    .eq("company_id", company.id).eq("delivery_conditions", terms).maybeSingle().throwOnError();
  if (existing) return existing;
  const { data: created } = await company.db.from("offers").insert({
    company_id: company.id, material_type_id: material, material_condition: spec.condition,
    quantity_kg: spec.quantity, price_per_kg: spec.price, delivery_conditions: terms,
  }).select(fields).single().throwOnError();
  return created;
}

async function ensureRoute(org, offer, collector, spotId, spec) {
  const { data: existing } = await org.db.from("routes").select("id,status")
    .eq("offer_id", offer.id).eq("collector_id", collector.id).eq("spot_id", spotId).maybeSingle().throwOnError();
  if (existing) return existing;
  const { data: id } = await org.db.rpc("assign_route", {
    p_offer: offer.id, p_collector: collector.id, p_spot: spotId, p_notes: spec.notes ?? null,
  }).throwOnError();
  return { id, status: "asignada" };
}

// Entregas que ya existian sin foto: la app no deja editar photo_url (no hay
// politica de update en collections), asi que se suben las fotos y se junta el
// SQL para pegarlo en el SQL Editor.
const photoBackfill = [];

async function ensureCollection(org, offer, collector, route, spec, photo) {
  if (route.status === "asignada") {
    const { data: id } = await collector.db.rpc("submit_collection", {
      p_route: route.id, p_weight: spec.weight, p_material: offer.material_type_id,
      p_condition: offer.material_condition, p_origin: spec.origin,
      p_photo: photo ? await uploadPhoto(collector, photo) : null,
    }).throwOnError();
    return { id, review: "pendiente" };
  }
  const { data: existing } = await org.db.from("collections").select("id,review,photo_url")
    .eq("route_id", route.id).single().throwOnError();
  if (!existing.photo_url && photo) {
    photoBackfill.push({ id: existing.id, url: await uploadPhoto(collector, photo) });
  }
  return existing;
}

async function loadOffer(accounts, spots, material, spec, photos) {
  const { empresa: company, org } = accounts;
  const offer = await ensureOffer(company, material, spec);
  if (spec.stage === "pendiente") return offer.id;

  const { data: existingBatch } = await company.db.from("shipments").select("id,status")
    .eq("offer_id", offer.id).maybeSingle().throwOnError();
  let batch = existingBatch;

  if (!batch) {
    if (offer.status === "pendiente") {
      await org.db.rpc("accept_offer", { p_offer: offer.id }).throwOnError();
    } else {
      assert.equal(offer.status, "en_proceso", "La oferta demo debe estar pendiente o en proceso");
      assert.equal(offer.accepted_by_org, org.orgId, "Otra organización aceptó esta oferta demo");
    }

    for (const routeSpec of spec.routes) {
      const collector = accounts[routeSpec.collector];
      const spotId = spots[routeSpec.spot];
      const title = spotDefinitions[routeSpec.spot].title;
      const route = await step(`Ruta · ${title}`, () => ensureRoute(org, offer, collector, spotId, routeSpec));
      if (routeSpec.weight === undefined) continue;
      const photo = photos.get(`${routeSpec.spot}-entrega`) ?? photos.get(routeSpec.spot);
      const collection = await step(`Entrega · ${title}`, () => ensureCollection(org, offer, collector, route, routeSpec, photo));
      if (spec.stage !== "en_proceso" && collection.review === "pendiente") {
        await step(`Aprobar entrega · ${title}`, () => org.db.rpc("review_collection", {
          p_collection: collection.id, p_approve: true,
        }).throwOnError());
      }
    }

    if (spec.stage !== "en_proceso") {
      const { data: id } = await step(`Enviar lote · ${spec.name}`, () => org.db.rpc("ship_batch", {
        p_offer: offer.id,
      }).throwOnError());
      batch = { id, status: "enviado" };
    }
  }

  if (spec.stage === "recibido" && batch.status === "enviado") {
    await step(`Confirmar recepción · ${spec.name}`, () => company.db.rpc("confirm_receipt", {
      p_shipment: batch.id,
    }).throwOnError());
  }
  return offer.id;
}

async function main() {
  const { url, key, password, emailFor, photosDir } = await step("Leer configuración", loadConfig);
  const photos = await step(`Leer fotos de ${photosDir}`, () => loadPhotos(photosDir));
  const missing = Object.keys(spotDefinitions).filter((key) => !photos.has(key));
  if (missing.length) console.log(`AVISO  Focos sin foto en ${photosDir}: ${missing.join(", ")}`);
  const accounts = {};
  for (const [alias, { mailbox, ...metadata }] of Object.entries(accountDefinitions)) {
    const email = emailFor(alias, mailbox);
    // Los miembros nuevos se registran con una invitacion de un solo uso de la organizacion demo (0004 y 0006).
    const expectedOrg = metadata.subrole === "miembro" ? accounts.org.orgId : undefined;
    const newInviteCode = expectedOrg
      ? () => step(`Generar invitación para ${email}`, async () => {
        const { data } = await accounts.org.db.rpc("create_invite").throwOnError();
        return data.code;
      })
      : undefined;
    accounts[alias] = await step(`Abrir cuenta ${email}`, () => {
      const db = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
      return openAccount(db, email, password, metadata, expectedOrg, newInviteCode);
    });
  }

  const materials = await step("Leer catálogo PET con la sesión de la empresa", async () => {
    const { data } = await accounts.empresa.db.from("material_types").select("id,presentation")
      .eq("category", "PET").throwOnError();
    const catalog = new Map(data.map((row) => [row.presentation, row.id]));
    for (const { presentation } of [...Object.values(spotDefinitions), ...offerDefinitions]) {
      assert.ok(catalog.has(presentation), `El catálogo no contiene PET · ${presentation}. Aplica supabase/seed.sql.`);
    }
    return catalog;
  });

  const spots = {};
  for (const [key, spot] of Object.entries(spotDefinitions)) {
    spots[key] = await step(`Foco · ${spot.title}`, () => ensureSpot(accounts[spot.reporter], materials.get(spot.presentation), spot, photos.get(key)));
  }

  const offerIds = [];
  for (const spec of offerDefinitions) {
    const id = await step(`Oferta · ${spec.name} (${spec.quantity} kg)`, () => loadOffer(accounts, spots, materials.get(spec.presentation), spec, photos));
    offerIds.push(id);
  }

  const { data: batches } = await step("Consultar códigos de lote", () => accounts.empresa.db.from("shipments")
    .select("code,status,total_kg").in("offer_id", offerIds).order("shipped_at").throwOnError());

  console.log("\nUsuarios de demo");
  console.table(Object.entries(accounts).map(([alias, account]) => ({
    correo: account.email, rol: accountDefinitions[alias].role,
    subrol: accountDefinitions[alias].subrole ?? "", contraseña: password,
  })));
  console.log("\nInvitaciones: la organización genera un código de un solo uso (15 minutos) por reciclador con create_invite().");
  console.log("\nLotes de demo");
  console.table(batches.map((batch) => ({
    código: batch.code, estado: batch.status, kg: batch.total_kg,
    ruta: `/lote/${encodeURIComponent(batch.code)}`,
  })));

  if (photoBackfill.length) {
    console.log("\nEntregas de demo que ya existian sin foto. Las fotos ya se subieron;");
    console.log("pega esto en el SQL Editor de Supabase para enlazarlas (solo toca photo_url):\n");
    for (const { id, url } of photoBackfill) {
      console.log(`update public.collections set photo_url = '${url.replaceAll("'", "''")}' where id = '${id}' and photo_url is null;`);
    }
  }
}

try {
  await main();
} catch (error) {
  process.exitCode = error instanceof MissingSupabaseConfig ? 2 : 1;
}
