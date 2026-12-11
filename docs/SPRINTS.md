# Plan de sprints

Hackathon de menos de 24 horas. Cada sprint termina con `pnpm lint && pnpm build` en verde, sus worktrees fusionados a `main` y una demo navegable. Los worktrees los crea el humano en Orca desde `main` actualizado.

## Ajustes a la propuesta base (y por que)

La propuesta base era: S1 fundaciones, S2 flujo central con un worktree por rol, S3 mapa, QR, recompensas e impacto, S4 pulido y despliegue. Se mantiene, con estos cambios:

1. **Proyecto Supabase y tipos generados entran al Sprint 1.** Los cuatro worktrees del Sprint 2 dependen de `src/types/database.ts` completo. Si cada uno lo genera, hay conflictos garantizados. Lo genera el Sprint 1 una sola vez.
2. **Usuarios de prueba por rol en el Sprint 1.** Sin una empresa, una organizacion, dos recicladores y un avistador ya creados, ningun worktree del Sprint 2 puede probar su parte del flujo. Se documentan en `supabase/README.md` (no en `seed.sql`, que no se toca).
3. **El despliegue en Vercel sube al Sprint 1.** Desplegar al final es el riesgo mas caro de un hackathon. Un deploy temprano del esqueleto detecta problemas de variables de entorno y de build a tiempo; el Sprint 4 solo redepliega.
4. **Componentes compartidos del flujo central en el Sprint 1.** El Sprint 2 en paralelo choca si cada rol crea su propio `Card` de oferta o su subida de fotos. El Sprint 1 deja listos: tarjeta de oferta, barra de avance (`offer_progress`), subida a `evidence` y la navegacion por rol.
5. **Reglas de propiedad de archivos por worktree** (abajo) para que los merges del Sprint 2 sean triviales.

## Sprint 1 - Fundaciones (en serie, luego 2 worktrees)

**Objetivo:** un usuario de cada rol puede registrarse, iniciar sesion y caer en su panel vacio, en local y en Vercel.

Worktree `s1-base` (primero, solo):
- Crear el proyecto Supabase, ejecutar esquema y semilla, llenar `.env.local` y las variables en Vercel.
- Regenerar `src/types/database.ts` con `supabase gen types` y adaptar `src/lib/rpc.ts` si cambia algo.
- Conectar `src/lib/supabase/middleware.ts` en `src/proxy.ts` (Next 16 renombro `middleware.ts` a `proxy.ts`) para refrescar la sesion y proteger `(app)`, `lote` e `impacto`.
- Layout `(app)` con navegacion por rol (`src/components/layout`), redireccion de `/` al panel del rol.
- Agregar los componentes shadcn base: button, input, label, form, card, select, textarea, badge, dialog, sonner.
- Primer deploy en Vercel.

En paralelo despues de `s1-base`:
- `s1-auth`: `(auth)/login` y `(auth)/registro` con zod + react-hook-form; registro por rol y subrol con `options.data` (`role`, `subrole`, `full_name`, `company_name`, `phone`, `org_id`). Crear los usuarios de prueba.
- `s1-compartidos`: `features/offers/components/OfferCard`, `OfferProgress`; `features/collections` subida de foto a `evidence`; helpers de formato (COP, kg, fechas).

**Terminado cuando:** los 4 roles entran y ven su panel; una ruta de otro rol redirige; deploy de Vercel funcionando; tipos generados en `main`.

## Sprint 2 - Flujo central (4 worktrees en paralelo, uno por rol)

**Objetivo:** el flujo completo de una oferta funciona de punta a punta con datos reales.

| Worktree | Paginas | RPC / escritura |
|---|---|---|
| `s2-empresa` | `empresa/ofertas`, `ofertas/nueva`, `lotes`, `perfil`, `pago` (maqueta) | insert/cancel en `offers`, `confirm_receipt`, update `profiles` |
| `s2-organizacion` | `organizacion/ofertas`, `rutas`, `entregas`, `lotes`, `recicladores` | `accept_offer`, `assign_route`, `review_collection`, `ship_batch` |
| `s2-reciclador` | `reciclador/rutas`, `entrega`, `puntos` (lista simple) | `submit_collection` |
| `s2-avistador` | `avistador/reportar`, `mis-reportes` | insert en `spots`, `become_collector` |

