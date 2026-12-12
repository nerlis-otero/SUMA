# Cambios pendientes en el frontend (`src/`)

Traspaso de las correcciones posteriores a la demo. La base de datos ya está lista en `supabase/migrations/0004_invitaciones_y_roles.sql` y `0006_invitaciones_un_uso.sql`, junto con los scripts de `scripts/`. Lo que sigue toca `src/` y le corresponde a quien está rehaciendo el frontend. Cada apartado dice qué archivo cambia y cómo.

**Orden de despliegue.** Ejecuta 0004 y enseguida 0006 en el SQL Editor cuando se fusione este frontend, no antes.

**Cambio de 0006 (invitaciones de un solo uso).** Ya no hay un código fijo por organización: la organización genera un código por reciclador, que sirve para un solo registro y caduca a los 15 minutos. El registro y "Unirme a una organización" no cambian (el reciclador escribe un código). Cambia la página de recicladores (apartado 4) y desaparecen `my_invite_code` y `regenerate_invite_code`. Con 0004 aplicada y el frontend viejo pasan tres cosas:

- El registro de miembros falla, porque el formulario viejo envía `org_id`.
- "Quiero ser reciclador" como miembro falla.
- El reciclador individual ve botones de organización que le devuelven "Solo una organizacion puede...".

## Resumen de la base (0004)

| Cambio | Efecto en la app |
| --- | --- |
| Tabla `organization_invites(id, org_id, code, created_at, expires_at, used_at, used_by, revoked_at)` (0006) | Un código secreto por organización no individual, con formato `RYG-XXXX-XXXX`. Solo lo lee la cuenta de la organización. |
| `create_invite() → { code, expires_at }` (0006) | Nueva invitación de un solo uso, vigente 15 minutos. Solo rol `organizacion`. |
| `revoke_invite(p_code)` (0006) | Anula una invitación propia sin usar. |
| `invite_code_is_valid(p_code) → boolean` | Se puede llamar sin sesión. Sirve para validar el registro antes de crear la cuenta. |
| `join_organization(p_code) → uuid` | Un avistador o un reciclador individual pasa a ser reciclador miembro. Un miembro recibe "Ya perteneces a una organizacion". |
| `handle_new_user` | El miembro se registra con `options.data.invite_code`. Si llega `org_id` o un código inválido, el alta falla. |
| `become_collector(p_org)` | Sin argumento crea al individual, igual que antes. Con `p_org` lanza "Usa el codigo de invitacion de la organizacion". |
| `can_manage_org()` | Solo es verdadero para el rol `organizacion`. El individual ya no acepta ofertas, no asigna rutas, no revisa entregas ni envía lotes. |
| `assign_route` | Rechaza un foco que ya no está `reportado`: "El foco ya fue asignado o recogido". |
| `my_progress() → jsonb` | Cifras del reciclador para "Mi progreso" (ver el apartado 6). |
| Permisos de `spots` | El autor solo edita título, descripción, ubicación, foto, material y kg. El estado cambia solo por RPC. |
| Datos | Las ofertas `en_proceso` de organizaciones individuales sin lote vuelven a `pendiente`. Sus entregas quedan `rechazada`. |

Los códigos se normalizan: `ryg 4k7p 9qxm`, `4K7P9QXM` y `RYG-4K7P-9QXM` valen igual. No hay letras ambiguas (`0`, `1`, `I`, `L` ni `O`).

## 1. Tipos y RPC

`src/types/database.ts`: lo ideal es regenerarlo con `supabase gen types` (ver `supabase/README.md`). Si sigue a mano, agrega esto:

```ts
// Tables
organization_invites: {
  Row: { id: string; org_id: string; code: string; created_at: string; expires_at: string;
         used_at: string | null; used_by: string | null; revoked_at: string | null };
  Insert: { id?: string; org_id: string; code: string; created_at?: string; expires_at?: string;
            used_at?: string | null; used_by?: string | null; revoked_at?: string | null };
  Update: { id?: string; org_id?: string; code?: string; created_at?: string; expires_at?: string;
            used_at?: string | null; used_by?: string | null; revoked_at?: string | null };
  Relationships: [
    { foreignKeyName: "organization_invites_org_id_fkey"; columns: ["org_id"]; isOneToOne: false;
      referencedRelation: "organizations"; referencedColumns: ["id"] },
    { foreignKeyName: "organization_invites_used_by_fkey"; columns: ["used_by"]; isOneToOne: false;
      referencedRelation: "profiles"; referencedColumns: ["id"] },
  ];
};

// Functions
invite_code_is_valid: { Args: { p_code: string }; Returns: boolean };
join_organization: { Args: { p_code: string }; Returns: string };
create_invite: { Args: never; Returns: Json };          // { code: string; expires_at: string }
my_progress: { Args: never; Returns: Json };
revoke_invite: { Args: { p_code: string }; Returns: undefined };
```

