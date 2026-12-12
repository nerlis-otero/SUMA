// Pruebas de la base sin Supabase: aplica supabase/migrations/ y seed.sql sobre
// PGlite (Postgres en WebAssembly, en memoria) y recorre las RPC, la RLS y los
// permisos como cada rol. No usa red ni .env.local.
//
// Uso: pnpm sql:test
//      SQL_OMITIR=0004 pnpm sql:test   # sin esas migraciones (prefijos separados por coma)
//      SQL_ORDEN=0001,0002,0003,0005,0007,0004 pnpm sql:test
//          # aplica primero esas, en ese orden, y luego las demas por nombre
//          # (sirve para reproducir el orden real de produccion)
//
// Supabase se imita con lo minimo: roles anon/authenticated/service_role,
// auth.users con raw_user_meta_data y auth.uid() leyendo request.jwt.claim.sub.
// Storage y Realtime no existen aqui (0001 los salta). PGlite usa una sola
// conexion: la concurrencia no se prueba.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const SUPABASE_STUBS = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin;
create schema auth;
grant usage on schema auth to anon, authenticated;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant execute on function auth.uid() to anon, authenticated;
`;

// Migraciones que no se pueden aplicar sin otra: al omitir la base se omiten tambien.
const REQUIRES = { "0006": "0004", "0008": "0007", "0009": "0004", "0010": "0007", "0013": "0012" };
const omit = (process.env.SQL_OMITIR ?? "").split(",").map(s => s.trim()).filter(Boolean);
for (const [migration, base] of Object.entries(REQUIRES)) {
  if (omit.includes(base) && !omit.includes(migration)) omit.push(migration);
}
const order = (process.env.SQL_ORDEN ?? "").split(",").map(s => s.trim()).filter(Boolean);
const rank = f => { const i = order.findIndex(prefix => f.startsWith(prefix)); return i < 0 ? order.length : i; };
const migrations = readdirSync("supabase/migrations").filter(f => f.endsWith(".sql")).sort()
  .filter(f => !omit.some(prefix => f.startsWith(prefix)))
  .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
const applied = name => migrations.some(f => f.startsWith(name));

let passed = 0;
let failed = 0;
let skipped = 0;

function check(label, ok, detail) {
  if (ok) {
    passed++;
    console.log(`OK  ${label}`);
  } else {
    failed++;
    console.error(`FALLA  ${label}${detail ? `: ${detail}` : ""}`);
  }
}

function skip(label, reason) {
  skipped++;
  console.log(`--  ${label} (${reason})`);
}

const section = title => console.log(`\n# ${title}`);

// ---------- Base ----------
async function createDb(files) {
  const instance = new PGlite();
  await instance.exec(SUPABASE_STUBS);
  for (const file of files) await applyMigration(instance, file);
  return instance;
}

async function applyMigration(instance, file) {
  await instance.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
  if (file.startsWith("0001")) await instance.exec(readFileSync("supabase/seed.sql", "utf8"));
}

const db = await createDb(migrations);
console.log(`Migraciones aplicadas: ${migrations.join(", ")} (+ seed.sql)`);

/** Ejecuta una consulta como el usuario dado (null = anon), con RLS activa. */
async function as(user, sql, params = []) {
  try {
    const rows = await db.transaction(async tx => {
      await tx.query(`set local role ${user ? "authenticated" : "anon"}`);
      await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [user ?? ""]);
      return (await tx.query(sql, params)).rows;
    });
    return { ok: true, rows, error: null };
  } catch (error) {
    return { ok: false, rows: [], error: error.message };
  }
}

/** Consulta como superusuario, sin RLS, para comprobar el estado. */
const one = async (sql, params = []) => (await db.query(sql, params)).rows[0];

function allowed(label, result) {
  check(label, result.ok, result.error);
  return result;
}

function denied(label, result, pattern) {
  const matches = !pattern || pattern.test(result.error ?? "");
  check(label, !result.ok && matches, result.ok ? "se permitio" : result.error);
}

/** Sin error y sin filas, o sin permiso: en ambos casos no ve nada. */
function seesNothing(label, result) {
  check(label, !result.ok || result.rows.length === 0, `vio ${result.rows.length} filas`);
}

async function signUp(meta) {
  const id = randomUUID();
  try {
    await db.query("insert into auth.users(id, email, raw_user_meta_data) values ($1, $2, $3)",
      [id, `${id}@prueba.local`, JSON.stringify(meta)]);
    return { ok: true, id, error: null };
  } catch (error) {
    return { ok: false, id: null, error: error.message };
  }
}

async function user(meta) {
  const result = await signUp(meta);
  if (!result.ok) throw new Error(`No se pudo registrar ${meta.role}: ${result.error}`);
  return result.id;
}

const orgOf = async id => (await one("select org_id from profiles where id = $1", [id])).org_id;
const material = (await one("select id from material_types order by id limit 1")).id;

const INVITE_CODE = /^RYG-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/;

/** Codigo para unirse a la organizacion de orgUser: fijo (0004) o de un solo uso (0006). */
async function invite(orgUser) {
  if (applied("0006")) {
    const r = await as(orgUser, "select create_invite() as i");
    if (!r.ok) throw new Error(`create_invite: ${r.error}`);
    return r.rows[0].i.code;
  }
  const orgId = await orgOf(orgUser);
  return (await one("select code from organization_invites where org_id = $1", [orgId]))?.code ?? null;
}

async function member(orgUser, name) {
  const meta = { role: "reciclador", subrole: "miembro", full_name: name };
  if (applied("0004")) meta.invite_code = await invite(orgUser);
  else meta.org_id = await orgOf(orgUser);
  return user(meta);
}

const isValid = async code => (await as(null, "select invite_code_is_valid($1) as v", [code])).rows[0]?.v;

