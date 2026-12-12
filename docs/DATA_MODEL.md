# Modelo de datos — "Reciclo y gano"

Fuente de verdad: `supabase/migrations/0001_schema.sql` (esquema, RLS, funciones, vistas, storage y realtime) y `supabase/seed.sql` (catálogo de materiales). Postgres 15+ / Supabase.

## Diagrama ER

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "id (trigger on_auth_user_created)"
    ORGANIZATIONS |o--o{ PROFILES : "org_id (opcional)"
    PROFILES ||--o{ SPOTS : "reporter_id"
    PROFILES ||--o{ OFFERS : "company_id"
    ORGANIZATIONS |o--o{ OFFERS : "accepted_by_org"
    MATERIAL_TYPES ||--o{ OFFERS : "material_type_id"
    MATERIAL_TYPES |o--o{ SPOTS : "material_type_id"
    MATERIAL_TYPES ||--o{ COLLECTIONS : "material_type_id"
    OFFERS ||--o{ ROUTES : "offer_id (cascade)"
    ORGANIZATIONS ||--o{ ROUTES : "org_id"
    PROFILES ||--o{ ROUTES : "collector_id"
    SPOTS |o--o{ ROUTES : "spot_id"
    ROUTES |o--o{ COLLECTIONS : "route_id"
    OFFERS ||--o{ COLLECTIONS : "offer_id"
    ORGANIZATIONS ||--o{ COLLECTIONS : "org_id"
    PROFILES ||--o{ COLLECTIONS : "collector_id"
    SPOTS |o--o{ COLLECTIONS : "spot_id"
    OFFERS ||--o| SHIPMENTS : "offer_id (unique)"
    ORGANIZATIONS ||--o{ SHIPMENTS : "org_id"
    SHIPMENTS ||--o{ SHIPMENT_ITEMS : "shipment_id (cascade)"
    COLLECTIONS ||--o| SHIPMENT_ITEMS : "collection_id (unique)"
    PROFILES ||--o{ REWARDS_LEDGER : "profile_id"
    COLLECTIONS |o--o{ REWARDS_LEDGER : "collection_id"

    ORGANIZATIONS {
        uuid id PK
        text name
        boolean is_individual
        timestamptz created_at
    }
    PROFILES {
        uuid id PK "FK auth.users"
        user_role role
        text subrole
        text full_name
        text company_name
        text phone
        uuid org_id FK
        timestamptz created_at
    }
    MATERIAL_TYPES {
        serial id PK
        text category
        text presentation
        int ref_price_cop_kg
        int ref_min_cop_kg
        int ref_max_cop_kg
        int points_per_kg
        smallint resin_code
    }
    SPOTS {
        uuid id PK
        uuid reporter_id FK
        text title
        text description
        double lat
        double lng
        text photo_url
        int material_type_id FK
        numeric est_kg
        spot_status status
        timestamptz created_at
    }
    OFFERS {
        uuid id PK
        uuid company_id FK
        int material_type_id FK
        material_condition material_condition
        numeric quantity_kg
        int price_per_kg
        numeric total_value "generada"
        text delivery_conditions
        timestamptz expires_at
        offer_status status
        uuid accepted_by_org FK
        timestamptz created_at
    }
    ROUTES {
        uuid id PK
        uuid offer_id FK
        uuid org_id FK
        uuid collector_id FK
        uuid spot_id FK
        text notes
        route_status status
        timestamptz created_at
    }
    COLLECTIONS {
        uuid id PK
        uuid route_id FK
        uuid offer_id FK
        uuid org_id FK
        uuid collector_id FK
        int material_type_id FK
        material_condition material_condition
        numeric weight_kg
        text origin
        uuid spot_id FK
        text photo_url
        review_status review
        timestamptz created_at
    }
    SHIPMENTS {
        uuid id PK
        uuid offer_id FK "unique"
        uuid org_id FK
        text code "unique"
        numeric total_kg
        numeric received_kg
        shipment_status status
        timestamptz shipped_at
        timestamptz received_at
    }
    SHIPMENT_ITEMS {
        uuid shipment_id PK
        uuid collection_id PK "unique"
    }
    REWARDS_LEDGER {
        uuid id PK
        uuid profile_id FK
        int points
        text reason
        uuid collection_id FK
        timestamptz created_at
    }
```

`AUTH_USERS` es `auth.users` de Supabase (no se define en el esquema).

## Enums

| Tipo | Valores |
|---|---|
| `user_role` | `empresa`, `organizacion`, `reciclador`, `avistador` |
| `offer_status` | `pendiente`, `en_proceso`, `completada`, `cancelada` |
| `material_condition` | `limpio`, `sucio`, `compactado`, `suelto` |
| `route_status` | `asignada`, `completada` |
| `review_status` | `pendiente`, `aprobada`, `rechazada` |
| `shipment_status` | `enviado`, `recibido` |
| `spot_status` | `reportado`, `asignado`, `recogido` |

Máquinas de estado y transiciones: ver `FLOW.md`.

## Reglas generales de RLS y permisos

- RLS activo en las 10 tablas.
- `grant select on all tables` a `authenticated` (incluye vistas); `grant insert, update` solo sobre `spots`, `offers`, `profiles`. El esquema no da grants explícitos a `anon`, pero Supabase aplica privilegios por defecto sobre objetos nuevos de `public`, así que los permisos **efectivos** de `anon` hay que verificarlos en la instancia. Las tablas quedan protegidas porque sus políticas son `to authenticated`; las vistas sin `security_invoker` no.
- No hay políticas de `delete` ni grants de `delete` en ninguna tabla.
- Tablas sin `insert`/`update` desde el cliente (`organizations`, `routes`, `collections`, `shipments`, `shipment_items`, `rewards_ledger`, `material_types`): se escriben únicamente vía triggers/RPC `security definer`.
- `grant execute on all functions` a `authenticated`.

## Tablas

### `organizations`

Propósito: agrupa recicladores. Un reciclador individual es una organización de un solo miembro (`is_individual = true`).

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `id` | uuid | no | PK, `gen_random_uuid()` |
| `name` | text | no | — |
| `is_individual` | boolean | no | `false` |
| `created_at` | timestamptz | no | `now()` |

- Lectura: cualquier autenticado (`organizations_read`, `using (true)`).
- Escritura: ninguna directa; se crea en `handle_new_user` y `become_collector`.

### `organization_invites` (0004, 0006)

Propósito: invitaciones de un solo uso de cada organización no individual (desde 0006; en 0004 era un código fijo por organización).

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `id` | uuid | no | PK, `gen_random_uuid()` (0006) |
| `org_id` | uuid | no | FK `organizations(id)` `on delete cascade`; índice `(org_id, created_at desc)` |
| `code` | text | no | UNIQUE (no se reutiliza nunca), CHECK formato `RYG-XXXX-XXXX` (alfabeto `23456789ABCDEFGHJKMNPQRSTUVWXYZ`) |
| `created_at` | timestamptz | no | `now()` |
| `expires_at` | timestamptz | no | `now() + 15 minutos` (0006) |
| `used_at` | timestamptz | sí | Cuándo se usó (0006) |
| `used_by` | uuid | sí | FK `profiles(id)` `on delete set null`: quién lo usó (0006) |
| `revoked_at` | timestamptz | sí | Cuándo se anuló (0006). Los códigos fijos de 0004 sin usar quedaron anulados al aplicar 0006 |

Un código está vigente si `used_at`, `revoked_at` son nulos y `expires_at > now()`.

- Lectura (`organization_invites_read_own`): solo la cuenta de la organización (`org_id = my_org() and my_role() = 'organizacion'`). Los miembros no lo ven. Sin acceso para `anon`.
- Escritura: ninguna desde el cliente. `create_invite()` crea, `revoke_invite()` anula, y el registro o `join_organization` consumen (0006). El trigger `organizations_issue_invite` de 0004 se quitó: una organización nueva no recibe código.

### `profiles`

Propósito: datos de cada usuario (1:1 con `auth.users`). Se crea automáticamente por trigger.

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `id` | uuid | no | PK, FK `auth.users(id)` `on delete cascade` |
| `role` | `user_role` | no | — |
| `subrole` | text | sí | CHECK `in ('persona','comercio','individual','miembro')`. Avistador: `persona`/`comercio`; reciclador: `individual`/`miembro` |
| `full_name` | text | no | `''` |
| `company_name` | text | sí | — |
| `phone` | text | sí | Privado desde 0013: solo lo lee su dueño, con `my_phone()` (0012) |
| `org_id` | uuid | sí | FK `organizations(id)` |
| `created_at` | timestamptz | no | `now()` |

- Lectura: cualquier autenticado (`profiles_read`). Desde 0013 el `select` es por columna y no incluye `phone`: `select *` falla, hay que pedir columnas.
- Escritura: `insert` sin política (denegado; lo hace el trigger). `update` solo del propio perfil (`profiles_update_own`): `using id = auth.uid()` y `with check id = auth.uid() and role = my_role() and org_id is not distinct from my_org()`, es decir, no puede cambiar `role` ni `org_id` (sí `subrole`, nombre, empresa, teléfono). El cambio de rol solo ocurre por `become_collector` y `join_organization`.

### `material_types`

Propósito: catálogo de materiales con precio de referencia y puntos. Ver [Seed](#seed). Desde 0015 incluye todas las familias de plástico de la encuesta Plas-TIC / ACOPLASTICOS de mayo 2025 (PET, PEAD, PVC, PEBD, PP, PS y rígido mixto), 18 filas.

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `id` | serial | no | PK |
| `category` | text | no | — |
| `presentation` | text | no | `unique (category, presentation)` |
| `ref_price_cop_kg` | integer | no | promedio nacional ACOPLASTICOS (mayo 2025) |
| `ref_min_cop_kg` | integer | sí | — |
| `ref_max_cop_kg` | integer | sí | — |
| `points_per_kg` | integer | no | `10` |
| `resin_code` | smallint | sí | generada desde `category`: 1 PET, 2 PEAD, 3 PVC, 4 PEBD, 5 PP, 6 PS, 7 Otros; null en `Rigido mixto` (0015) |

- Lectura: cualquier autenticado. Escritura: ninguna desde el cliente.

### `spots`

Propósito: focos de residuos reportados por avistadores/comercios (y recicladores).

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `id` | uuid | no | PK |
| `reporter_id` | uuid | no | FK `profiles(id)` |
| `title` | text | no | `''` |
| `description` | text | sí | — |
| `lat`, `lng` | double precision | no | — |
| `photo_url` | text | sí | — |
| `material_type_id` | int | sí | FK `material_types(id)` |
| `est_kg` | numeric(10,2) | sí | — |
| `status` | `spot_status` | no | `'reportado'` |
| `created_at` | timestamptz | no | `now()` |

- Índice: `spots(status)`.
- Lectura: cualquier autenticado.
- Insert: `reporter_id = auth.uid()` y `my_role() in ('avistador','reciclador')`.
- Update: solo el reportante (`reporter_id = auth.uid()` antes y después). Desde 0004, solo las columnas `title`, `description`, `lat`, `lng`, `photo_url`, `material_type_id` y `est_kg` (grant por columna); `status` no.
- `status` también cambia por `assign_route` y `submit_collection`.

### `offers`

Propósito: oferta tipo bounty publicada por una empresa.

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `id` | uuid | no | PK |
| `company_id` | uuid | no | FK `profiles(id)` |
| `material_type_id` | int | no | FK `material_types(id)` |
| `material_condition` | `material_condition` | no | — |
| `quantity_kg` | numeric(10,2) | no | CHECK `> 0` |
| `price_per_kg` | integer | no | CHECK `> 0` (COP) |
| `total_value` | numeric(14,2) | sí (declarada; nunca nula porque sus operandos son obligatorios) | **generada** `quantity_kg * price_per_kg` (stored) |
| `delivery_conditions` | text | sí | — |
| `expires_at` | timestamptz | sí | tiempo de espera para aceptar |
| `status` | `offer_status` | no | `'pendiente'` |
| `accepted_by_org` | uuid | sí | FK `organizations(id)` |
| `created_at` | timestamptz | no | `now()` |

- Índice: `offers(status)`.
- Lectura: cualquier autenticado (`offers_read`).
- Insert: `company_id = auth.uid()`, `my_role() = 'empresa'`, `status = 'pendiente'`.
- Update por la empresa dueña solo si está `pendiente`, y el resultado debe quedar `pendiente` o `cancelada` con `accepted_by_org is null`. Demás transiciones: `accept_offer`, `confirm_receipt`.

### `routes`

Propósito: asignación de trabajo de la organización a uno de sus recicladores para una oferta (opcionalmente un foco).

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `id` | uuid | no | PK |
| `offer_id` | uuid | no | FK `offers(id)` `on delete cascade` |
| `org_id` | uuid | no | FK `organizations(id)` |
| `collector_id` | uuid | no | FK `profiles(id)` |
| `spot_id` | uuid | sí | FK `spots(id)` |
| `notes` | text | sí | — |
| `status` | `route_status` | no | `'asignada'` |
| `created_at` | timestamptz | no | `now()` |

- Índices: `routes(collector_id)`, `routes(org_id)`.
- Lectura (`routes_read`): el reciclador asignado, cualquier usuario cuyo `my_org()` sea `org_id`, o la empresa dueña de la oferta.
- Escritura: solo por `assign_route` / `submit_collection`.

### `collections`

Propósito: formulario de entrega del reciclador a su organización; sujeto a revisión.

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `id` | uuid | no | PK |
| `route_id` | uuid | sí | FK `routes(id)` (el RPC siempre la informa) |
| `offer_id` | uuid | no | FK `offers(id)` |
| `org_id` | uuid | no | FK `organizations(id)` |
| `collector_id` | uuid | no | FK `profiles(id)` |
| `material_type_id` | int | no | FK `material_types(id)`. Desde 0007, el confirmado por la organización |
| `material_condition` | `material_condition` | no | Desde 0007, el confirmado |
| `weight_kg` | numeric(10,2) | no | CHECK `> 0`. Desde 0007, el confirmado; puntos, avance, lote e impacto lo usan |
| `declared_weight_kg` | numeric(10,2) | no | CHECK `> 0`. Lo que declaró el reciclador (0007, trigger `collections_keep_declared`) |
| `declared_material_type_id` | int | no | Declarado (0007). Sin FK desde 0010 para no duplicar la relación con `material_types` en PostgREST; lo copia el trigger desde `material_type_id`, que sí tiene FK |
| `declared_material_condition` | `material_condition` | no | Declarado (0007) |
| `reviewed_by` | uuid | sí | FK `auth.users(id)` `on delete set null`: quién revisó (0007; desde 0008 apunta a `auth.users`, mismo id que `profiles.id`, para no duplicar la relación con `profiles` en PostgREST) |
| `reviewed_at` | timestamptz | sí | Cuándo se revisó (0007) |
| `origin` | text | sí | — |
| `spot_id` | uuid | sí | FK `spots(id)` |
| `photo_url` | text | sí | evidencia (ver Storage) |
| `review` | `review_status` | no | `'pendiente'` |
| `created_at` | timestamptz | no | `now()` |

- Índices: `collections(offer_id)`, `collections(org_id)`.
- Lectura (`collections_read`): el reciclador autor, usuarios con `my_org() = org_id`, o la empresa dueña de la oferta.
- Escritura: `submit_collection` (alta) y `review_collection` (cambia `review` y, desde 0007, puede confirmar `weight_kg`, `material_type_id` y `material_condition`).

### `shipments`

Propósito: lote enviado por la organización a la empresa (trazabilidad con QR). Máximo uno por oferta.

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `id` | uuid | no | PK |
| `offer_id` | uuid | no | FK `offers(id)`, `unique` |
| `org_id` | uuid | no | FK `organizations(id)` |
| `code` | text | no | `unique`; formato `LOTE-` + 8 hex mayúscula; se muestra como QR |
| `total_kg` | numeric(10,2) | no | suma de kg aprobados al enviar |
| `received_kg` | numeric(10,2) | sí | fijado en `confirm_receipt` (por defecto `total_kg`) |
| `status` | `shipment_status` | no | `'enviado'` |
| `shipped_at` | timestamptz | no | `now()` |
| `received_at` | timestamptz | sí | — |

- Lectura (`shipments_read`): `my_org() = org_id` o empresa dueña de la oferta.
- Escritura: `ship_batch` y `confirm_receipt`.

### `shipment_items`

Propósito: entregas aprobadas incluidas en un lote.

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `shipment_id` | uuid | no | PK compuesta, FK `shipments(id)` `on delete cascade` |
| `collection_id` | uuid | no | PK compuesta, FK `collections(id)`, `unique` (una entrega solo en un lote) |

- Lectura (`shipment_items_read`): si el lote padre es visible para el usuario (la subconsulta a `shipments` pasa por su RLS).
- Escritura: solo `ship_batch`.

### `rewards_ledger`

Propósito: libro de puntos de los recicladores.

| Columna | Tipo | Null | Default / restricción |
|---|---|---|---|
| `id` | uuid | no | PK |
| `profile_id` | uuid | no | FK `profiles(id)` |
| `points` | integer | no | sin CHECK (admitiría negativos; hoy solo hay positivos) |
| `reason` | text | no | hoy `'Entrega aprobada'` |
| `collection_id` | uuid | sí | FK `collections(id)` |
| `created_at` | timestamptz | no | `now()` |

- Lectura (`rewards_read_own`): solo `profile_id = auth.uid()`.
- Escritura: solo `review_collection` al aprobar (`weight_kg * points_per_kg` convertido con `::int`, que redondea; puede dar 0 con pesos muy bajos).

## Vistas

| Vista | Seguridad | Qué calcula |
|---|---|---|
| `offer_progress` | `security_invoker = true` (aplica el RLS de quien consulta) | Por oferta: `offer_id`, `quantity_kg`, `approved_kg` (suma de `weight_kg` con `review='aprobada'`), `pending_kg` (suma con `review='pendiente'`); `coalesce` a 0. Como `collections` tiene RLS, un usuario ajeno a la oferta verá 0 |
| `leaderboard` | sin `security_invoker` (corre con permisos del dueño; ignora el RLS de `rewards_ledger`) | Por perfil con al menos un movimiento: `profile_id`, `full_name`, `points` (suma de `rewards_ledger.points`), `kg` (suma de entregas aprobadas del perfil como `collector_id`). Excluye perfiles sin puntos |
| `impact_stats` | sin `security_invoker` | Una fila con: `kg_recovered` (suma de `shipments.received_kg` en `recibido`), `offers_completed` (ofertas `completada`), `spots_cleaned` (focos `recogido`), `collectors` (perfiles con `role in ('reciclador','organizacion')`), `cop_paid` (suma de `offers.total_value` de ofertas `completada`) |

## Funciones

Todas `security definer` con `search_path = public`, ejecutables por `authenticated`. Excepciones de 0004 y 0006: `generate_invite_code`, `issue_invite_code`, `org_for_invite`, `normalize_invite_code` y `consume_invite` son internas (sin `execute` para clientes) e `invite_code_is_valid` también la puede llamar `anon`.

### Auxiliares

| Función | Retorna | Descripción |
|---|---|---|
| `my_role()` | `user_role` | Rol del perfil de `auth.uid()` |
| `my_org()` | uuid | `org_id` del perfil de `auth.uid()` |
| `can_manage_org()` | boolean | Desde 0004: verdadero solo si el perfil tiene `org_id` y `role = 'organizacion'`. Antes también lo era para el reciclador individual |

### Trigger `handle_new_user` (`on_auth_user_created`, after insert en `auth.users`)

Crea el perfil y, según el rol, la organización. Lee `raw_user_meta_data`.

**Contrato de `options.data` en `supabase.auth.signUp`:**

```ts
options: {
  data: {
    role?: 'empresa' | 'organizacion' | 'reciclador' | 'avistador', // default 'avistador'
    subrole?: 'persona' | 'comercio' | 'individual' | 'miembro',
    full_name?: string,      // default ''
    company_name?: string,
    phone?: string,
    invite_code?: string     // RYG-XXXX-XXXX; obligatorio para reciclador 'miembro' (0004)
    // org_id ya no se acepta: si llega, el registro falla
  }
}
```

| `role` | Efecto |
|---|---|
| `organizacion` | Crea `organizations(name)` con `company_name`, o si vacío `full_name`, o `'Organizacion'`; `org_id` = esa organización; `subrole` queda `null` salvo que se envíe (se conserva el valor enviado) |
| `reciclador` | Si `subrole` falta o es `individual`: crea organización `is_individual = true` (nombre = `full_name` o `'Reciclador'`), `subrole = 'individual'`. En otro caso: `subrole = 'miembro'` y `org_id` = organización del `invite_code`. Si el código no existe, o si llega `org_id`, el registro falla (0004) |
| `avistador` | `subrole = coalesce(subrole, 'persona')` |
| `empresa` | `subrole = null`, sin organización |

Un `role` fuera del enum hace fallar el cast y por tanto el registro.

### RPC de negocio

| Función | Resumen |
|---|---|
| `become_collector(p_org uuid default null)` | Solo un `avistador` puede llamarla. Sin `p_org`: crea organización individual y pasa a `reciclador/individual`. Con `p_org`: falla con `'Usa el codigo de invitacion de la organizacion'` (0004) |
| `join_organization(p_code)` → uuid | Avistador o reciclador individual: pasa a `reciclador/miembro` de la organización del código y lo consume (0004, 0006) |
| `create_invite()` → jsonb | Organización: nueva invitación de un solo uso, `{ code, expires_at }`, vigente 15 minutos (0006) |
| `revoke_invite(p_code)` | Organización: anula una invitación propia sin usar; si no, `'Codigo no encontrado, ya usado o ya anulado'` (0006) |
| `invite_code_is_valid(p_code)` → boolean | Público (`anon` incluido): si el código está vigente; no lo consume (0004, 0006) |
| `my_progress()` → jsonb | Reciclador: rutas, entregas, kg, focos, ofertas y lotes propios (0004). Desde 0009 también `value_generated_cop` (kg aprobados × `price_per_kg` de la oferta) y `value_in_received_batches_cop` (lo mismo en lotes `recibido`); es valor generado, no un pago |
| `accept_offer(p_offer)` | Oferta `pendiente` y no vencida → `en_proceso` |
| `assign_route(p_offer, p_collector, p_spot, p_notes)` → uuid | Crea la ruta; desde 0004 el foco debe estar `reportado` |
| `submit_collection(p_route, p_weight, p_material, p_condition, p_origin, p_photo)` → uuid | Crea la entrega y completa la ruta |
| `review_collection(p_collection, p_approve, p_weight?, p_material?, p_condition?)` | Aprueba/rechaza; si aprueba, puede confirmar kg, material y estado (0007) y suma puntos con lo confirmado |
| `ship_batch(p_offer)` → uuid | Crea lote + items. Desde 0005 exige que no queden entregas pendientes, borra las rutas sin entregar y libera sus focos |
| `confirm_receipt(p_shipment, p_received_kg)` | Cierra lote y oferta |

Precondiciones detalladas en `FLOW.md`.

## Storage y Realtime

Solo se configuran si existen los esquemas/publicaciones de Supabase.

- **Bucket `evidence`** (`storage.buckets`, `public = true`): fotos de evidencia (`spots.photo_url`, `collections.photo_url`; las columnas guardan texto libre, no hay FK al objeto).
  - `evidence_read` (select sobre `storage.objects`): sin `to`, aplica a cualquier rol, con `bucket_id = 'evidence'`.
  - `evidence_upload` (insert): `authenticated`, `bucket_id = 'evidence'`.
  - No hay políticas de update ni delete.
- **Realtime** (`supabase_realtime`): `offers`, `collections`, `shipments`, `spots`. No incluye `routes` ni `rewards_ledger`.

## Seed

`supabase/seed.sql` inserta 7 filas en `material_types` (solo PET). Precios: promedios nacionales ACOPLASTICOS / Plas-TIC, mayo 2025 (referencia nacional, no cotización de Cartagena). Los puntos son regla propia del MVP: más puntos para los materiales peor pagados.

| Categoría | Presentación | Precio ref. (COP/kg) | Mín | Máx | Puntos/kg |
|---|---|---:|---:|---:|---:|
| PET | Cristal compactado | 2512 | 1500 | 3200 | 10 |
| PET | Cristal por beneficiar | 2250 | 1000 | 3300 | 10 |
| PET | Cristal suelto | 2132 | 1000 | 3000 | 10 |
| PET | Verde | 843 | 300 | 1800 | 15 |
| PET | Ambar | 708 | 200 | 1800 | 15 |
| PET | Lamina (bandejas) | 620 | 500 | 900 | 18 |
| PET | Aceite o aseo | 507 | 200 | 1100 | 20 |

El seed no es idempotente (sin `on conflict`): correrlo dos veces viola `unique (category, presentation)`. No crea usuarios.

## Inconsistencias y riesgos observados en el esquema

1. **Cambio de estado de `spots` sin protección**: `spots_update_own` permite al reportante poner cualquier `status` (el encabezado dice que las transiciones van por RPC). Resuelto en 0004 con un grant de `update` por columna.
2. **Unión libre a organizaciones**: `handle_new_user` (`org_id` del metadata) y `become_collector(p_org)` aceptan cualquier `org_id` sin invitación ni aprobación; solo un uuid inexistente falla (por FK). Resuelto en 0004 con códigos de invitación.
3. **Rol autoasignado en el registro**: `role` viene del metadata del cliente, así que cualquiera puede registrarse como `empresa` u `organizacion`.
4. **Autoaprobación**: `can_manage_org()` es verdadero para el reciclador individual, que puede aprobar sus propias entregas y ganar puntos. Resuelto en 0004: el individual no gestiona.
5. **Vistas con y sin `security_invoker`**: `leaderboard` e `impact_stats` ignoran el RLS (probablemente intencional; exponen puntos y nombres a todo autenticado), mientras `offer_progress` sí lo aplica y devuelve 0 a quien no ve las entregas.
6. **Privacidad**: `profiles_read` exponía `phone` y `company_name` de todos a cualquier autenticado. Desde 0013 `phone` solo lo lee su dueño (`my_phone()`); `company_name` sigue visible.
7. **Acceso de `anon`**: no hay grants explícitos a `anon`, pero los privilegios por defecto de Supabase le daban `select` sobre `leaderboard` e `impact_stats`, que ignoran el RLS (comprobado en producción el 2026-12-11). Desde 0011 `anon` no lee `leaderboard`; `impact_stats` sigue pública (solo agregados).
8. **Coherencia de material**: `submit_collection` no compara `p_material`/`p_condition` con la oferta.
9. **`collections.route_id` nullable** aunque el único camino de alta siempre lo informa; `offers` no valida `expires_at` futuro al insertar.
10. **Sin `delete`**: ninguna tabla permite borrar; `routes.offer_id` tiene `on delete cascade` pero `collections.route_id` no, así que un borrado de oferta con rutas con entregas fallaría.
11. **`cop_paid`** usa `total_value` (cantidad ofertada), no los kg realmente recibidos.
12. **Storage público**: `evidence_read` sin `to` y bucket público; cualquier autenticado puede subir a cualquier ruta del bucket.
13. **Estados sin cierre automático**: ver huecos en `FLOW.md` (sin vencimiento por `expires_at`, sin lote rechazado, sin cancelación de oferta `en_proceso`).