`src/lib/rpc.ts`: suma los nombres a la unión de `makeRpc` y exporta los envoltorios.

```ts
/** Organizacion: invitacion de un solo uso, vigente 15 minutos. Devuelve { code, expires_at }. */
export const createInvite = makeRpc("create_invite");
/** Organizacion: anula una invitacion propia sin usar. */
export const revokeInvite = makeRpc("revoke_invite");
/** Publico: true si el codigo esta vigente (sin usar, sin anular, sin vencer). No lo consume. */
export const inviteCodeIsValid = makeRpc("invite_code_is_valid");
/** Avistador o reciclador individual: se une a la organizacion del codigo. */
export const joinOrganization = makeRpc("join_organization");
/** Reciclador: cifras de su progreso. */
export const myProgress = makeRpc("my_progress");
```

Las RPC sin argumentos tienen `Args: never`. Para llamarlas como `createInvite()`, cambia la firma de lo que devuelve `makeRpc` a `async (...params: [Fns[N]["Args"]] extends [never] ? [] : [Fns[N]["Args"]])` y pasa `params[0]` a `rpc`. Corrige además el comentario de `becomeCollector`: ya no acepta una organización.

## 2. Registro con código de invitación

Archivos: `src/features/auth/schemas.ts`, `src/features/auth/actions.ts` y `src/features/auth/components/register-form.tsx`.

- Renombra el campo `org_id` a `invite_code` en el esquema, en la lectura de `FormData` y en el formulario. Etiqueta: "Código de invitación". Placeholder: `RYG-XXXX-XXXX`.
- En `superRefine`, si el usuario es miembro, quita la validación de UUID. Basta con exigir que el campo no esté vacío y que tenga 8 caracteres alfanuméricos sin contar el prefijo ni los guiones. La validez real la decide la base.
- En `signUp`, antes de `supabase.auth.signUp`, valida el código. Así el error es claro, porque si el trigger falla GoTrue solo responde "Database error saving new user".

```ts
if (isMember) {
  const { data: valid } = await supabase.rpc("invite_code_is_valid", { p_code: v.invite_code! });
  if (!valid) return { ok: false, error: "El código de invitación no es válido. Pídele uno nuevo a tu organización." };
}
// ...
options: { data: { /* ... */ invite_code: isMember ? v.invite_code : undefined } }
```

- No vuelvas a enviar `org_id` en `options.data`: el trigger lo rechaza.

## 3. "Quiero ser reciclador" y "Unirme a una organización"

Archivos: `src/features/spots/schemas.ts`, `src/features/spots/actions.ts` y `src/features/spots/components/become-collector-card.tsx`.

- En `becomeCollectorSchema`, la opción `miembro` pide `invite_code` (texto no vacío) en vez de `org_id` (UUID).
- En `becomeCollectorAction`:

```ts
if (values.kind === "miembro") await joinOrganization({ p_code: values.invite_code });
else await becomeCollector({});
```

- En la tarjeta, cambia el campo a `invite_code`, con la etiqueta "Código de invitación".
- Nuevo: una tarjeta "Unirme a una organización" para el reciclador individual, por ejemplo en `/reciclador/progreso` o en `/reciclador/rutas`, visible solo si `profile.subrole === "individual"`. Es un formulario con `invite_code` que llama a `joinOrganization`, ejecuta `revalidatePath("/", "layout")` y redirige a `/reciclador/rutas`. Errores posibles: "Codigo de invitacion no valido" y "Ya perteneces a una organizacion".

## 4. Página de recicladores de la organización

Archivo: `src/app/(app)/organizacion/recicladores/page.tsx`.

- Hoy muestra `profile.org_id`, que no es secreto: cualquier autenticado lo lee en `organizations`. Quítalo.
- Agrega un botón "Generar invitación" con una Server Action que llame a `createInvite()` y muestre el código y su vencimiento: "Compártelo con una sola persona. Sirve para un registro y vence en 15 minutos".
- Debajo, la lista de invitaciones con `select code, created_at, expires_at, used_at, revoked_at, used_by:profiles!organization_invites_used_by_fkey(full_name) from organization_invites order by created_at desc` (la RLS ya filtra por organización). Estado: vigente, usada por <nombre>, vencida o anulada. Las vigentes llevan un botón "Anular" que llama a `revokeInvite({ p_code })`. Tras cada acción, `revalidatePath("/organizacion/recicladores")`.