async function offer(company, kg, extra = {}) {
  const r = await as(company,
    `insert into offers(company_id, material_type_id, material_condition, quantity_kg, price_per_kg, expires_at)
     values ($1, $2, 'limpio', $3, 1000, $4) returning id`,
    [company, material, kg, extra.expires_at ?? null]);
  if (!r.ok) throw new Error(`No se pudo crear la oferta: ${r.error}`);
  return r.rows[0].id;
}

async function spot(reporter) {
  const r = await as(reporter,
    "insert into spots(reporter_id, title, lat, lng) values ($1, 'Foco', 10.42, -75.55) returning id", [reporter]);
  if (!r.ok) throw new Error(`No se pudo reportar el foco: ${r.error}`);
  return r.rows[0].id;
}

const rpc = {
  accept: (who, o) => as(who, "select accept_offer($1)", [o]),
  assign: (who, o, collector, s = null) =>
    as(who, "select assign_route($1, $2, $3, 'Notas') as id", [o, collector, s]),
  submit: (who, route, kg) =>
    as(who, "select submit_collection($1, $2, $3, 'limpio', 'Playa', 'evidence/foto.jpg') as id",
      [route, kg, material]),
  review: (who, collection, approve) => as(who, "select review_collection($1, $2)", [collection, approve]),
  ship: (who, o) => as(who, "select ship_batch($1) as id", [o]),
  receive: (who, shipment, kg = null) => as(who, "select confirm_receipt($1, $2)", [shipment, kg]),
};
const idOf = result => result.rows[0]?.id;

// ---------- Registro y roles ----------
section("Registro y roles");
const empresa = await user({ role: "empresa", full_name: "Ana", company_name: "Plasticos SAS" });
const otraEmpresa = await user({ role: "empresa", full_name: "Beto", company_name: "Otra SAS" });
const orgUser = await user({ role: "organizacion", full_name: "Olga", company_name: "Asociacion Norte" });
const org2User = await user({ role: "organizacion", full_name: "Omar", company_name: "Asociacion Sur" });
const orgId = await orgOf(orgUser);
check("la organizacion crea su organizacion", orgId !== null);
const rec = await member(orgUser, "Rafa Gomez");
const rec2 = await member(org2User, "Sara");
check("el miembro queda en su organizacion", (await orgOf(rec)) === orgId);
const individual = await user({ role: "reciclador", subrole: "individual", full_name: "Ines" });
const individualOrg = await one(
  "select o.is_individual from profiles p join organizations o on o.id = p.org_id where p.id = $1", [individual]);
check("el individual tiene organizacion individual", individualOrg?.is_individual === true);
const avistador = await user({ role: "avistador", full_name: "Maria" });
check("el avistador es persona por defecto",
  (await one("select subrole from profiles where id = $1", [avistador])).subrole === "persona");

if (applied("0004")) {
  const code = await invite(orgUser);
  check("el codigo tiene formato RYG-XXXX-XXXX", INVITE_CODE.test(code ?? ""), code);
  check("el individual no tiene codigo", (await one(
    "select count(*)::int n from organization_invites where org_id = $1", [await orgOf(individual)])).n === 0);
  const withOrgId = await signUp({ role: "reciclador", subrole: "miembro", org_id: orgId });
  check("registro de miembro con org_id falla", !withOrgId.ok && /codigo de invitacion/.test(withOrgId.error),
    withOrgId.error);
  const badCode = await signUp({ role: "reciclador", subrole: "miembro", invite_code: "RYG-AAAA-AAAA" });
  check("registro con codigo invalido falla", !badCode.ok && /no valido/.test(badCode.error), badCode.error);
  check("invite_code_is_valid sin sesion", (await isValid(code)) === true);
  const lowercase = await signUp({ role: "reciclador", subrole: "miembro",
    invite_code: code.toLowerCase().replaceAll("-", " ") });
  check("el codigo se normaliza (minusculas y espacios)", lowercase.ok, lowercase.error);
  if (!applied("0006")) {
    allowed("my_invite_code de la organizacion", await as(orgUser, "select my_invite_code()"));
    denied("my_invite_code de un miembro", await as(rec, "select my_invite_code()"));
  }
  const ownInvites = await as(orgUser, "select org_id from organization_invites");
  check("la organizacion solo ve sus codigos",
    ownInvites.rows.length > 0 && ownInvites.rows.every(r => r.org_id === orgId), JSON.stringify(ownInvites.rows));
  seesNothing("un miembro no ve codigos", await as(rec, "select * from organization_invites"));
  seesNothing("anon no ve codigos", await as(null, "select * from organization_invites"));
} else {
  skip("codigos de invitacion", "sin 0004");
}

// ---------- Permisos directos sobre tablas ----------
section("Permisos sobre tablas");
seesNothing("anon no lee ofertas", await as(null, "select id from offers"));
seesNothing("anon no lee perfiles", await as(null, "select id from profiles"));
denied("anon no crea ofertas", await as(null,
  "insert into offers(company_id, material_type_id, material_condition, quantity_kg, price_per_kg) values ($1, $2, 'limpio', 1, 1)",
  [empresa, material]));
denied("organizacion no crea ofertas", await as(orgUser,
  "insert into offers(company_id, material_type_id, material_condition, quantity_kg, price_per_kg) values ($1, $2, 'limpio', 1, 1)",
  [orgUser, material]));
denied("empresa no crea ofertas a nombre de otra", await as(empresa,
  "insert into offers(company_id, material_type_id, material_condition, quantity_kg, price_per_kg) values ($1, $2, 'limpio', 1, 1)",
  [otraEmpresa, material]));
denied("empresa no publica una oferta ya en proceso", await as(empresa,
  "insert into offers(company_id, material_type_id, material_condition, quantity_kg, price_per_kg, status) values ($1, $2, 'limpio', 1, 1, 'en_proceso')",
  [empresa, material]));
denied("oferta con cantidad 0 falla", await as(empresa,
  "insert into offers(company_id, material_type_id, material_condition, quantity_kg, price_per_kg) values ($1, $2, 'limpio', 0, 1)",
  [empresa, material]));
