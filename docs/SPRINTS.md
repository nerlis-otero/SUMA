# Plan de sprints

Hackathon de menos de 24 horas. Objetivo: **un MVP que recorra el flujo central de punta a punta**. El frontend es funcional y sobrio (componentes shadcn sin diseño a medida); la prioridad es que la logica y los datos funcionen.

## Estado

Sprints 0 a 4 terminados. Verificacion: `pnpm e2e` (flujo completo contra Supabase) y `pnpm smoke` (todas las paginas de cada rol, en local y en produccion) pasan. El Sprint 3 corrio en paralelo con el 2 porque el mapa y el QR no dependian de las paginas.

## Forma de ejecucion

- Todo se trabaja en `main`, en este mismo directorio. No hay worktrees por sprint ni fusiones.
- Un coordinador reparte cada sprint en workers de Orca (`orca orchestration worker-start --worktree current`). Cada worker es dueño de rutas que no se cruzan con las de los demas.
- Los workers **no ejecutan git que escriba**. El coordinador revisa, corre `pnpm lint && pnpm build` y hace un commit atomico por unidad de trabajo.
- Los workers verifican con `pnpm exec tsc --noEmit` y `pnpm exec eslint <sus rutas>`. `pnpm build` lo corre solo el coordinador, porque escribe en `.next/` y choca si corre en paralelo.
- Modelo por tarea: Codex `gpt-6.2-sol` para configuracion y paginas; Claude Sonnet 5.5 para paginas y redaccion; Codex `gpt-6.2-astra` para la capa de dominio y las revisiones; Claude Haiku 5.5 para tareas mecanicas.

### Por que cambio respecto al plan del Sprint 0

El plan original usaba un worktree por rol y fusiones hechas por el humano. Con un coordinador que commitea y propiedad estricta de archivos se logra el mismo paralelismo sin conflictos de fusion y sin esperar al humano entre sprints. Ademas, el Sprint 2 se parte en dos fases: primero una capa de dominio unica (acciones, consultas y esquemas) y despues las paginas por rol, para que las cuatro paginas consuman la misma API en vez de reinventarla.

## Sprint 1 - Fundaciones

**Objetivo:** un usuario de cada rol puede registrarse, iniciar sesion y llegar a su panel; las rutas de otro rol redirigen.

| Worker | Modelo | Rutas propias | Tareas |
|---|---|---|---|
| base | Codex sol | `src/proxy.ts`, `src/app/(app)/layout.tsx`, `src/app/(app)/*/layout.tsx`, `src/app/page.tsx`, `src/components/layout/**`, `src/components/ui/**`, `src/features/auth/queries.ts`, `package.json` | componentes shadcn, proxy con `updateSession`, guardas por rol, navegacion, redireccion de `/` |
| auth | Sonnet | `src/app/(auth)/**`, `src/features/auth/{actions,schemas}.ts`, `src/features/auth/components/**` | login, registro por rol y subrol, cierre de sesion |
| datos | Sonnet | `src/types/database.ts`, `src/lib/rpc.ts`, `src/lib/format.ts`, `src/lib/storage.ts` | tipos completos con la forma de `gen types`, RPC reales, formato COP/kg/fecha, subida a `evidence` |

**Terminado cuando:** lint y build en verde; con Supabase conectado, los 4 roles entran y ven su panel.

## Sprint 2 - Flujo central

**Fase A, dominio (1 worker, Codex astra):** `src/features/{offers,routes,collections,shipments,spots,rewards}/{schemas,queries,actions}.ts` y `scripts/e2e-flujo.mjs`, que recorre el flujo completo contra Supabase con usuarios nuevos y valida los estados finales.

**Fase B, paginas por rol (4 workers en paralelo):**

| Worker | Modelo | Paginas |
|---|---|---|
| empresa | Sonnet | `empresa/ofertas`, `ofertas/nueva`, `lotes` (confirmar recepcion), `perfil`, `pago` (maqueta) |
| organizacion | Codex sol | `organizacion/ofertas` (aceptar), `rutas` (asignar), `entregas` (aprobar o rechazar), `lotes` (enviar), `recicladores` |
| reciclador | Codex sol | `reciclador/rutas`, `entrega` (formulario con foto), `puntos` (lista simple) |
| avistador | Sonnet | `avistador/reportar` (foto y coordenadas), `mis-reportes` (incluye cambiarse a reciclador) |

Cada worker de la fase B solo escribe en `src/app/(app)/<rol>/**` y en `src/features/<dominio>/components/<rol>/**`. Si necesita algo nuevo de la capa de dominio, lo reporta en vez de editarla.

**Terminado cuando:** `scripts/e2e-flujo.mjs` pasa contra Supabase y el flujo se puede recorrer a mano en el navegador.

## Sprint 3 - Mapa, QR, impacto

| Worker | Modelo | Tareas |
|---|---|---|
| mapa | Codex sol | `src/features/map/**` con react-leaflet, capas Esri satelital y OpenStreetMap; `empresa/mapa`, `reciclador/mapa`, `avistador/mapa`; selector de ubicacion en `avistador/reportar` |
| lote-qr | Sonnet | QR con `qrcode.react` en `organizacion/lotes` y `empresa/lotes`; pagina `lote/[code]` con la trazabilidad; migracion `0002` si se aprueba (ver observacion 1 de `ARCHITECTURE.md`) |
| impacto | Haiku | `impacto` con `impact_stats`; tabla de posiciones con `leaderboard` en `reciclador/puntos` |

**Terminado cuando:** el mapa muestra focos reales, el QR abre la trazabilidad y el tablero muestra cifras reales.

## Sprint 4 - Datos de demo y despliegue

- `scripts/demo-datos.mjs`: usuarios de cada rol y ofertas en varios estados con focos en Cartagena (playas, canales, zonas turisticas).
- Pulido minimo: estados vacios, mensajes de error visibles, revision en movil.
- Despliegue en Vercel con las variables de entorno y prueba del flujo en produccion.

**Terminado cuando:** el guion de demo se recorre en produccion de principio a fin.

## Pendientes

- PWA (manifest, service worker, instalacion) queda fuera del MVP.
- Realtime queda fuera del MVP; las paginas se actualizan con `revalidatePath` despues de cada accion.
