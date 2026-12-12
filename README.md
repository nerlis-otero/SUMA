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
- `docs/MARCA-Y-DISENO.md`: kit de marca SUMA integrado, tokens accesibles y patrones de UI.
- `AGENTS.md`: reglas del proyecto para agentes de codigo.

## Estado

MVP funcional y desplegado. Los cuatro roles recorren el flujo central completo: oferta, aceptacion, ruta, entrega con foto, aprobacion con puntos, lote con QR, trazabilidad publica sin sesion y confirmacion de recepcion. Incluye mapa satelital de focos, tablero de impacto y maqueta de pago.

Fuera del MVP: pagos reales, PWA, Realtime y notificaciones.

Base de produccion: `0001` a `0010` (comprobado el 2026-12-11: `pnpm e2e` y `pnpm smoke` pasan completos contra produccion). Faltan, en este orden:

1. `0011_ranking_sin_anon.sql` y `0012_mi_telefono.sql`: no cambian nada para el frontend desplegado.
2. Desplegar el frontend que lee el perfil con columnas explicitas y el telefono con `my_phone()`.
3. `0013_telefono_privado.sql`: el telefono solo lo ve su dueno. Despues del paso 2, nunca antes.

Hasta el paso 3, `pnpm e2e` falla en "Otro usuario no lee el teléfono de la empresa".