denied("empresa no reporta focos", await as(empresa,
  "insert into spots(reporter_id, title, lat, lng) values ($1, 'x', 0, 0)", [empresa]));
allowed("reciclador reporta focos", await as(rec,
  "insert into spots(reporter_id, title, lat, lng) values ($1, 'Foco del reciclador', 0, 0)", [rec]));
denied("nadie inserta rutas directamente", await as(orgUser,
  "insert into routes(offer_id, org_id, collector_id) select id, $1, $2 from offers limit 1", [orgId, rec]));
denied("nadie inserta entregas directamente", await as(rec,
  "insert into collections(offer_id, org_id, collector_id, material_type_id, material_condition, weight_kg) select id, $1, $2, $3, 'limpio', 1 from offers limit 1",
  [orgId, rec, material]));
denied("nadie se suma puntos directamente", await as(rec,
  "insert into rewards_ledger(profile_id, points, reason) values ($1, 1000, 'x')", [rec]));
denied("un usuario no cambia su propio rol", await as(avistador,
  "update profiles set role = 'organizacion' where id = $1", [avistador]));
const renamed = allowed("un usuario cambia su nombre", await as(avistador,
  "update profiles set full_name = 'Maria P' where id = $1 returning id", [avistador]));
check("el cambio de nombre se guarda", renamed.rows.length === 1);

// ---------- Flujo central ----------
section("Flujo central");
const o1 = await offer(empresa, 20);
denied("un miembro no acepta ofertas", await rpc.accept(rec, o1), /Solo una organizacion/);
denied("una empresa no acepta ofertas", await rpc.accept(empresa, o1), /Solo una organizacion/);
if (applied("0004")) denied("el individual no acepta ofertas", await rpc.accept(individual, o1), /Solo una organizacion/);
allowed("la organizacion acepta la oferta", await rpc.accept(orgUser, o1));
check("oferta en proceso y de la organizacion",
  (await one("select status, accepted_by_org from offers where id = $1", [o1])).accepted_by_org === orgId);
denied("otra organizacion no acepta la misma oferta", await rpc.accept(org2User, o1), /no esta disponible/);
denied("la empresa ya no edita la oferta aceptada",
  await as(empresa, "update offers set quantity_kg = 1 where id = $1 returning id", [o1])
    .then(r => (r.ok && r.rows.length === 0 ? { ok: false, error: "0 filas" } : r)));

denied("otra organizacion no asigna rutas en la oferta", await rpc.assign(org2User, o1, rec2));
denied("no se asigna un reciclador de otra organizacion", await rpc.assign(orgUser, o1, rec2), /no pertenece/);
const foco = await spot(avistador);
const r1 = idOf(allowed("asigna ruta con foco", await rpc.assign(orgUser, o1, rec, foco)));
check("el foco pasa a asignado", (await one("select status from spots where id = $1", [foco])).status === "asignado");
if (applied("0004")) {
  denied("el mismo foco no se asigna dos veces", await rpc.assign(orgUser, o1, rec, foco), /ya fue asignado/);
  denied("el reportante no cambia el estado del foco",
    await as(avistador, "update spots set status = 'reportado' where id = $1", [foco]), /permission denied/);
}
const r2 = idOf(allowed("asigna segunda ruta", await rpc.assign(orgUser, o1, rec)));
const r3 = idOf(allowed("asigna tercera ruta", await rpc.assign(orgUser, o1, rec)));

denied("otro reciclador no entrega en la ruta ajena", await rpc.submit(rec2, r1, 5), /Ruta no encontrada/);
denied("entrega con peso 0 falla", await rpc.submit(rec, r1, 0));
const c1 = idOf(allowed("entrega 15 kg", await rpc.submit(rec, r1, 15)));
check("la ruta queda completada", (await one("select status from routes where id = $1", [r1])).status === "completada");
check("el foco queda recogido", (await one("select status from spots where id = $1", [foco])).status === "recogido");
denied("no entrega dos veces en la misma ruta", await rpc.submit(rec, r1, 5), /ya completada/);
const c2 = idOf(allowed("entrega 12 kg", await rpc.submit(rec, r2, 12)));

denied("el reciclador no revisa entregas", await rpc.review(rec, c1, true), /Solo una organizacion/);
denied("otra organizacion no revisa la entrega", await rpc.review(org2User, c1, true), /no encontrada/);
allowed("aprueba 15 kg", await rpc.review(orgUser, c1, true));
denied("no revisa dos veces", await rpc.review(orgUser, c1, false), /ya revisada/);
const points = await one("select points from rewards_ledger where collection_id = $1", [c1]);
const perKg = (await one("select points_per_kg from material_types where id = $1", [material])).points_per_kg;
check("los puntos son kg x puntos por kg", points?.points === Math.trunc(15 * perKg), JSON.stringify(points));
allowed("rechaza 12 kg", await rpc.review(orgUser, c2, false));
check("la rechazada no da puntos", (await one("select count(*)::int n from rewards_ledger where collection_id = $1", [c2])).n === 0);
seesNothing("el reciclador no ve puntos ajenos", await as(rec, "select * from rewards_ledger where profile_id <> $1", [rec]));

denied("no envia con 15 de 20 kg", await rpc.ship(orgUser, o1), /Faltan 5/);
const c3 = idOf(allowed("entrega 10 kg", await rpc.submit(rec, r3, 10)));
allowed("aprueba 10 kg", await rpc.review(orgUser, c3, true));
denied("el reciclador no envia el lote", await rpc.ship(rec, o1), /Solo una organizacion/);
denied("otra organizacion no envia el lote", await rpc.ship(org2User, o1), /no encontrada/);
const ship1 = idOf(allowed("envia el lote", await rpc.ship(orgUser, o1)));
const lote = await one("select code, total_kg from shipments where id = $1", [ship1]);
check("el lote suma las aprobadas (25 kg)", Number(lote.total_kg) === 25, lote.total_kg);
check("codigo LOTE-XXXXXXXX", /^LOTE-[0-9A-F]{8}$/.test(lote.code), lote.code);
check("el lote tiene solo las 2 aprobadas",
  (await one("select count(*)::int n from shipment_items where shipment_id = $1", [ship1])).n === 2);

