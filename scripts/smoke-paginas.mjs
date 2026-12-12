// Prueba de humo de las paginas contra un servidor Next en marcha (pnpm build && pnpm start).
// Inicia sesion con los usuarios de demo (pnpm demo) y pide cada pagina de su rol.
// Uso: BASE_URL=http://localhost:3000 node scripts/smoke-paginas.mjs
import { readFileSync, existsSync } from "node:fs";
import { createServerClient } from "@supabase/ssr";

function loadEnv() {
  const env = { ...process.env };
  if (existsSync(".env.local")) {
    for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  return env;
}

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const base = env.BASE_URL ?? "http://localhost:3000";
const domain = env.DEMO_EMAIL_DOMAIN ?? "reciclo.demo";
const password = env.DEMO_PASSWORD ?? "Reciclo2026!";
if (!url || !key) {
  console.error("Define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local");
  process.exit(2);
}

async function sessionCookies(email) {
  const jar = new Map();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (cookies) => cookies.forEach(({ name, value }) => jar.set(name, value)),
    },
  });
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`${email}: ${error.message}`);
  return [...jar].map(([n, v]) => `${n}=${v}`).join("; ");
}

const ERROR_MARKERS = ["Algo salió mal", "Application error", "Internal Server Error"];
let failures = 0;
let warnings = 0;

// pending: la pagina depende de un cambio del frontend aun no desplegado
// (docs/CAMBIOS-FRONTEND.md); si no responde lo esperado es AVISO, no FALLA.
async function check(label, path, cookie, expect = 200, pending = false) {
  const res = await fetch(base + path, { headers: cookie ? { cookie } : {}, redirect: "manual" });
  const body = res.status === 200 ? await res.text() : "";
  // Un error de un Server Component despues del primer byte no cambia el status:
  // llega en el payload RSC como E{"digest":"<numero>"} y error.tsx lo pinta en el
  // navegador. Los digest NEXT_REDIRECT/NEXT_HTTP_ERROR_FALLBACK no son errores.
  const streamedError = body.match(/:E\{\\?"digest\\?":\\?"(\d+)\\?"/);
  const marker = ERROR_MARKERS.find((m) => body.includes(m))
    ?? (streamedError ? `error del servidor en streaming, digest ${streamedError[1]}` : undefined);
  // Con loading.tsx la pagina se transmite en streaming y un redirect() de un layout
  // anidado llega como meta refresh dentro del HTML (status 200), no como 307.
  const streamed = body.match(/id="__next-page-redirect"[^>]*url=([^"]+)"/);
  const status = streamed ? 307 : res.status;
  const ok = status === expect && !marker && (!streamed || expect === 307);
  const warn = !ok && pending && !marker;
  if (warn) warnings++;
  else if (!ok) failures++;
  const location = streamed ? `${streamed[1]} (en streaming)` : res.headers.get("location");
  const extra = status >= 300 && status < 400 ? ` -> ${location}` : "";
  console.log(`${ok ? "OK   " : warn ? "AVISO" : "FALLA"} ${label.padEnd(14)} ${path.padEnd(28)} ${status}${extra}${marker ? ` (${marker})` : ""}`);
}

const pages = {
  empresa: ["/empresa/ofertas", "/empresa/ofertas/nueva", "/empresa/lotes", "/empresa/mapa", "/empresa/perfil", "/empresa/pago", "/impacto"],
  organizacion: ["/organizacion/ofertas", "/organizacion/rutas", "/organizacion/entregas", "/organizacion/lotes", "/organizacion/recicladores"],
  reciclador1: ["/reciclador/rutas", "/reciclador/entrega", "/reciclador/mapa"],
  independiente: ["/reciclador/rutas", "/reciclador/entrega", "/reciclador/progreso", "/reciclador/mapa"],
  avistador: ["/avistador/reportar", "/avistador/mis-reportes", "/avistador/mapa"],
};

await check("anonimo", "/", null);
await check("anonimo", "/login", null);
await check("anonimo", "/registro", null);
await check("anonimo", "/empresa/ofertas", null, 307);
await check("anonimo", "/lote/NO-EXISTE", null, 404);

for (const [user, paths] of Object.entries(pages)) {
  const cookie = await sessionCookies(`${user}@${domain}`);
  for (const path of paths) await check(user, path, cookie);
  if (user === "empresa") {
    const { data } = await createServerClient(url, key, {
      cookies: { getAll: () => cookie.split("; ").map((c) => { const i = c.indexOf("="); return { name: c.slice(0, i), value: c.slice(i + 1) }; }), setAll: () => {} },
    }).from("shipments").select("code").limit(1);
    if (data?.[0]) await check("anonimo", `/lote/${data[0].code}`, null);
  }
}
// El reciclador miembro no puede entrar a paginas de organizacion.
const member = await sessionCookies(`reciclador1@${domain}`);
await check("reciclador1", "/organizacion/ofertas", member, 307);
// Cambios pendientes del frontend (migracion 0004): "Mi progreso" y el
// reciclador individual sin paginas de organizacion.
await check("reciclador1", "/reciclador/progreso", member, 200, true);
const independent = await sessionCookies(`independiente@${domain}`);
for (const path of ["/organizacion/ofertas", "/organizacion/rutas", "/organizacion/entregas", "/organizacion/lotes"]) {
  await check("independiente", path, independent, 307, true);
}

if (warnings) console.log(`\n${warnings} aviso(s): faltan cambios de docs/CAMBIOS-FRONTEND.md en este despliegue`);
console.log(failures ? `\n${failures} falla(s)` : "\nTodas las paginas respondieron bien");
process.exit(failures ? 1 : 0);
