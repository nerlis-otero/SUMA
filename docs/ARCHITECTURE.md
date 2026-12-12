# Arquitectura

## Vista general

```
                    Navegador (movil primero)
   ┌─────────────────────────────────────────────────────────┐
   │ Next.js App Router                                      │
   │  Client Components: formularios (react-hook-form + zod),│
   │  mapa (react-leaflet, solo cliente), QR (qrcode.react)  │
   └───────────────┬─────────────────────────────────────────┘
                   │ Server Actions / Route Handlers / RSC
   ┌───────────────▼─────────────────────────────────────────┐
   │ Servidor Next.js (Vercel)                               │
   │  src/lib/supabase/server.ts  -> cliente con cookies      │
   │  src/lib/rpc.ts              -> envoltorios tipados RPC  │
   │  src/proxy.ts (Next 16)      -> refresca sesion          │
   └───────────────┬─────────────────────────────────────────┘
                   │ PostgREST (supabase-js) con el JWT del usuario
   ┌───────────────▼─────────────────────────────────────────┐
   │ Supabase                                                │
   │  Auth  -> trigger handle_new_user crea profiles          │
   │  Postgres: tablas + RLS + funciones RPC (logica)         │
   │  Storage: bucket "evidence" (fotos)                      │
   │  Realtime: publicacion lista (sin uso en la UI del MVP)  │
   └─────────────────────────────────────────────────────────┘
```

No hay backend aparte. La logica de negocio vive en Postgres:

- **Lecturas** con `select` directo desde Server Components; RLS filtra por usuario.
- **Altas simples** (`offers`, `spots`, `profiles`) con `insert`/`update` directo; RLS valida rol y propiedad.
- **Transiciones de estado** solo por RPC (`accept_offer`, `assign_route`, `submit_collection`, `review_collection`, `ship_batch`, `confirm_receipt`, `become_collector`). Unica excepcion: la empresa cancela su oferta `pendiente` con `update` (politica `offers_update_company`).

## Decisiones

| Decision | Motivo |
|---|---|
| Logica en funciones SQL `security definer` | Una sola fuente de verdad para las reglas; la app no puede saltarse validaciones. Ahorra un backend en un hackathon de 24 h. |
| RPC llamadas desde el servidor de Next | Las claves y la sesion viajan en cookies httpOnly; los formularios usan Server Actions y `revalidatePath`. |
| Reciclador individual = organizacion de un miembro | Un unico flujo de rutas, entregas y lotes para ambos casos (`organizations.is_individual`). Desde 0004 el individual no gestiona: no acepta ofertas, reporta focos y se une a una organizacion con su codigo para trabajar en ofertas. |
| Codigos de invitacion secretos | El id de la organizacion es visible para cualquier autenticado, asi que no sirve para unirse. Cada organizacion tiene un codigo `RYG-XXXX-XXXX` que solo ve su cuenta (0004). Desde 0006 cada invitacion sirve para un solo registro y caduca a los 15 minutos. |
| Route groups `(auth)` y `(app)` | Separan layouts (publico vs. con navegacion por rol) sin afectar las URLs. |
| `src/features/<dominio>` | Codigo de dominio (componentes, acciones, esquemas zod, consultas) junto, para que cada dominio quede aislado en su carpeta. |
| Mapa solo en cliente | Leaflet usa `window`; se carga con `next/dynamic` y `ssr: false`. Capas: satelital Esri World Imagery y OpenStreetMap. |
| Tipos generados de Supabase | `src/types/database.ts` se regenera con `supabase gen types`; mientras no se regenere, se mantiene a mano con la misma forma. |
| PWA, chat y pagos reales fuera del MVP | Alcance de 24 h. La pantalla de pago es una maqueta. |
| Sugerencia de material con IA en el navegador | Opcional y sin costo: SigLIP 2 (`onnx-community/siglip2-base-patch16-224-ONNX`, imagen cuantizada q4f16, 55 MB, Apache 2.0) corre con `onnxruntime-web` en el telefono y compara la foto con descripciones de texto precalculadas (`public/models/clip-residuos/text-embeddings.json`, generadas con `scripts/clip-embeddings.mjs`). El modelo ONNX se descarga de Hugging Face en una revision fijada y el runtime WASM desde jsDelivr; la primera vez se descargan unos 55 MB. Solo sugiere: preselecciona el material del catalogo por codigo de resina (`material_types.resin_code`, 0015) y la presentacion; el usuario confirma. No se guarda nada. Detalle en `docs/investigacion-ia/README.md`. |

## Estructura