const trace = (await as(null, "select get_batch_trace($1) as t", [lote.code])).rows[0]?.t;
check("trazabilidad publica sin sesion", trace?.code === lote.code && trace.items.length === 2, JSON.stringify(trace));
check("la trazabilidad solo da el primer nombre", trace?.items.every(i => i.collector === "Rafa"));
check("la trazabilidad no expone ids ni telefonos", !JSON.stringify(trace).match(/"(id|phone|collector_id)"/));
check("codigo desconocido devuelve null",
  (await as(null, "select get_batch_trace('LOTE-NOEXISTE') as t")).rows[0]?.t === null);
seesNothing("otra organizacion no ve el lote", await as(org2User, "select * from shipments where id = $1", [ship1]));

denied("otra empresa no confirma la recepcion", await rpc.receive(otraEmpresa, ship1), /no encontrado/);
denied("la organizacion no confirma la recepcion", await rpc.receive(orgUser, ship1), /no encontrado/);
allowed("la empresa confirma la recepcion", await rpc.receive(empresa, ship1, 24));
check("oferta completada", (await one("select status from offers where id = $1", [o1])).status === "completada");
check("lote recibido con 24 kg",
  Number((await one("select received_kg from shipments where id = $1", [ship1])).received_kg) === 24);
denied("no confirma dos veces", await rpc.receive(empresa, ship1), /ya confirmado/);

// ---------- Ofertas: cancelacion y vencimiento ----------
section("Ofertas: cancelacion y vencimiento");
const o2 = await offer(empresa, 5);
const cancel = await as(empresa, "update offers set status = 'cancelada' where id = $1 returning id", [o2]);
check("la empresa cancela una oferta pendiente", cancel.ok && cancel.rows.length === 1, cancel.error);
denied("no se acepta una oferta cancelada", await rpc.accept(orgUser, o2), /no esta disponible/);
const o3 = await offer(empresa, 5);
const foreign = await as(otraEmpresa, "update offers set status = 'cancelada' where id = $1 returning id", [o3]);
check("otra empresa no cancela la oferta", foreign.rows.length === 0, foreign.error);
const expired = await offer(empresa, 5, { expires_at: "2000-01-01T00:00:00Z" });
denied("no se acepta una oferta vencida", await rpc.accept(orgUser, expired), /no esta disponible/);

// ---------- Avistador a reciclador ----------
section("Avistador a reciclador");
const avistador2 = await user({ role: "avistador", subrole: "comercio", full_name: "Hotel" });
if (applied("0004")) {
  denied("become_collector con org_id falla", await as(avistador2, "select become_collector($1)", [orgId]),
    /codigo de invitacion/);
  allowed("join_organization con el codigo", await as(avistador2, "select join_organization($1)", [await invite(orgUser)]));
  check("pasa a miembro de la organizacion", (await orgOf(avistador2)) === orgId);
  denied("un miembro no se une a otra organizacion",
    await as(avistador2, "select join_organization($1)", [await invite(org2User)]), /Ya perteneces/);
  if (!applied("0006")) {
    const old = await invite(orgUser);
    allowed("la organizacion regenera su codigo", await as(orgUser, "select regenerate_invite_code()"));
    check("el codigo anterior deja de valer", (await isValid(old)) === false);
  }
} else {
  skip("join_organization", "sin 0004");
}
const avistador3 = await user({ role: "avistador", full_name: "Luz" });
allowed("become_collector sin organizacion", await as(avistador3, "select become_collector()"));
check("pasa a reciclador individual",
  (await one("select role, subrole from profiles where id = $1", [avistador3])).subrole === "individual");
denied("un reciclador no vuelve a llamar become_collector", await as(avistador3, "select become_collector()"),
  /Solo un avistador/);

// ---------- Cierre con lote (0005) ----------
if (applied("0005")) {
  section("Cierre con lote (0005)");
  const o4 = await offer(empresa, 10);
  await rpc.accept(orgUser, o4);
  const foco2 = await spot(avistador);
  const ra = idOf(await rpc.assign(orgUser, o4, rec));
  const rOpen = idOf(allowed("asigna ruta con foco que quedara sin entregar", await rpc.assign(orgUser, o4, rec, foco2)));
  const rb = idOf(await rpc.assign(orgUser, o4, rec));
  const ca = idOf(await rpc.submit(rec, ra, 10));
  await rpc.review(orgUser, ca, true);
  const cb = idOf(await rpc.submit(rec, rb, 2));
  denied("no envia con entregas pendientes", await rpc.ship(orgUser, o4), /1 entregas pendientes/);
  await rpc.review(orgUser, cb, false);
  allowed("envia tras revisar las pendientes", await rpc.ship(orgUser, o4));
  check("borra la ruta sin entregar", (await one("select count(*)::int n from routes where id = $1", [rOpen])).n === 0);
  check("el foco vuelve a reportado", (await one("select status from spots where id = $1", [foco2])).status === "reportado");
  denied("no asigna rutas con lote", await rpc.assign(orgUser, o4, rec), /ya tiene un lote/);
  denied("no entrega en la ruta borrada", await rpc.submit(rec, rOpen, 1), /Ruta no encontrada/);
  let blocked;
  try {
    await db.query("update collections set review = 'aprobada' where id = $1", [cb]);
    blocked = "se permitio";
  } catch (error) {
    blocked = error.message;
  }
  check("no cambia la revision con lote (trigger)", /ya tiene un lote/.test(blocked), blocked);
  const o5 = await offer(empresa, 5);
  await rpc.accept(orgUser, o5);
  allowed("el foco liberado se asigna en otra oferta", await rpc.assign(orgUser, o5, rec, foco2));
  denied("las funciones de trigger no son invocables",
    await as(orgUser, "select offer_without_shipment($1)", [o5]), /permission denied/);
} else {
  skip("cierre con lote", "sin 0005");
}