## 5. El reciclador individual no gestiona

Archivos: `src/features/routes/queries.ts`, `src/features/auth/roles.ts` y `src/app/(app)/organizacion/layout.tsx`.

- `canManageOrg(profile)` queda como `profile.role === "organizacion" && profile.org_id != null`. Así la base y la UI quedan alineadas.
- `navForProfile` deja de agregar los enlaces de organización (Ofertas, Asignar rutas, Revisar entregas, Lotes) para el individual. Con esto el individual deja de ver `/organizacion/entregas` en su panel ("Revisar entregas" junto a "Entrega").
- Puedes dejar `organizacion/layout.tsx` como está, porque usa `canManageOrg`, o cambiarlo por `requireRole("organizacion")`.
- El individual conserva Rutas, Entrega, Mapa y Mi progreso. Agrega "Reportar" a su menú (ver el apartado 6). Hoy solo `/avistador/reportar` muestra el formulario y ese layout exige el rol `avistador`. La opción más simple es una página `/reciclador/reportar` que reutilice `ReportSpotForm`. La política `spots_insert` ya permite reportar al rol `reciclador`.
- Busca otros sitios que usen `subrole === "individual"` para mostrar acciones de organización (`grep -rn "individual" src`) y quítalos.

## 6. Menú del reciclador: sin puntos, con "Mi progreso"

Archivos: `src/features/auth/roles.ts`, `src/app/(app)/reciclador/puntos/page.tsx` y la nueva `src/app/(app)/reciclador/progreso/page.tsx`.

- En `NAV_BY_ROLE.reciclador`, quita `{ href: "/reciclador/puntos", label: "Puntos" }` e `impactLink`. Agrega `{ href: "/reciclador/progreso", label: "Mi progreso" }` y, si aplicas el apartado 5, `{ href: "/reciclador/reportar", label: "Reportar" }`.
- Borra `reciclador/puntos/page.tsx`, o deja una redirección a `/reciclador/progreso`.
- Crea `reciclador/progreso/page.tsx` como Server Component. Llama a `myProgress()` y muestra tarjetas sencillas con las cifras.

| Campo de `my_progress()` | Texto sugerido |
| --- | --- |
| `kg_approved` | Kg aprobados |
| `kg_delivered` | Kg entregados (incluye pendientes y rechazados) |
| `routes_completed` / `routes_assigned` | Rutas completadas / asignadas |
| `routes_open` | Rutas por hacer |
| `collections_pending`, `collections_approved`, `collections_rejected` | Entregas pendientes, aprobadas y rechazadas |
| `spots_collected` | Focos recogidos |
| `spots_reported` | Focos reportados |
| `offers_contributed` | Ofertas a las que aportaste |
| `batches_shipped`, `batches_received` | Lotes enviados y recibidos con tus entregas |
| `kg_in_received_batches` | Kg tuyos que ya recibió una empresa |
| `last_delivery_at` | Última entrega (`formatDate`, o "Sin entregas" si es `null`) |
| `value_generated_cop` (0009) | Valor generado (`formatCOP`): kg aprobados × precio por kg de cada oferta |
| `value_in_received_batches_cop` (0009) | Valor de tus kg que ya recibió una empresa (`formatCOP`) |

**Valor generado (0009). Hecho.** `0009_valor_generado.sql` agrega a `my_progress()` las dos claves de arriba. `/reciclador/progreso` muestra "Valor generado" junto a "Material aprobado", con la nota de que no es un pago, y una tarjeta con el valor de los kg que ya recibió una empresa. `/reciclador/rutas` muestra el precio por kg de la oferta en cada ruta y una columna "Valor generado" en "Mis entregas" (`weight_kg × offer.price_per_kg`, solo en las `aprobada`).

Los numéricos llegan como `number` (los kg pueden traer decimales). Usa `formatKg`. El tipo de retorno es `Json`: valida la forma con un `z.object` antes de usarla.

- Puntos en el resto de la app: en `src/app/impacto/page.tsx`, quita la tabla "Top 10 recicladores", que ordena por puntos. Si se quiere un ranking, que sea por kg (`leaderboard.kg`), sin la columna de puntos. Revisa también `src/features/rewards/` y cualquier texto con "puntos" (`grep -rni "punto" src`). La base sigue sumando puntos en `rewards_ledger`, pero la UI ya no los muestra.

