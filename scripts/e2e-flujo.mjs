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

  function signUp(role, metadata = {}) {
    return step(`Registrar ${role}`, async () => {
      const db = client();
      const email = `e2e-${role}-${runId}@${domain}`;
      const { data, error } = await db.auth.signUp({
        email,
        password: `E2e!${randomUUID()}`,
        options: { data: { role, full_name: `Prueba ${role}`, ...metadata } },
      });
      if (error) throw error;
      if (!data.session) {
        throw new ConfigurationError('Desactiva "Confirm email" en Supabase Auth para que signUp entregue una sesión.');
      }
      return { db, id: data.session.user.id };
    });
  }

  const company = await signUp("empresa");
  const org = await signUp("organizacion");
  const orgId = await step("Consultar organización del perfil", async () => {
    const { data } = await org.db.from("profiles").select("org_id").eq("id", org.id).single().throwOnError();
    assert.ok(data.org_id, "El perfil no tiene organización");
    return data.org_id;
  });
  const collector = await signUp("reciclador", { subrole: "miembro", org_id: orgId });
  const reporter = await signUp("avistador", { subrole: "persona" });

  const material = await step("Leer un material del catálogo", async () => {
    const { data } = await company.db.from("material_types").select("id").gt("points_per_kg", 0)
      .order("id").limit(1).single().throwOnError();
    return data.id;
  });
  const offer = await step("Publicar oferta de 10 kg", async () => {
    const { data } = await company.db.from("offers").insert({
      company_id: company.id, material_type_id: material, material_condition: "limpio",
      quantity_kg: 10, price_per_kg: 2000,
    }).select("id").single().throwOnError();
    return data.id;
  });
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
  const { data: collection } = await step("Entregar 10 kg", () => collector.db.rpc("submit_collection", {
    p_route: route, p_weight: 10, p_material: material, p_condition: "limpio",
  }).throwOnError());
  await step("Aprobar entrega", () => org.db.rpc("review_collection", {
    p_collection: collection, p_approve: true,
  }).throwOnError());
  const { data: shipment } = await step("Enviar lote", () => org.db.rpc("ship_batch", { p_offer: offer }).throwOnError());
  const { data: batch } = await step("Leer código del lote", () => org.db.from("shipments")
    .select("code").eq("id", shipment).single().throwOnError());
  await step("Consultar un ítem de trazabilidad sin sesión", async () => {
    const { data } = await client().rpc("get_batch_trace", { p_code: batch.code }).throwOnError();
    assert.equal(data?.code, batch.code, "El código público no coincide");
    assert.equal(data?.items?.length, 1, "Se esperaba una sola entrega en el lote");
  });
  await step("Confirmar recepción", () => company.db.rpc("confirm_receipt", { p_shipment: shipment }).throwOnError());

  async function verify(account, table, id, field, expected) {
    await step(`Verificar ${table}.${field} = ${expected}`, async () => {
      const { data } = await account.db.from(table).select(field).eq("id", id).single().throwOnError();
      assert.equal(data[field], expected, `Valor obtenido: ${data[field]}`);
    });
  }
  await verify(company, "offers", offer, "status", "completada");
  await verify(company, "shipments", shipment, "status", "recibido");
  await verify(reporter, "spots", spot, "status", "recogido");
  await step("Verificar puntos del reciclador", async () => {
    const { data } = await collector.db.from("rewards_ledger").select("points")
      .eq("profile_id", collector.id).throwOnError();
    assert.ok(data.reduce((total, row) => total + row.points, 0) > 0, "Se esperaban puntos positivos");
  });
  await step("Convertir avistador en reciclador", () => reporter.db.rpc("become_collector", {}).throwOnError());
  await verify(reporter, "profiles", reporter.id, "role", "reciclador");
  return 0;
}

try {
  process.exitCode = await main();
} catch (error) {
  process.exitCode = error instanceof ConfigurationError ? 2 : 1;
}