// ---------- Invitaciones de un solo uso (0006) ----------
if (applied("0006")) {
  section("Invitaciones de un solo uso (0006)");
  for (const [label, who] of [["un miembro", rec], ["el individual", individual], ["una empresa", empresa],
    ["anon", null]]) {
    denied(`${label} no genera codigos`, await as(who, "select create_invite()"));
  }
  const created = (await as(orgUser, "select create_invite() as i")).rows[0]?.i;
  const minutes = (new Date(created?.expires_at) - Date.now()) / 60000;
  check("create_invite devuelve codigo y vencimiento a 15 minutos",
    INVITE_CODE.test(created?.code ?? "") && minutes > 14 && minutes <= 15, JSON.stringify(created));

  const first = await signUp({ role: "reciclador", subrole: "miembro", full_name: "Uno", invite_code: created.code });
  check("el primer registro con el codigo entra", first.ok, first.error);
  const second = await signUp({ role: "reciclador", subrole: "miembro", full_name: "Dos", invite_code: created.code });
  check("el segundo registro con el mismo codigo falla", !second.ok && /no valido o vencido/.test(second.error),
    second.error);
  check("el codigo usado deja de ser valido", (await isValid(created.code)) === false);
  const used = (await as(orgUser, "select used_by, used_at from organization_invites where code = $1",
    [created.code])).rows[0];
  check("la organizacion ve quien uso el codigo", used?.used_by === first.id && used?.used_at, JSON.stringify(used));

  const joinCode = await invite(orgUser);
  const joiner = await user({ role: "avistador", full_name: "Pedro" });
  const intruder = await user({ role: "avistador", full_name: "Intruso" });
  allowed("join_organization consume el codigo", await as(joiner, "select join_organization($1)", [joinCode]));
  denied("otro avistador no reutiliza el codigo", await as(intruder, "select join_organization($1)", [joinCode]),
    /no valido o vencido/);
  check("el intruso sigue siendo avistador", (await one("select role from profiles where id = $1", [intruder])).role
    === "avistador");

  const expiring = await invite(orgUser);
  await db.query("update organization_invites set expires_at = now() - interval '1 second' where code = $1",
    [expiring]);
  check("un codigo vencido no es valido", (await isValid(expiring)) === false);
  const late = await signUp({ role: "reciclador", subrole: "miembro", invite_code: expiring });
  check("registro con codigo vencido falla", !late.ok && /no valido o vencido/.test(late.error), late.error);

  const revoked = await invite(orgUser);
  denied("otra organizacion no anula el codigo", await as(org2User, "select revoke_invite($1)", [revoked]),
    /no encontrado/);
  denied("un miembro no anula codigos", await as(rec, "select revoke_invite($1)", [revoked]), /Solo una organizacion/);
  allowed("la organizacion anula un codigo sin usar", await as(orgUser, "select revoke_invite($1)", [revoked]));
  check("un codigo anulado no es valido", (await isValid(revoked)) === false);
  denied("no se anula dos veces", await as(orgUser, "select revoke_invite($1)", [revoked]), /ya anulado/);
  denied("no se anula un codigo ya usado", await as(orgUser, "select revoke_invite($1)", [created.code]),
    /ya usado/);
  denied("join_organization con codigo anulado falla",
    await as(intruder, "select join_organization($1)", [revoked]), /no valido o vencido/);

  const newOrg = await user({ role: "organizacion", full_name: "Nueva", company_name: "Nueva Org" });
  check("una organizacion nueva no recibe codigo automatico", (await one(
    "select count(*)::int n from organization_invites where org_id = $1", [await orgOf(newOrg)])).n === 0);
  denied("consume_invite no es invocable", await as(intruder, "select consume_invite($1, $2)", [joinCode, intruder]),
    /permission denied/);
  denied("my_invite_code ya no existe", await as(orgUser, "select my_invite_code()"), /does not exist/);

  // Base que ya tenia 0004 con codigos fijos: al aplicar 0006 dejan de servir.
  const before = migrations.filter(f => f < "0006");
  const upgraded = await createDb(before);
  const legacyOrg = randomUUID();
  await upgraded.query("insert into auth.users(id, email, raw_user_meta_data) values ($1, 'org@x', $2)",
    [legacyOrg, JSON.stringify({ role: "organizacion", company_name: "Antigua" })]);
  const legacyCode = (await upgraded.query(
    "select i.code from organization_invites i join profiles p on p.org_id = i.org_id where p.id = $1",
    [legacyOrg])).rows[0]?.code;
  for (const file of migrations.filter(f => f >= "0006")) await applyMigration(upgraded, file);
  const legacyValid = (await upgraded.query("select invite_code_is_valid($1) as v", [legacyCode])).rows[0]?.v;
  check("los codigos fijos de 0004 quedan anulados al aplicar 0006", legacyCode && legacyValid === false,
    `${legacyCode}: ${legacyValid}`);
  await upgraded.close();
} else {
  skip("invitaciones de un solo uso", "sin 0006");
}