## 7. Reporte de foco: conservar los campos y confirmar el envío

**Hecho (QA-07).** `report-spot-form.tsx` envía la acción a mano y solo reinicia el formulario (y el mapa, con `key`) si se guardó; los avisos van arriba con `aria-live` y desplazamiento; el botón dice "Enviando…". `LocationPicker` acepta `onChange`, que el formulario usa para borrar el aviso de ubicación al marcar un punto. Lo que sigue queda como referencia.

Archivo: `src/features/spots/components/report-spot-form.tsx`.

Hay dos problemas:

- **Campos borrados tras un error.** Con `<form action={formAction}>`, React 19 reinicia los campos no controlados al terminar la acción, haya salido bien o mal. Por eso un error (por ejemplo, una foto rechazada por el servidor o una sesión vencida) deja el formulario vacío.
- **Sin confirmación visible.** Los reportes sí se guardan (en producción hay tres reportes iguales de la misma persona en un minuto). El aviso "Foco reportado" sale al final, debajo del mapa y del campo de foto, y en el celular no se ve.

Cambios:

1. Envía tú mismo la acción, para que React no reinicie el formulario, y reinícialo solo cuando salga bien. Hazlo dentro de un envoltorio de la acción, no en un `useEffect` (la regla de React Hooks marca `setState` dentro de efectos):

```tsx
const formRef = useRef<HTMLFormElement>(null);
const statusRef = useRef<HTMLDivElement>(null);
const [sentCount, setSentCount] = useState(0);
const [isSubmitting, startTransition] = useTransition();

const [state, formAction, pending] = useActionState(
  async (prev: ActionResult, data: FormData) => {
    const result = await reportSpotAction(prev, data);
    if (result.ok) {
      formRef.current?.reset();
      setPhotoInfo(null);
      setSentCount((n) => n + 1); // reinicia el LocationPicker (punto 4)
    }
    requestAnimationFrame(() => statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
    return result;
  },
  initialActionResult,
);

function onSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  // ...validaciones actuales (compresion, foto, ubicacion)...
  const data = new FormData(event.currentTarget);
  startTransition(() => formAction(data));
}

<form ref={formRef} onSubmit={onSubmit}>  {/* sin action= */}
```

2. Mueve los avisos de error y de éxito al principio del formulario, dentro de `<div ref={statusRef} aria-live="polite">`. El de éxito debe decir "Foco reportado. Ya aparece en el mapa" con el enlace a "Mis reportes".
3. Como el desplazamiento corre en cada envío, también funciona cuando dos reportes seguidos devuelven el mismo mensaje.
4. El `LocationPicker` (`src/features/map/location-picker.tsx`) guarda la posición en su propio estado y la expone en `<input type="hidden" value=...>`. `form.reset()` no la borra. Tras un éxito, reinícialo: por ejemplo, cambia su `key` (`<LocationPickerLazy key={sentCount} />`) o agrégale una prop `resetSignal`. Tras un error no lo toques: la ubicación debe quedarse.
5. Mientras `isSubmitting || pending`, deja el botón deshabilitado con "Enviando…" para evitar reportes duplicados.

## 8. Asignación de rutas

Se probó a fondo y la asignación funciona: hay pruebas directas a la RPC con usuarios nuevos, y el formulario real en producción respondió "Ruta asignada" sin errores en la consola. No hay un bug reproducible en `assign-route-form.tsx` ni en `assignRouteAction`. Los fallos que pudo ver quien lo reportó tienen estas causas, ya cubiertas:

| Situación | Lo que se veía | Arreglo |
| --- | --- | --- |
| El reciclador individual entraba a "Asignar rutas" | La lista mostraba "No hay ofertas para asignar" y el botón quedaba inactivo, porque el individual debía aceptar una oferta primero. | El individual ya no asigna rutas (apartado 5). |
| Una organización sin miembros | "Aún no hay recicladores" y el botón inactivo. Unirse exigía pegar un UUID largo. | Códigos `RYG-XXXX-XXXX` (apartados 2 a 4). |
| Un foco que otra organización asignó mientras la página seguía abierta | Antes se aceptaba y el foco quedaba en dos rutas. | Ahora la base responde "El foco ya fue asignado o recogido". El formulario ya muestra ese error. |
| La página quedó abierta durante un redespliegue de Vercel | La Server Action vieja ya no existe y Next muestra un error genérico. | Recargar la página. Si se quiere, `error.tsx` en `(app)` puede sugerir recargar. |

