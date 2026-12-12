# Reciclo y gano

MVP para el reto "Reciclo y gano" de la Camara de Comercio de Cartagena sobre economia circular del plastico.
Conecta a quienes recuperan plastico de playas, canales y zonas turisticas con la industria local que lo transforma, con trazabilidad por lote y beneficio economico para quien recoge.

## Como funciona

1. Una **empresa** transformadora publica una oferta: material, estado, kg, precio por kg, plazo y condiciones de entrega.
2. Una **organizacion recicladora** la acepta y asigna rutas a sus **recicladores**.
3. Cada reciclador entrega un formulario con peso, tipo, estado, origen y foto. La organizacion lo aprueba y el reciclador ve su progreso.
4. Cuando los kg aprobados completan la oferta, la organizacion envia el lote con un codigo QR.
5. La empresa confirma la recepcion y la oferta queda completada.

Los **avistadores** (personas o comercios) reportan focos de residuos con foto y ubicacion, y pueden pasar a ser recicladores. Un reciclador se une a una organizacion con su codigo de invitacion; el reciclador independiente reporta focos pero no acepta ofertas.

## Stack

Next.js 16 (App Router) con TypeScript estricto, Tailwind y shadcn/ui. Supabase (Postgres, Auth, Storage, Realtime y RLS) con `@supabase/ssr`. react-leaflet con capas Esri y OpenStreetMap, zod con react-hook-form, `qrcode.react`. pnpm y despliegue en Vercel.

No hay backend aparte: la logica de negocio esta en las funciones SQL de `supabase/migrations/0001_schema.sql`.

## Arranque

Produccion: https://hackathon-econova.vercel.app

Requisitos: Node 20.9 o superior y pnpm.

```bash
pnpm install
cp .env.example .env.local   # completa la URL y la anon key de Supabase
pnpm dev                     # http://localhost:3000
```

La base de datos se crea siguiendo `supabase/README.md`.

| Comando | Uso |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm lint` | ESLint |
| `pnpm build` | Build de produccion |
| `pnpm sql:test` | Aplica las migraciones sobre Postgres en memoria (PGlite) y prueba RPC, RLS y permisos por rol, sin Supabase. `SQL_OMITIR=0004` omite migraciones; `SQL_ORDEN=...` cambia el orden |
| `E2E_EMAIL_DOMAIN=reciclo.demo pnpm e2e` | Recorre el flujo central completo contra Supabase con usuarios nuevos |
| `pnpm demo` | Carga usuarios, focos, ofertas y lotes de demo (ver `docs/DEMO.md`) |
| `BASE_URL=<url> pnpm smoke` | Pide cada pagina de cada rol con los usuarios de demo y busca errores |

## Documentacion

- `docs/ARCHITECTURE.md`: arquitectura, decisiones, convenciones y observaciones del esquema.
- `docs/FLOW.md`: estados de oferta, ruta, entrega, lote y foco.
- `docs/DATA_MODEL.md`: tablas, relaciones, RLS y vistas.
- `docs/SPRINTS.md`: plan de trabajo por sprints.
- `docs/API.md`: contrato de la capa de dominio (consultas y acciones).
- `docs/DEMO.md`: usuarios de demo y guion de presentacion.
- `docs/CAMBIOS-FRONTEND.md`: cambios pendientes en `src/` para la migracion 0004.
- `AGENTS.md`: reglas del proyecto para agentes de codigo.

## Estado

MVP funcional y desplegado. Los cuatro roles recorren el flujo central completo: oferta, aceptacion, ruta, entrega con foto, aprobacion con puntos, lote con QR, trazabilidad publica sin sesion y confirmacion de recepcion. Incluye mapa satelital de focos, tablero de impacto y maqueta de pago.

Fuera del MVP: pagos reales, PWA, Realtime y notificaciones.

Base de produccion (comprobado el 2026-12-11 con `pnpm e2e`, `pnpm smoke` y llamadas a las RPC con la anon key): `0001`, `0002`, `0003`, `0005` y `0007`. **Faltan `0008`, `0004`, `0006` y `0009`**, y el frontend desplegado (commit `194fce1` de `origin/main`) ya las usa. Ejecutalas en el SQL Editor en este orden:

1. `0008_revisor_sin_ambiguedad.sql`, ya: la 0007 dejo dos FK de `collections` a `profiles` y PostgREST responde PGRST201. Fallan `/reciclador/rutas` y `/organizacion/entregas`.
2. `0004_invitaciones_y_roles.sql` y enseguida `0006_invitaciones_un_uso.sql`: sin ellas fallan el registro de miembros, `/organizacion/recicladores` (invitaciones) y `/reciclador/progreso` (`my_progress`).
3. `0009_valor_generado.sql`: agrega el valor generado a `my_progress()`.

Ese orden esta probado con `SQL_ORDEN=0001,0002,0003,0005,0007,0008,0004,0006,0009 pnpm sql:test`. Despues, `E2E_EMAIL_DOMAIN=reciclo.demo pnpm e2e` y `BASE_URL=https://hackathon-econova.vercel.app pnpm smoke` deben pasar completos. Hoy `pnpm e2e` falla en `create_invite` y `pnpm smoke` marca las paginas de rutas, entregas, recicladores y progreso.