// ---------- Pesaje en la organizacion (0007) ----------
if (applied("0007")) {
  section("Pesaje en la organizacion (0007)");
  const other = (await one("select id, points_per_kg from material_types where id <> $1 order by id limit 1",
    [material]));
  const confirm = (who, collection, weight, mat = null, condition = null) =>
    as(who, "select review_collection($1, true, $2, $3, $4)", [collection, weight, mat, condition]);
  const o6 = await offer(empresa, 10);
  await rpc.accept(orgUser, o6);
  const route6 = async () => idOf(await rpc.assign(orgUser, o6, rec));
  const cDeclared = idOf(await rpc.submit(rec, await route6(), 15));
  const declared = await one(
    "select declared_weight_kg, declared_material_type_id, declared_material_condition from collections where id = $1",
    [cDeclared]);
  check("guarda lo declarado al registrar la entrega",
    Number(declared.declared_weight_kg) === 15 && declared.declared_material_type_id === material
      && declared.declared_material_condition === "limpio", JSON.stringify(declared));

  denied("el reciclador no confirma su propia entrega", await confirm(rec, cDeclared, 15), /Solo una organizacion/);
  denied("peso recibido 0 falla", await confirm(orgUser, cDeclared, 0), /mayor que cero/);
  denied("material inexistente falla", await confirm(orgUser, cDeclared, 8, 999999), /Material no encontrado/);
  denied("no se corrige al rechazar",
    await as(orgUser, "select review_collection($1, false, 8)", [cDeclared]), /solo se confirman al aprobar/);
  allowed("la organizacion aprueba con 8 kg de otro material y sucio",
    await confirm(orgUser, cDeclared, 8, other.id, "sucio"));
  const confirmed = await one(
    "select weight_kg, material_type_id, material_condition, declared_weight_kg, reviewed_by, reviewed_at from collections where id = $1",
    [cDeclared]);
  check("los valores confirmados reemplazan a los declarados",
    Number(confirmed.weight_kg) === 8 && confirmed.material_type_id === other.id
      && confirmed.material_condition === "sucio", JSON.stringify(confirmed));
  check("lo declarado se conserva", Number(confirmed.declared_weight_kg) === 15);
  check("queda quien reviso y cuando", confirmed.reviewed_by === orgUser && confirmed.reviewed_at);
  const pts = await one("select points from rewards_ledger where collection_id = $1", [cDeclared]);
  check("los puntos usan lo confirmado", pts?.points === Math.trunc(8 * other.points_per_kg), JSON.stringify(pts));
  denied("el lote usa lo confirmado (8 de 10 kg)", await rpc.ship(orgUser, o6), /Faltan 2/);

  const cPlain = idOf(await rpc.submit(rec, await route6(), 3));
  allowed("aprobar sin correccion (como el frontend actual)", await rpc.review(orgUser, cPlain, true));
  const plain = await one("select weight_kg, declared_weight_kg, reviewed_by from collections where id = $1",
    [cPlain]);
  check("sin correccion se aprueba lo declarado",
    Number(plain.weight_kg) === 3 && Number(plain.declared_weight_kg) === 3 && plain.reviewed_by === orgUser,
    JSON.stringify(plain));
  allowed("el lote sale con 11 kg confirmados", await rpc.ship(orgUser, o6));
  check("total del lote con lo confirmado",
    Number((await one("select total_kg from shipments where offer_id = $1", [o6])).total_kg) === 11);
  denied("nadie cambia lo declarado directamente",
    await as(orgUser, "update collections set declared_weight_kg = 1 where id = $1", [cPlain]), /permission denied/);
  denied("review_collection sin sesion", await as(null, "select review_collection($1, true)", [cPlain]));

  // Base con entregas anteriores: al aplicar 0007 lo declarado se rellena.
  const upgraded = await createDb(migrations.filter(f => f < "0007"));
  const ids = {};
  for (const [key, meta] of Object.entries({
    company: { role: "empresa", company_name: "E" },
    org: { role: "organizacion", company_name: "O" },
    spotter: { role: "avistador" },
  })) {
    ids[key] = randomUUID();
    await upgraded.query("insert into auth.users(id, email, raw_user_meta_data) values ($1, $2, $3)",
      [ids[key], `${key}@x`, JSON.stringify(meta)]);
  }
  const legacyOrg = (await upgraded.query("select org_id from profiles where id = $1", [ids.org])).rows[0].org_id;
  const legacyOffer = (await upgraded.query(
    "insert into offers(company_id, material_type_id, material_condition, quantity_kg, price_per_kg, status, accepted_by_org) values ($1, $2, 'limpio', 5, 1, 'en_proceso', $3) returning id",
    [ids.company, material, legacyOrg])).rows[0].id;
  await upgraded.query(
    "insert into collections(offer_id, org_id, collector_id, material_type_id, material_condition, weight_kg) values ($1, $2, $3, $4, 'suelto', 4.5)",
    [legacyOffer, legacyOrg, ids.spotter, material]);
  for (const file of migrations.filter(f => f >= "0007")) await applyMigration(upgraded, file);
  const legacy = (await upgraded.query(
    "select declared_weight_kg, declared_material_condition from collections")).rows[0];
  check("al aplicar 0007 las entregas existentes copian lo declarado",
    Number(legacy?.declared_weight_kg) === 4.5 && legacy?.declared_material_condition === "suelto",
    JSON.stringify(legacy));
  await upgraded.close();
} else {
  skip("pesaje en la organizacion", "sin 0007");
}

// ---------- Relaciones para PostgREST ----------
// La app embebe tablas sin nombrar la FK (collector:profiles(...),
// material:material_types(...)). Si una tabla tiene dos FK a la misma tabla,
// PostgREST responde PGRST201 y la pagina falla (paso en 0007 con reviewed_by
// y declared_material_type_id; lo arreglan 0008 y 0010).
section("Relaciones para PostgREST");
const ambiguous = (await db.query(
  `select conrelid::regclass::text t, confrelid::regclass::text ref, count(*)::int n from pg_constraint
    where contype = 'f' and connamespace = 'public'::regnamespace
    group by conrelid, confrelid having count(*) > 1`)).rows;
check("ninguna tabla tiene dos FK a la misma tabla", ambiguous.length === 0, JSON.stringify(ambiguous));
if (applied("0008")) {
  const target = await one(
    `select confrelid::regclass::text t from pg_constraint where conname = 'collections_reviewed_by_fkey'`);
  check("reviewed_by referencia auth.users", target?.t === "auth.users", JSON.stringify(target));
}
if (applied("0010")) {
  denied("declared_material_type_id sigue protegido contra cambios directos",
    await as(orgUser, "update collections set declared_material_type_id = 1"), /permission denied/);
}