```
src/
  app/
    (auth)/login, registro           paginas publicas
    (app)/empresa|organizacion|reciclador|avistador/...   paneles por rol
    lote/[code]/                     trazabilidad del lote (publica, sin sesion)
    impacto/                         tablero de impacto
  features/<dominio>/                components/, actions.ts, schemas.ts, queries.ts
  components/ui/                     componentes shadcn (generados, no editar a mano salvo ajustes)
  components/layout/                 shell, navegacion por rol, cabecera
  lib/supabase/                      clientes browser, server y helper de middleware
  lib/rpc.ts                         firmas tipadas de las RPC
  lib/utils.ts                       `cn` de shadcn
  types/database.ts                  tipos generados de Supabase
supabase/migrations, seed.sql        esquema y semilla (fuente de verdad)
```

## Convenciones

- **Idioma:** UI, rutas y documentacion en espanol; identificadores de codigo en ingles (coinciden con las tablas).
- **TypeScript estricto**, sin `any`. Tipos de filas desde `Database`, no redefinidos a mano.
- **Server first:** Server Components por defecto; `"use client"` solo para interactividad (formularios, mapa, QR).
- **Mutaciones:** Server Actions en `features/<dominio>/actions.ts`, que validan con zod y llaman a `lib/rpc.ts` o a `insert`/`update` permitidos por RLS.
- **Validacion:** el mismo esquema zod en el formulario (react-hook-form + `@hookform/resolvers/zod`) y en la Server Action.
- **Errores de RPC:** los mensajes de `raise exception` ya estan en espanol; se muestran tal cual al usuario.
- **Fotos:** subida al bucket `evidence` con ruta `<user_id>/<uuid>.<ext>`; se guarda la URL publica en `photo_url`.
- **Estilos:** Tailwind + componentes shadcn; sin CSS a medida salvo `globals.css`.
- **Commits:** Conventional Commits en espanol.

## Observaciones del esquema

El esquema base (`0001`) no se modifica: cada cambio va en una migracion nueva. Estos son los puntos detectados y como se resolvio cada uno.

