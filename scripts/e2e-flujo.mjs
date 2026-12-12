import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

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

class ConfigurationError extends Error {}

const INVITE_CODE = /^RYG-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/;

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

/** El paso pasa si la llamada devuelve un error (y su mensaje coincide, si se da un patron). */
function rejects(label, run, pattern) {
  return step(label, async () => {
    const { error } = await run();
    assert.ok(error, "Se esperaba un error y la llamada funcionó");
    if (pattern) assert.match(error.message, pattern);
  });
}

async function main() {
  const local = await step("Leer configuración", readLocalConfig);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || local.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || local.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("FALLA  Define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en el entorno o en .env.local.");
    return 2;
  }

  const domain = process.env.E2E_EMAIL_DOMAIN || local.E2E_EMAIL_DOMAIN || "example.com";
  const runId = Date.now();
  const client = () => createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  async function signUpRequest(tag, role, metadata) {
    const db = client();
    const response = await db.auth.signUp({
      email: `e2e-${tag}-${runId}@${domain}`,
      password: `E2e!${randomUUID()}`,
      options: { data: { role, full_name: `Prueba ${tag}`, ...metadata } },
    });
    return { db, ...response };
  }

  function signUp(role, metadata = {}, tag = role) {
    return step(`Registrar ${tag}`, async () => {
      const { db, data, error } = await signUpRequest(tag, role, metadata);
      if (error) throw error;
      if (!data.session) {
        throw new ConfigurationError('Desactiva "Confirm email" en Supabase Auth para que signUp entregue una sesión.');
      }
      return { db, id: data.session.user.id };
    });
  }

  async function verify(account, table, id, field, expected) {
    await step(`Verificar ${table}.${field} = ${expected}`, async () => {
      const { data } = await account.db.from(table).select(field).eq("id", id).single().throwOnError();
      assert.equal(data[field], expected, `Valor obtenido: ${data[field]}`);
    });
  }

  // ---------- Invitaciones ----------
  const company = await signUp("empresa", { phone: "3001112233" });
  const org = await signUp("organizacion");
  const orgId = await step("Consultar organización del perfil", async () => {
    const { data } = await org.db.from("profiles").select("org_id").eq("id", org.id).single().throwOnError();
    assert.ok(data.org_id, "El perfil no tiene organización");
    return data.org_id;
  });
  const newInvite = (label) => step(label, async () => {
    const { data } = await org.db.rpc("create_invite").throwOnError();
    assert.match(data.code, INVITE_CODE);
    const minutes = (new Date(data.expires_at) - Date.now()) / 60000;
    assert.ok(minutes > 13 && minutes <= 16, `Vence en ${minutes} minutos`);
    return data.code;
  });
  const inviteCode = await newInvite("Generar una invitación de un solo uso (15 minutos)");
  await step("Validar el código sin sesión (minúsculas y espacios)", async () => {
    const typed = inviteCode.toLowerCase().replaceAll("-", " ");
    const { data } = await client().rpc("invite_code_is_valid", { p_code: typed }).throwOnError();
    assert.equal(data, true);
  });
  await step("Rechazar un código inexistente", async () => {
    const { data } = await client().rpc("invite_code_is_valid", { p_code: "RYG-0000-0000" }).throwOnError();
    assert.equal(data, false);
  });
  await rejects("Rechazar registro de miembro con el id de la organización",
    () => signUpRequest("miembro-id", "reciclador", { subrole: "miembro", org_id: orgId }));
  await rejects("Rechazar registro de miembro con código inválido",
    () => signUpRequest("miembro-malo", "reciclador", { subrole: "miembro", invite_code: "RYG-2222-2222" }));
  const collector = await signUp("reciclador", { subrole: "miembro", invite_code: inviteCode });
  await verify(collector, "profiles", collector.id, "org_id", orgId);
  await step("El código usado deja de servir", async () => {
    const { data } = await client().rpc("invite_code_is_valid", { p_code: inviteCode }).throwOnError();
    assert.equal(data, false);
  });
  await rejects("Rechazar un segundo registro con el mismo código",
    () => signUpRequest("miembro-repetido", "reciclador", { subrole: "miembro", invite_code: inviteCode }));
  await step("La organización ve quién usó el código", async () => {
    const { data } = await org.db.from("organization_invites").select("used_by")
      .eq("code", inviteCode).single().throwOnError();
    assert.equal(data.used_by, collector.id);
  });
  await rejects("El miembro no puede generar códigos", () => collector.db.rpc("create_invite"),
    /Solo una organizacion/);
  await step("El miembro no ve filas de organization_invites", async () => {
    const { data } = await collector.db.from("organization_invites").select("code").throwOnError();
    assert.equal(data.length, 0);
  });
  const reporter = await signUp("avistador", { subrole: "persona" });

  // ---------- Reciclador individual sin gestion ----------
  const independent = await signUp("reciclador", { subrole: "individual" }, "independiente");
  const material = await step("Leer un material del catálogo", async () => {
    const { data } = await company.db.from("material_types").select("id").gt("points_per_kg", 0)
      .order("id").limit(1).single().throwOnError();
    return data.id;
  });
  const publishOffer = (label) => step(label, async () => {
    const { data } = await company.db.from("offers").insert({
      company_id: company.id, material_type_id: material, material_condition: "limpio",
      quantity_kg: 10, price_per_kg: 2000,
    }).select("id").single().throwOnError();
    return data.id;
  });
  const offer = await publishOffer("Publicar oferta de 10 kg");
  await rejects("El reciclador individual no puede aceptar ofertas",
    () => independent.db.rpc("accept_offer", { p_offer: offer }), /Solo una organizacion/);
  await rejects("El miembro no puede aceptar ofertas",
    () => collector.db.rpc("accept_offer", { p_offer: offer }), /Solo una organizacion/);

  // ---------- Telefono privado (0012 y 0013) ----------
  await step("La empresa lee su teléfono con my_phone()", async () => {
    const { data } = await company.db.rpc("my_phone").throwOnError();
    assert.equal(data, "3001112233");
  });
  await rejects("Otro usuario no lee el teléfono de la empresa",
    () => reporter.db.from("profiles").select("phone").eq("id", company.id), /permission denied/);
  await step("Otro usuario sí ve el nombre de la empresa", async () => {
    const { data } = await reporter.db.from("profiles").select("full_name,company_name")
      .eq("id", company.id).single().throwOnError();
    assert.ok(data.full_name);
  });

  // ---------- Flujo principal ----------
  await step("Aceptar oferta", () => org.db.rpc("accept_offer", { p_offer: offer }).throwOnError());
  const spot = await step("Reportar foco", async () => {
    const { data } = await reporter.db.from("spots").insert({
      reporter_id: reporter.id, title: "Foco de prueba E2E", lat: 10.4, lng: -75.5, material_type_id: material,
    }).select("id").single().throwOnError();
    return data.id;
  });
  const { data: route } = await step("Asignar ruta con foco", () => org.db.rpc("assign_route", {
    p_offer: offer, p_collector: collector.id, p_spot: spot,
  }).throwOnError());
  await rejects("Rechazar un foco ya asignado", () => org.db.rpc("assign_route", {
    p_offer: offer, p_collector: collector.id, p_spot: spot,
  }), /foco ya fue asignado/);
  const { data: collection } = await step("Entregar 10 kg", () => collector.db.rpc("submit_collection", {
    p_route: route, p_weight: 10, p_material: material, p_condition: "limpio",
  }).throwOnError());
  await step("Aprobar entrega", () => org.db.rpc("review_collection", {
    p_collection: collection, p_approve: true,
  }).throwOnError());
  // Misma seleccion que src/features/collections/queries.ts. Si collections tiene
  // dos FK a una tabla embebida, PostgREST responde PGRST201 (paso con 0007
  // hasta aplicar 0008 y 0010).
  await step("Listar entregas con reciclador, material y oferta, como la app", async () => {
    const { data } = await org.db.from("collections")
      .select("*, collector:profiles(id,full_name), material:material_types(category,presentation), offer:offers(*)")
      .eq("id", collection).single().throwOnError();
    assert.equal(data.collector?.id, collector.id);
    assert.ok(data.material?.category, "Falta el material embebido");
  });
  const { data: shipment } = await step("Enviar lote", () => org.db.rpc("ship_batch", { p_offer: offer }).throwOnError());
  const { data: batch } = await step("Leer código del lote", () => org.db.from("shipments")
    .select("code").eq("id", shipment).single().throwOnError());
  await step("Consultar un ítem de trazabilidad sin sesión", async () => {
    const { data } = await client().rpc("get_batch_trace", { p_code: batch.code }).throwOnError();
    assert.equal(data?.code, batch.code, "El código público no coincide");
    assert.equal(data?.items?.length, 1, "Se esperaba una sola entrega en el lote");
  });
  await step("Confirmar recepción", () => company.db.rpc("confirm_receipt", { p_shipment: shipment }).throwOnError());

  await verify(company, "offers", offer, "status", "completada");
  await verify(company, "shipments", shipment, "status", "recibido");
  await verify(reporter, "spots", spot, "status", "recogido");
  await step("Verificar el progreso del reciclador", async () => {
    const { data } = await collector.db.rpc("my_progress").throwOnError();
    const expected = {
      routes_assigned: 1, routes_open: 0, routes_completed: 1,
      collections_pending: 0, collections_approved: 1, collections_rejected: 0,
      kg_delivered: 10, kg_approved: 10, spots_collected: 1, offers_contributed: 1,
      batches_shipped: 1, batches_received: 1, kg_in_received_batches: 10,
      // 0009: 10 kg aprobados x 2000 COP/kg
      value_generated_cop: 20000, value_in_received_batches_cop: 20000,
    };
    for (const [field, value] of Object.entries(expected)) {
      assert.equal(Number(data[field]), value, `${field}: ${data[field]}`);
    }
    assert.ok(data.last_delivery_at, "Falta la fecha de la última entrega");
  });

  // ---------- Unirse con codigo y regenerarlo ----------
  const joinCode = await newInvite("Generar una invitación para el individual");
  await step("El individual se une a la organización con el código", () => independent.db
    .rpc("join_organization", { p_code: joinCode }).throwOnError());
  await verify(independent, "profiles", independent.id, "subrole", "miembro");
  await verify(independent, "profiles", independent.id, "org_id", orgId);
  await rejects("Un miembro no puede cambiarse de organización",
    () => collector.db.rpc("join_organization", { p_code: joinCode }), /Ya perteneces/);
  const revoked = await newInvite("Generar una invitación para anularla");
  await step("La organización anula la invitación", () => org.db
    .rpc("revoke_invite", { p_code: revoked }).throwOnError());
  await step("El código anulado deja de servir", async () => {
    const { data } = await client().rpc("invite_code_is_valid", { p_code: revoked }).throwOnError();
    assert.equal(data, false);
  });
  const newCode = await newInvite("Generar una invitación para el vecino");
  await rejects("Rechazar become_collector con id de organización",
    () => reporter.db.rpc("become_collector", { p_org: orgId }), /codigo de invitacion/);
  const neighbor = await signUp("avistador", { subrole: "persona" }, "vecino");
  await step("Un avistador se une con el código nuevo", () => neighbor.db
    .rpc("join_organization", { p_code: newCode }).throwOnError());
  await verify(neighbor, "profiles", neighbor.id, "role", "reciclador");
  await step("Convertir avistador en reciclador individual", () => reporter.db.rpc("become_collector", {}).throwOnError());
  await verify(reporter, "profiles", reporter.id, "subrole", "individual");
  return 0;
}

try {
  process.exitCode = await main();
} catch (error) {
  process.exitCode = error instanceof ConfigurationError ? 2 : 1;
}