// ---------- Ranking sin sesion (0011) ----------
// Supabase da select a anon sobre lo nuevo de public (default privileges); la
// imitacion base no lo hace, asi que se prueba en una base aparte que si.
section("Ranking sin sesion");
{
  const supa = new PGlite();
  await supa.exec(SUPABASE_STUBS);
  await supa.exec("alter default privileges in schema public grant select on tables to anon, authenticated");
  for (const file of migrations) await applyMigration(supa, file);
  const read = async (role) => {
    try {
      await supa.query(`set role ${role}`);
      await supa.query("select * from leaderboard limit 1");
      return true;
    } catch {
      return false;
    } finally {
      await supa.query("reset role");
    }
  };
  if (applied("0011")) {
    check("anon no lee leaderboard aunque Supabase le de select por defecto", !(await read("anon")));
  } else {
    skip("anon no lee leaderboard", "sin 0011");
  }
  check("authenticated lee leaderboard (/impacto)", await read("authenticated"));
  check("anon sigue leyendo impact_stats (agregados)", await (async () => {
    try { await supa.query("set role anon"); await supa.query("select * from impact_stats"); return true; }
    catch { return false; } finally { await supa.query("reset role"); }
  })());
  await supa.close();
}

// ---------- Telefono privado (0012 y 0013) ----------
if (applied("0013")) {
  section("Telefono privado (0012 y 0013)");
  const owner = await user({ role: "empresa", full_name: "Con Telefono", company_name: "Tel SAS", phone: "3001234567" });
  const curious = await user({ role: "avistador", full_name: "Curioso" });
  denied("nadie lee el telefono de otro perfil",
    await as(curious, "select phone from profiles where id = $1", [owner]), /permission denied/);
  denied("select * sobre profiles ya no vale (el frontend pide columnas)",
    await as(curious, "select * from profiles where id = $1", [owner]), /permission denied/);
  const visible = await as(curious, "select id, role, subrole, full_name, company_name, org_id, created_at from profiles where id = $1", [owner]);
  check("los demas datos del perfil siguen visibles", visible.ok && visible.rows[0]?.full_name === "Con Telefono",
    visible.error ?? JSON.stringify(visible.rows));
  const mine = await as(owner, "select my_phone() as phone");
  check("el dueno lee su telefono con my_phone()", mine.rows[0]?.phone === "3001234567", mine.error ?? JSON.stringify(mine.rows));
  const theirs = await as(curious, "select my_phone() as phone");
  check("my_phone() de otro devuelve el suyo (null)", theirs.ok && theirs.rows[0]?.phone === null, theirs.error ?? JSON.stringify(theirs.rows));
  allowed("el dueno edita su telefono (como updateProfileAction)",
    await as(owner, "update profiles set phone = '3109876543', full_name = 'Con Telefono' where id = $1 returning id", [owner]));
  check("el telefono nuevo queda guardado",
    (await one("select phone from profiles where id = $1", [owner])).phone === "3109876543");
  const other = await as(curious, "update profiles set phone = '1' where id = $1 returning id", [owner]);
  check("nadie edita el telefono de otro", !other.ok || other.rows.length === 0, JSON.stringify(other));
  denied("my_phone() sin sesion", await as(null, "select my_phone()"), /permission denied/);
} else {
  skip("telefono privado", "sin 0013");
}
if (applied("0012") && !applied("0013")) {
  section("my_phone sin ocultar todavia (solo 0012)");
  const owner = await user({ role: "empresa", full_name: "Paso 1", company_name: "P1", phone: "3005550000" });
  const mine = await as(owner, "select my_phone() as phone");
  check("my_phone() funciona antes de 0013", mine.rows[0]?.phone === "3005550000", mine.error ?? "");
  allowed("select * sobre profiles sigue valiendo (frontend anterior)", await as(owner, "select * from profiles where id = $1", [owner]));
}

// ---------- Bucket de evidencia (0014) ----------
// PGlite no tiene Storage: se imita lo minimo (buckets y objects con RLS) en
// una base aparte para que 0001 cree el bucket y 0014 lo limite.
section("Bucket de evidencia");
{
  const st = new PGlite();
  await st.exec(SUPABASE_STUBS);
  await st.exec(`
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean,
      file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(),
      bucket_id text, name text);
    alter table storage.objects enable row level security;
    grant usage on schema storage to anon, authenticated;
    grant select, insert on storage.objects to anon, authenticated;`);
  for (const file of migrations) await applyMigration(st, file);
  const register = async (meta) => {
    const id = randomUUID();
    await st.query("insert into auth.users(id, email, raw_user_meta_data) values ($1, $2, $3)",
      [id, `${id}@x`, JSON.stringify(meta)]);
    return id;
  };
  const upload = async (who) => {
    try {
      await st.transaction(async (tx) => {
        await tx.query(`set local role ${who ? "authenticated" : "anon"}`);
        await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [who ?? ""]);
        await tx.query("insert into storage.objects(bucket_id, name) values ('evidence', 'a/b.jpg')");
      });
      return true;
    } catch {
      return false;
    }
  };
  const spotter = await register({ role: "avistador", full_name: "A" });
  const collectorInd = await register({ role: "reciclador", subrole: "individual", full_name: "R" });
  const company = await register({ role: "empresa", company_name: "E" });
  const orgAcc = await register({ role: "organizacion", company_name: "O" });
  const bucket = (await st.query("select file_size_limit, allowed_mime_types from storage.buckets where id = 'evidence'")).rows[0];
  check("el avistador sube fotos", await upload(spotter));
  check("el reciclador sube fotos", await upload(collectorInd));
  if (applied("0014")) {
    check("el bucket limita a 4 MB", Number(bucket?.file_size_limit) === 4 * 1024 * 1024, JSON.stringify(bucket));
    check("el bucket solo acepta fotos, sin SVG",
      bucket?.allowed_mime_types?.includes("image/jpeg") && !bucket.allowed_mime_types.some((t) => t.includes("svg") || t.includes("html")),
      JSON.stringify(bucket));
    check("la empresa no sube archivos", !(await upload(company)));
    check("la organizacion no sube archivos", !(await upload(orgAcc)));
  } else {
    skip("limites del bucket", "sin 0014");
  }
  check("anon no sube archivos", !(await upload(null)));
  await st.close();
}

