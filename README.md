# SUMA

SUMA conecta a quienes recogen plástico en las playas, canales y barrios de Cartagena con las empresas que lo compran y lo transforman. Cada kilo queda registrado desde la playa hasta la planta, y quien lo recoge ve lo que ganó.

Proyecto para el reto "Reciclo y gano" de la Cámara de Comercio de Cartagena.

**Pruébalo:** https://suma-cartagena.vercel.app · cuentas de prueba por rol en [`docs/DEMO.md`](docs/DEMO.md#cuentas)

**Video de presentación:** https://youtu.be/N6PNuEWv3yM

![Portada de SUMA](docs/img/portada.png)

## El problema

Cartagena aprovecha apenas el **1,84 %** de sus residuos, según la actualización de su Plan de Gestión Integral de Residuos Sólidos ([Decreto 1980 de 2024](https://www.eltiempo.com/colombia/otras-ciudades/concejo-da-luz-verde-a-la-nueva-empresa-oficial-para-la-prestacion-de-servicios-publicos-en-cartagena-que-promueve-el-distrito-3608606)). El resto se entierra: unas [1.500 toneladas al día](https://www.eluniversal.com.co/cartagena/2025/03/13/cual-sera-el-futuro-del-relleno-sanitario-de-cartagena/) llegan al relleno sanitario. El plástico que se escapa a playas y caños se ensucia y pierde valor. El reciclador sale a buscarlo sin saber si alguien lo va a comprar.

## Cómo funciona

1. Una **empresa** transformadora publica qué plástico necesita: material, estado, kg, precio por kg y plazo.
2. Una **organización de recicladores** acepta la oferta y asigna rutas a sus **recicladores**, que pueden ir a focos reportados en el mapa.
3. El reciclador registra su entrega con peso, material, origen y foto. La organización la pesa y la aprueba, y el reciclador suma puntos.
4. Cuando los kg aprobados completan la oferta, la organización envía el lote con un código QR.
5. La empresa confirma la recepción. Cualquiera puede escanear el QR y ver de dónde salió el material, sin iniciar sesión.

Los **avistadores** (vecinos, hoteles, comercios) reportan focos de residuos con foto y ubicación, y pueden pasar a ser recicladores.

| Mapa satelital de focos | SUMI sugiere el material | Trazabilidad pública del lote |
|---|---|---|
| ![Mapa de focos](docs/img/mapa-focos.png) | ![SUMI analiza una foto](docs/img/sumi.png) | ![Recorrido de un lote](docs/img/trazabilidad.png) |

## Funcionalidades

- **Mapa satelital de focos** (Esri World Imagery y OpenStreetMap) con focos reportados, asignados y recogidos.
- **SUMI, sugerencia de material con IA en el teléfono.** Un modelo SigLIP 2 corre en el navegador con `onnxruntime-web`, sin servidor ni APIs de pago. Sugiere el tipo de plástico desde la foto y el usuario siempre confirma. La foto no sale del teléfono para el análisis.
- **Trazabilidad pública por QR**, con constancia imprimible y botón para compartir por WhatsApp.
- **Progreso del reciclador:** niveles, logros y valor generado en pesos.
- **Tablero de impacto público:** kg recuperados, ofertas completadas y focos limpiados; con sesión muestra también el ranking de recicladores.
- **Informe de aprovechamiento para la empresa** (`/empresa/reporte`): kg recibidos por material y por lote, avance frente a la meta de aprovechamiento de envases de la Resolución 1407 de 2018 (20 % en 2026) y versión imprimible en PDF. Es soporte operativo, no reemplaza el reporte oficial.
- **Invitaciones de un solo uso**, que caducan a los 15 minutos, para sumar recicladores a una organización.
- Diseño móvil primero, con navegación inferior por rol.

## Arquitectura

No hay backend aparte. La lógica de negocio vive en Postgres (Supabase):

- Las lecturas son `select` protegidos por Row Level Security.
- Las altas simples son `insert` permitidos por RLS.
- Toda transición de estado pasa por funciones SQL (`accept_offer`, `assign_route`, `submit_collection`, `review_collection`, `ship_batch`, `confirm_receipt`) llamadas desde Server Actions de Next.js. La app no puede saltarse una regla.

Stack: Next.js 16 (App Router) con TypeScript estricto, Tailwind y shadcn/ui. Supabase (Postgres, Auth, Storage, RLS) con `@supabase/ssr`. react-leaflet, zod con react-hook-form, `qrcode.react`, `motion` y `onnxruntime-web`. pnpm y despliegue en Vercel.

Más detalle en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Correrlo en local

Requisitos: Node 20.9 o superior, pnpm y un proyecto de Supabase.

1. Crea la base siguiendo [`supabase/README.md`](supabase/README.md): ejecuta las migraciones de `supabase/migrations/` en orden y luego `supabase/seed.sql`.
2. Instala y arranca:

   ```bash
   pnpm install
   cp .env.example .env.local   # pon la URL y la anon key de tu proyecto Supabase
   pnpm dev
   ```

3. Abre http://localhost:3000 y regístrate con cualquier rol. Si quieres datos de ejemplo, corre `pnpm demo` (ver [`docs/DEMO.md`](docs/DEMO.md)).

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm lint` | ESLint |
| `pnpm build` | Build de producción |
| `pnpm sql:test` | Aplica las migraciones sobre Postgres en memoria (PGlite) y prueba funciones, RLS y permisos por rol, sin Supabase |
| `E2E_EMAIL_DOMAIN=reciclo.demo pnpm e2e` | Recorre el flujo completo contra Supabase con usuarios nuevos |
| `pnpm demo` | Carga usuarios, focos, ofertas y lotes de demo |
| `BASE_URL=<url> pnpm smoke` | Abre cada página de cada rol con los usuarios de demo y busca errores |

## Estado y límites

MVP funcional y desplegado. Los cuatro roles recorren el flujo completo, desde la oferta hasta la confirmación de recepción. Producción tiene aplicadas las migraciones `0001` a `0015`, y `pnpm e2e` y `pnpm smoke` pasaron contra producción el 2026-12-11.

Límites conocidos:

- **SUMI sugiere, no certifica.** Una foto no identifica la resina con certeza. En un benchmark con 490 fotos acierta el material en 67-81 % de los casos según el tipo de foto (el modelo anterior, CLIP, 45-71 %); todavía no se ha medido en un celular real. Con 50 % de confianza o menos responde "No estoy seguro". La primera vez descarga unos 55 MB. Detalle en [`docs/investigacion-ia/README.md`](docs/investigacion-ia/README.md).
- **Los pagos son una maqueta.** El valor en pesos que ve el reciclador es lo que generó, no un pago hecho.
- La constancia del lote documenta la trazabilidad; no es una certificación ambiental.
- Fuera del MVP: pagos reales, PWA, notificaciones y actualización en tiempo real.

## Uso de inteligencia artificial

Las bases del hackathon permiten usar herramientas de IA indicando su uso. Así las usamos:

- **En el desarrollo:** asistentes de IA, Claude (Anthropic) y Codex (OpenAI), para escribir y revisar código, investigar y verificar las fuentes de las cifras, comparar modelos para SUMI y redactar la documentación. Las decisiones de producto y de alcance son del equipo; las principales están registradas en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). El funcionamiento se verificó con pruebas automáticas (`pnpm sql:test`, `pnpm e2e`, `pnpm smoke`) y recorridos en la app desplegada.
- **En el producto:** la única IA es SUMI, la sugerencia de material. Usa un modelo abierto (SigLIP 2, Apache 2.0) que corre en el teléfono, sin APIs de pago. Solo sugiere: la persona siempre confirma el material.

## Documentación

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): arquitectura, decisiones y observaciones del esquema.
- [`docs/FLOW.md`](docs/FLOW.md): estados de oferta, ruta, entrega, lote y foco.
- [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md): tablas, relaciones, RLS y vistas.
- [`docs/API.md`](docs/API.md): consultas y acciones de la capa de dominio.
- [`docs/DEMO.md`](docs/DEMO.md): cuentas de demo y guion de presentación.
- [`docs/MARCA-Y-DISENO.md`](docs/MARCA-Y-DISENO.md): marca SUMA, tokens de color accesibles, motion y patrones de UI.
- [`docs/investigacion-ia/`](docs/investigacion-ia/README.md): investigación y decisión sobre la sugerencia de material.

## Equipo

- Josh Ortega Castellón
- Deiner Gonzalez Paredes
- Nerlis Otero Perez
- Melissa Lopez Diaz
- Daniel Manjarres Herrera

## Licencia

El código de este repositorio se publica bajo la [licencia MIT](LICENSE).

No están cubiertos por la licencia MIT:

- La marca SUMA y sus logos (`public/marca/`).
- La foto de portada (`public/images/cartagena-hero.jpg`).

Créditos de terceros:

- Imágenes satelitales © Esri y colaboradores (Esri World Imagery).
- Mapas © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), disponibles bajo ODbL.
- Modelo SigLIP 2 `onnx-community/siglip2-base-patch16-224-ONNX`, licencia Apache 2.0, derivado de [Google SigLIP 2](https://huggingface.co/google/siglip2-base-patch16-224).