Mejoras opcionales en `src/features/routes/components/organizacion/assign-route-form.tsx`:

- Si no hay ofertas, muestra un enlace a `/organizacion/ofertas`. Si no hay recicladores, uno a `/organizacion/recicladores`.
- Tras un éxito, limpia el foco elegido. React ya reinicia el formulario. El foco asignado desaparece de la lista al revalidar.

## 8b. Cierre con lote (0005)

`0005_cierre_con_lote.sql` no cambia firmas y funciona con el frontend actual: la base ya rechaza lo indebido con un mensaje. Estos ajustes solo evitan que el usuario vea botones que fallan.

| Situación | Error de la base | Ajuste sugerido |
| --- | --- | --- |
| Enviar un lote con entregas `pendiente` en la oferta | `Revisa las N entregas pendientes antes de enviar el lote` | **Hecho (QA-06):** `shippable-offers.tsx` muestra "Entregas por revisar" con los kg pendientes y un enlace a `/organizacion/entregas` en lugar del botón. |
| Asignar ruta, entregar o revisar en una oferta con lote | `Esta oferta ya tiene un lote enviado` | Ocultar la oferta en el formulario de rutas y sus entregas en `/organizacion/entregas` cuando `offer.shipment` existe. |
| Rutas `asignada` sin entregar al enviar el lote | — | `ship_batch` las borra y devuelve sus focos a `reportado`; desaparecen de `/reciclador/rutas` al revalidar. |

## 8c. La organización confirma kg y material (0007)

`0007_pesaje_organizacion.sql` no depende de 0004 y funciona con el frontend actual: `review_collection(p_collection, p_approve)` sigue aprobando lo declarado. Para que la organización registre lo que pesó:

- `src/types/database.ts`: en `collections` agrega `declared_weight_kg: number`, `declared_material_type_id: number`, `declared_material_condition: material_condition`, `reviewed_by: string | null` y `reviewed_at: string | null`. En `review_collection.Args` agrega `p_weight?: number`, `p_material?: number` y `p_condition?: material_condition`.
- `/organizacion/entregas`: en el formulario de aprobar, campos "Peso recibido (kg)", "Material" y "Estado", precargados con lo declarado. `reviewCollectionAction` los envía solo si cambian. Errores de la base: `El peso recibido debe ser mayor que cero`, `Material no encontrado`, `El peso y el material solo se confirman al aprobar`.
- Donde se muestre una entrega revisada, si `weight_kg` difiere de `declared_weight_kg`, mostrar ambos ("Declarado 15 kg · Recibido 12 kg").
- La foto sigue siendo opcional.

## 8d. Teléfono privado (0012 y 0013). Hecho

Cualquier usuario con sesión podía leer el teléfono de todos los perfiles. Desde 0013 el permiso de leer `profiles` es por columna y no incluye `phone`.

- `getCurrentProfile` pide columnas explícitas (`id,role,subrole,full_name,company_name,org_id,created_at`) y el tipo `Profile` ya no tiene `phone`.
- `/empresa/perfil` lee el teléfono propio con `myPhone()` (RPC `my_phone`, 0012). `updateProfileAction` lo sigue guardando con `update`.
- **Regla para código nuevo:** nunca `select("*")` sobre `profiles` ni embebidos `profiles(*)`: fallan con `permission denied`. Pide las columnas que muestras.

Orden de despliegue: 0012 → desplegar este frontend → 0013. Con 0013 y el frontend anterior no carga ninguna página con sesión.

## 9. Cómo verificar

1. `pnpm lint` y `pnpm build` en verde.
2. Ejecuta `0004_invitaciones_y_roles.sql` en el SQL Editor. Debe terminar con un aviso: "Ofertas de individuales liberadas: N...".
3. `E2E_EMAIL_DOMAIN=reciclo.demo pnpm e2e`: todos los pasos en `OK`. Incluye el registro con una invitación de un solo uso, su reutilización rechazada, la anulación, los rechazos de `org_id` y de códigos inválidos, `join_organization`, `regenerate_invite_code`, el individual sin `accept_offer` y `my_progress`.
4. `pnpm demo`: imprime el código de invitación de la organización demo.
5. `BASE_URL=<url> pnpm smoke`: sin `FALLA` ni `AVISO`. Los avisos señalan cambios de este documento que faltan en ese despliegue: `/reciclador/progreso` y las redirecciones del individual fuera de `/organizacion/*`.