1. **Trazabilidad del lote limitada por RLS.** `lote/[code]` se pensó para cualquier usuario autenticado, pero `shipments_read` solo deja leer a los miembros de la organizacion que envia (incluidos sus recicladores) y a la empresa duena de la oferta. Un avistador o un reciclador de otra organizacion vera la pagina vacia. **Decision: la trazabilidad es publica, sin sesion.** Se resuelve con `get_batch_trace(p_code)` en `0002_trazabilidad_publica.sql`, que devuelve solo datos aptos para publico (sin telefonos ni ids; del reciclador solo el primer nombre).
2. **Vistas sin `security_invoker`.** `leaderboard` e `impact_stats` se ejecutan con permisos del dueño y saltan la RLS. Para `impact_stats` es lo deseado (agregados). `leaderboard` expone nombre y puntos de todos los recicladores; parece intencional, pero conviene confirmarlo.
3. **`submit_collection` no valida contra la oferta.** No comprueba que `p_material` y `p_condition` coincidan con los de la oferta, y el peso solo debe ser positivo, sin tope relativo a la oferta. Una entrega de otro material cuenta para completar la oferta en `ship_batch`. **Decision: se acepta para el MVP; no se corrige.** Desde 0007 lo que escribe el reciclador es una declaracion: la organizacion confirma kg, material y estado al aprobar (decision del equipo: la foto sigue siendo opcional porque el material se entrega fisicamente).
4. **Pertenencia a organizaciones sin control.** `become_collector(p_org)` y el registro con `org_id` en `user_metadata` aceptan cualquier organizacion. Cualquiera puede unirse a cualquier organizacion. Si se une a una organizacion individual, `can_manage_org()` le da permisos de administrador (aceptar ofertas, asignar rutas, aprobar entregas, enviar lotes). Para la demo basta; en produccion haria falta invitacion o aprobacion. **Resuelto en 0004:** el registro y `join_organization` exigen un codigo de invitacion secreto, `become_collector(p_org)` rechaza el id y `can_manage_org()` es solo para el rol `organizacion`. **Reforzado en 0006:** el código fijo de 0004 se podía compartir; ahora cada invitación sirve para un solo reciclador y caduca a los 15 minutos.
5. **Datos personales visibles.** `profiles_read` permite a cualquier autenticado leer `phone` y `company_name` de todos los perfiles. **`phone` resuelto en 0012 y 0013** (decision del equipo, 2026-12-11): el `select` sobre `profiles` es por columna y no incluye `phone`; cada usuario lee el suyo con `my_phone()`. `company_name` sigue visible porque se muestra en las ofertas.
6. **Vencimiento pasivo.** `expires_at` solo se revisa al aceptar. Una oferta vencida sigue en `pendiente` y no hay estado `vencida`; la UI debe filtrarla.
7. **`impact_stats.collectors`** cuenta perfiles con rol `reciclador` y `organizacion`, no solo recicladores.
8. **Esquema no idempotente.** Tipos, tablas, funciones y politicas (incluidas las de Storage) fallan si se vuelve a ejecutar sin reiniciar; el bucket usa `on conflict do nothing` (procedimiento en `supabase/README.md`).
9. **Entregas sin ruta.** `collections.route_id` es opcional, pero la unica via de alta (`submit_collection`) siempre exige una ruta. Un reciclador individual debe asignarse una ruta a si mismo antes de entregar (`can_manage_org()` lo permite porque `is_individual`). **Desde 0004** el individual ya no asigna rutas ni entrega por su cuenta: trabaja en ofertas como miembro de una organizacion.
10. **Lote sin rechazo.** `shipment_status` solo tiene `enviado` y `recibido`; `confirm_receipt` acepta `received_kg` menor que `total_kg` sin otro efecto.
11. **Bucket `evidence` publico** y con subida para cualquier autenticado, sin limite de ruta por usuario. **Acotado en 0014:** maximo 4 MB, solo fotos (JPEG, PNG, WebP, HEIC/HEIF, GIF; sin SVG) y solo suben avistador y reciclador. Sigue publico para que la trazabilidad muestre las fotos sin sesion.
12. **El lote no cierra la oferta.** `ship_batch` deja la oferta en `en_proceso` hasta `confirm_receipt`. Mientras tanto se pueden asignar rutas y aprobar entregas nuevas que no entran al lote. La UI debe ocultar esas acciones cuando ya hay un lote. **Resuelto en 0005:** con lote enviado la base rechaza rutas, entregas y revisiones de la oferta; `ship_batch` exige que no queden entregas pendientes y borra las rutas sin entregar, liberando sus focos.
13. **El reciclador individual aprueba sus propias entregas.** `can_manage_org()` es verdadero para el y `review_collection` solo exige que la entrega sea de su organizacion. Puede sumarse puntos sin control externo. **Decision: se acepta para el MVP; no se corrige.** Quedo resuelto en 0004 al quitarle la gestion al individual (decision posterior del equipo). Sus ofertas en proceso sin lote volvieron a `pendiente` y sus entregas en ellas quedaron `rechazada`.
14. **El reportante cambia el estado del foco.** `spots_update_own` solo valida `reporter_id`, asi que el autor puede poner `status` en cualquier valor. **Resuelto en 0004:** `update` sobre `spots` queda limitado por columna (sin `status`), y `assign_route` rechaza un foco que no este `reportado`.
15. **Rol autoasignado en el registro.** `handle_new_user` toma `role` de `user_metadata`; cualquiera puede registrarse como empresa u organizacion. **Decision: se acepta para el MVP** (equipo, 2026-12-11). Si se corrige despues, las opciones son un codigo de alta para empresa y organizacion (como las invitaciones de 0006) o una aprobacion manual con rol de administrador.
16. **`impact_stats.cop_paid`** suma `offers.total_value` (kg pedidos por precio), no lo recibido (`received_kg`). Como el MVP no registra pagos, `/impacto` lo muestra como "Valor de ofertas completadas", no como "COP pagados".
17. **Vistas posiblemente legibles por `anon`.** El esquema solo otorga permisos a `authenticated`, pero Supabase aplica privilegios por defecto que dan `select` a `anon` sobre objetos nuevos de `public`. Las tablas quedan protegidas porque sus politicas son `to authenticated`. Las vistas `leaderboard` e `impact_stats`, que saltan la RLS, podrian leerse con la anon key sin sesion. **Confirmado en el proyecto real:** `impact_stats` responde a la anon key sin sesion. Para el MVP se acepta (son agregados), pero `leaderboard` expone nombres y puntos de la misma forma. **`leaderboard` resuelto en 0011:** se quita el `select` de `anon` (comprobado el 2026-12-11 que respondia con nombres completos); `impact_stats` sigue publica.
18. **Despliegue acoplado de 0004.** La migracion cambia el contrato del registro (`invite_code` en vez de `org_id`) y el de `become_collector`. Debe ejecutarse junto con el frontend que envia `invite_code`; con el frontend anterior el registro de miembros falla y el individual ve acciones de organizacion que la base rechaza.
19. **`search_path` sin `pg_temp` explicito.** Las funciones `security definer` usan `set search_path = public`; Postgres busca primero en `pg_temp` si no se nombra. Solo seria explotable por un rol con SQL directo y permiso `TEMP`; `anon` y `authenticated` entran solo por PostgREST. Se acepta para el MVP.
20. **FK duplicadas en `collections` (0007).** `reviewed_by references profiles(id)` y `declared_material_type_id references material_types(id)` dejaron dos relaciones de `collections` con `profiles` y con `material_types`; PostgREST responde PGRST201 a los embeds `collector:profiles(...)` y `material:material_types(...)`, y en produccion fallaron `/reciclador/rutas` y `/organizacion/entregas`. **Resuelto en 0008** (`reviewed_by` referencia `auth.users(id)`) **y 0010** (sin FK en `declared_material_type_id`). `pnpm sql:test` comprueba que ninguna tabla tenga dos FK a la misma tabla; si una tabla necesita dos, el frontend debe nombrar la FK en el embed (`profiles!<fk>(...)`).