Cada worktree implementa en `src/lib/rpc.ts` solo las funciones de su rol (una funcion por bloque, sin reordenar el archivo).

**Terminado cuando:** con los usuarios de prueba se recorre oferta -> aceptacion -> ruta -> entrega -> aprobacion -> lote -> recepcion y la oferta queda `completada`; los errores de las RPC se muestran al usuario.

## Sprint 3 - Mapa, QR, recompensas e impacto (3 worktrees en paralelo)

**Objetivo:** las piezas visuales que hacen memorable la demo.

- `s3-mapa`: `features/map` con react-leaflet, capas Esri satelital y OpenStreetMap, marcadores de focos por estado; se usa en `empresa/mapa`, `reciclador/mapa` y `avistador/mapa`; selector de ubicacion para `avistador/reportar`.
- `s3-lote-qr`: QR con `qrcode.react` en `organizacion/lotes` apuntando a `lote/[code]`; pagina de trazabilidad con entregas, recicladores, origen y fotos. Resolver antes la observacion 1 de `ARCHITECTURE.md` (RLS de `shipments`).
- `s3-impacto`: `impacto` con `impact_stats`; `reciclador/puntos` con `leaderboard`; Realtime en `organizacion/entregas` y en el avance de ofertas.

**Terminado cuando:** el mapa muestra focos reales, el QR abre la trazabilidad del lote y el tablero muestra cifras reales.

## Sprint 4 - Pulido, datos de demo y despliegue (1 o 2 worktrees)

**Objetivo:** una demo de 3 minutos sin sorpresas.

- `s4-demo`: script o guia para cargar datos de demo de Cartagena (playas, canales, zonas turisticas) con usuarios de cada rol, ofertas en todos los estados y lotes con QR.
- `s4-pulido`: estados vacios y de carga, mensajes de error, revisión movil, textos, accesibilidad basica, favicon y metadatos.
- Redeploy final en Vercel y prueba del flujo completo en produccion.

**Terminado cuando:** el guion de demo se recorre en produccion de principio a fin.

## Reglas para trabajar en paralelo

- Cada worktree toca solo sus carpetas: `src/app/(app)/<rol>/**` y `src/features/<dominio>/**` que le correspondan.
- Archivos compartidos (`src/lib/rpc.ts`, `src/components/layout/**`, `src/types/database.ts`, `package.json`): cambios minimos y localizados. Si un worktree necesita una dependencia nueva, la pide al humano y se agrega en `main` antes de seguir.
- `src/types/database.ts` se genera una vez en `s1-base` y despues solo en `main`, nunca dentro de un worktree del Sprint 2 o 3.
- Las migraciones nuevas (`supabase/migrations/0002_...`) solo las crea un worktree por sprint y se anuncian antes.
- Propiedad de rutas fuera de los paneles por rol: `(auth)` es de `s1-auth`; `src/proxy.ts`, `src/app/(app)/layout.tsx` y `src/components/layout` son de `s1-base`; `lote/[code]` es de `s3-lote-qr`; `impacto` es de `s3-impacto`.
- Las fusiones a `main` las hace el humano (los agentes no fusionan), en orden: el worktree con menos cambios compartidos primero.

## Pendientes anotados en el Sprint 0

- Decidir las observaciones del esquema de `docs/ARCHITECTURE.md`, en especial la 1 (trazabilidad del lote) antes del Sprint 3.
- PWA (manifest, service worker, instalacion) queda para despues del Sprint 4 si sobra tiempo.
- `src/lib/supabase/middleware.ts` existe pero no esta conectado; se conecta desde `src/proxy.ts` en el Sprint 1.