// ---------- Progreso (0004) ----------
if (applied("0004")) {
  section("Progreso (0004)");
  const progress = (await as(rec, "select my_progress() as p")).rows[0]?.p;
  const counts = await one(
    "select count(*) filter (where review = 'aprobada')::int a, count(*) filter (where review = 'rechazada')::int r from collections where collector_id = $1",
    [rec]);
  check("my_progress cuenta las aprobadas", progress?.collections_approved === counts.a, JSON.stringify(progress));
  check("my_progress cuenta las rechazadas", progress?.collections_rejected === counts.r, JSON.stringify(progress));
  check("my_progress cuenta los lotes recibidos", progress?.batches_received === 1, JSON.stringify(progress));
  denied("my_progress sin sesion", await as(null, "select my_progress()"));

  if (applied("0009")) {
    section("Valor generado (0009)");
    const value = await one(
      `select coalesce(sum(c.weight_kg * o.price_per_kg), 0)::float8 v
         from collections c join offers o on o.id = c.offer_id
        where c.collector_id = $1 and c.review = 'aprobada'`, [rec]);
    check("my_progress suma kg aprobados por precio de la oferta",
      value.v > 0 && Number(progress?.value_generated_cop) === value.v, JSON.stringify({ progress, value }));
    const received = await one(
      `select coalesce(sum(c.weight_kg * o.price_per_kg), 0)::float8 v
         from shipment_items si join collections c on c.id = si.collection_id
         join shipments sh on sh.id = si.shipment_id join offers o on o.id = c.offer_id
        where c.collector_id = $1 and sh.status = 'recibido'`, [rec]);
    check("my_progress suma el valor de los lotes recibidos",
      received.v > 0 && Number(progress?.value_in_received_batches_cop) === received.v,
      JSON.stringify({ progress, received }));
    const all = await one(
      `select coalesce(sum(c.weight_kg * o.price_per_kg), 0)::float8 v
         from collections c join offers o on o.id = c.offer_id where c.collector_id = $1`, [rec]);
    check("las pendientes y rechazadas no suman valor",
      progress?.collections_rejected > 0 && Number(progress?.value_generated_cop) < all.v,
      JSON.stringify({ progress, all }));
    const spotter = await user({ role: "avistador", full_name: "Sin entregas" });
    const empty = (await as(spotter, "select my_progress() as p")).rows[0]?.p;
    check("sin entregas el valor es 0", Number(empty?.value_generated_cop) === 0
      && Number(empty?.value_in_received_batches_cop) === 0, JSON.stringify(empty));
    denied("my_progress sigue cerrado para anon",
      await as(null, "select my_progress()"), /permission denied|Debes iniciar/);
  }
}

// ---------- Catalogo de plasticos por resina (0015) ----------
if (applied("0015")) {
  section("Catalogo de plasticos (0015)");
  const resins = await db.query(
    "select resin_code, count(*)::int n from material_types group by resin_code order by resin_code");
  const byResin = Object.fromEntries(resins.rows.map(r => [r.resin_code ?? "null", r.n]));
  check("hay materiales de cada resina 1 a 6",
    [1, 2, 3, 4, 5, 6].every(code => byResin[code] > 0), JSON.stringify(byResin));
  check("las 7 presentaciones PET del seed tienen codigo 1", byResin[1] === 7, JSON.stringify(byResin));
  const mixed = await one("select resin_code from material_types where category = 'Rigido mixto'");
  check("el rigido mixto no tiene codigo de resina", mixed && mixed.resin_code === null, JSON.stringify(mixed));
  const badRange = await one(
    `select count(*)::int n from material_types
      where ref_min_cop_kg > ref_price_cop_kg or ref_price_cop_kg > ref_max_cop_kg or points_per_kg <= 0`);
  check("precio de referencia entre minimo y maximo, puntos positivos", badRange.n === 0, JSON.stringify(badRange));
  const reader = await user({ role: "avistador", full_name: "Lee catalogo" });
  const visible = await as(reader, "select count(*)::int n from material_types where resin_code = 2");
  check("un usuario con sesion ve las resinas nuevas", visible.ok && visible.rows[0]?.n === 2, visible.error ?? "");
  denied("resin_code no se puede escribir (es calculado)",
    await db.query("update material_types set resin_code = 9 where id = $1", [material]).then(() => ({ ok: true }), e => ({ ok: false, error: e.message })));
  const before = (await one("select count(*)::int n from material_types")).n;
  await db.exec(readFileSync("supabase/migrations/0015_catalogo_plasticos.sql", "utf8"));
  check("0015 se puede volver a ejecutar sin duplicar",
    (await one("select count(*)::int n from material_types")).n === before, `antes ${before}`);

  // Instalacion nueva (supabase/README.md): todas las migraciones y despues seed.sql.
  const fresh = new PGlite();
  await fresh.exec(SUPABASE_STUBS);
  for (const file of migrations) await fresh.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
  await fresh.exec(readFileSync("supabase/seed.sql", "utf8"));
  const pet = (await fresh.query(
    "select count(*)::int n from material_types where category = 'PET' and resin_code = 1")).rows[0];
  check("con seed despues de 0015 el PET tambien queda con codigo 1", pet.n === 7, JSON.stringify(pet));
  await fresh.close();
} else {
  skip("catalogo de plasticos", "sin 0015");
}

console.log(`\n${passed} OK, ${failed} FALLA${skipped ? `, ${skipped} omitidas` : ""}`);
process.exit(failed ? 1 : 0);
