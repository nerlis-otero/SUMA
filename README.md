# SUMA

Plataforma de economía circular del plástico en Cartagena. SUMA conecta a quienes recuperan plástico de playas, canales y zonas turísticas con la industria local que lo transforma, con trazabilidad por lote y beneficio económico para quien recoge.

Proyecto presentado al reto "Reciclo y gano" de la Cámara de Comercio de Cartagena.

**Producción:** https://hackathon-econova.vercel.app · cuentas y guion de demo en [`docs/DEMO.md`](docs/DEMO.md).

## Cómo funciona

1. Una **empresa** transformadora publica una oferta: material, estado, kg, precio por kg, plazo y condiciones de entrega.
2. Una **organización de recicladores** la acepta y asigna rutas a sus **recicladores**, que pueden ir a focos reportados en el mapa.
3. Cada reciclador registra su entrega con peso, material, estado, origen y foto. La organización pesa, confirma el material y la aprueba; el reciclador suma puntos y ve su progreso.
4. Cuando los kg aprobados completan la oferta, la organización envía el lote con un código QR.
5. La empresa confirma la recepción y la oferta queda completada. Cualquiera puede escanear el QR y ver de dónde salió el material, sin iniciar sesión.

Los **avistadores** (personas o comercios, como hoteles) reportan focos de residuos con foto y ubicación, y pueden pasar a ser recicladores. Un reciclador se une a una organización con un código de invitación de un solo uso.

## Funcionalidades

- **Mapa satelital de focos** (Esri World Imagery y OpenStreetMap) para empresa, reciclador y avistador.
- **SUMI, sugerencia de material con IA en el teléfono.** CLIP (`Xenova/clip-vit-base-patch32`) corre en el navegador con `onnxruntime-web`, sin servidor ni APIs de pago. Sugiere el tipo de plástico desde la foto y el usuario siempre confirma; si no está seguro, lo dice. La primera vez descarga unos 53 MB. Detalle, pruebas y límites en [`docs/investigacion-ia/README.md`](docs/investigacion-ia/README.md).
- **Trazabilidad pública por QR** y certificado imprimible de cada lote.
- **Progreso del reciclador:** niveles, logros, valor generado en COP y ranking en el tablero de impacto.
- **Tablero de impacto:** kg recuperados, ofertas completadas y focos limpiados.
- **Invitaciones de un solo uso** que caducan a los 15 minutos para sumar recicladores a una organización.
- Diseño móvil primero, con navegación inferior por rol.

## Arquitectura

No hay backend aparte. La lógica de negocio vive en Postgres (Supabase):

- Lecturas con `select` bajo Row Level Security.
- Altas simples con `insert` permitido por RLS.
- Toda transición de estado por funciones SQL (`accept_offer`, `assign_route`, `submit_collection`, `review_collection`, `ship_batch`, `confirm_receipt`), llamadas desde Server Actions de Next.js.

Más detalle en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Stack

Next.js 16 (App Router) con TypeScript estricto, Tailwind y shadcn/ui. Supabase (Postgres, Auth, Storage y RLS) con `@supabase/ssr`. react-leaflet, zod con react-hook-form, `qrcode.react`, `motion` y `onnxruntime-web`. pnpm y despliegue en Vercel.

## Arranque

Requisitos: Node 20.9 o superior y pnpm.

```bash
pnpm install
cp .env.example .env.local   # completa la URL y la anon key de Supabase
pnpm dev                     # http://localhost:3000
```

La base de datos se crea siguiendo [`supabase/README.md`](supabase/README.md).

| Comando | Uso |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm lint` | ESLint |
| `pnpm build` | Build de producción |
| `pnpm sql:test` | Aplica las migraciones sobre Postgres en memoria (PGlite) y prueba RPC, RLS y permisos por rol, sin Supabase |
| `E2E_EMAIL_DOMAIN=reciclo.demo pnpm e2e` | Recorre el flujo central completo contra Supabase con usuarios nuevos |
| `pnpm demo` | Carga usuarios, focos, ofertas y lotes de demo (ver `docs/DEMO.md`) |
| `BASE_URL=<url> pnpm smoke` | Pide cada página de cada rol con los usuarios de demo y busca errores |

## Documentación

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): arquitectura, decisiones, convenciones y observaciones del esquema.
- [`docs/FLOW.md`](docs/FLOW.md): estados de oferta, ruta, entrega, lote y foco.
- [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md): tablas, relaciones, RLS y vistas.
- [`docs/API.md`](docs/API.md): contrato de la capa de dominio (consultas y acciones).
- [`docs/DEMO.md`](docs/DEMO.md): usuarios de demo y guion de presentación.
- [`docs/MARCA-Y-DISENO.md`](docs/MARCA-Y-DISENO.md): marca SUMA, tokens accesibles, motion y patrones de UI.
- [`docs/investigacion-ia/`](docs/investigacion-ia/README.md): investigación y decisión sobre la sugerencia de material.

## Estado

MVP funcional y desplegado. Los cuatro roles recorren el flujo central completo: oferta, aceptación, ruta, entrega con foto, aprobación con puntos, lote con QR, trazabilidad pública sin sesión y confirmación de recepción.

El 2026-12-11 `pnpm e2e` y `pnpm smoke` pasaron completos contra producción con las migraciones `0001` a `0014`. La `0015` agrega el catálogo de plásticos por código de resina que usa la sugerencia de material.

Fuera del MVP: pagos reales (la pantalla de pago es una maqueta), PWA, notificaciones y actualización en tiempo real.
