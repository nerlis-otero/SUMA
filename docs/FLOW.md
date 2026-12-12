# Flujo y máquinas de estados — SUMA

Fuente de verdad: `supabase/migrations/0001_schema.sql` con los cambios de `0004_invitaciones_y_roles.sql`, `0005_cierre_con_lote.sql`, `0006_invitaciones_un_uso.sql` y `0007_pesaje_organizacion.sql`. Este documento describe lo que el SQL **hace hoy**, no lo que debería hacer.

Convenciones:

- **RPC** = función `security definer` invocada con `supabase.rpc(...)`. Las tablas `routes`, `collections`, `shipments`, `shipment_items` y `rewards_ledger` **no tienen políticas ni grants de `insert`/`update`**: solo se modifican por RPC.
- **`update` por RLS** = el cliente hace `update` directo; solo existe para `offers`, `spots` y `profiles`.
- `can_manage_org()` es verdadero solo para el rol `organizacion` con `org_id` (desde 0004; antes también para el reciclador individual).
- `my_org()` es el `org_id` del perfil que llama.

## Pertenencia a una organización (0004 y 0006)

- La organización genera una invitación por reciclador con `create_invite()` → `{ code, expires_at }`. El código `RYG-XXXX-XXXX` sirve para **un solo** registro o `join_organization` y **caduca a los 15 minutos** (0006). Al usarse queda marcado (`used_at`, `used_by`) de forma atómica: dos personas no pueden usar el mismo código. `revoke_invite(p_code)` anula uno sin usar.
- La organización lee su historial en `organization_invites` (vigentes, usados, vencidos y anulados). Sus miembros no lo ven. Ya no hay código fijo: `my_invite_code()` y `regenerate_invite_code()` de 0004 se quitaron en 0006.
- Un reciclador miembro se registra con `invite_code` en `options.data`. Si llega `org_id` o un código que no está vigente, el alta falla con `'Codigo de invitacion no valido o vencido'`. La app valida antes con `invite_code_is_valid(p_code)`, que se puede llamar sin sesión.
- Un avistador o un reciclador individual se une con `join_organization(p_code)` y pasa a reciclador `miembro`. Un miembro recibe `'Ya perteneces a una organizacion'`.
- `become_collector()` sin argumento sigue creando al reciclador individual; con `p_org` lanza `'Usa el codigo de invitacion de la organizacion'`.
- El reciclador individual reporta focos y ve el mapa, pero no acepta ofertas, no asigna rutas, no revisa entregas ni envía lotes.

## Flujo central (secuencia)

```mermaid
sequenceDiagram
    autonumber
    actor E as Empresa
    actor O as Organización
    actor R as Reciclador
    participant DB as Supabase (RPC + RLS)

    E->>DB: insert offers (status='pendiente')
    Note over DB: oferta visible a todo usuario autenticado
    O->>DB: rpc accept_offer(p_offer)
    DB-->>O: offers.status='en_proceso', accepted_by_org=my_org()
    O->>DB: rpc assign_route(p_offer, p_collector, p_spot?, p_notes?)
    DB-->>O: routes.status='asignada' (spot 'reportado' -> 'asignado')
    R->>DB: rpc submit_collection(p_route, p_weight, p_material, p_condition, ...)
    DB-->>R: collections.review='pendiente'; routes -> 'completada'; spot -> 'recogido'
    O->>DB: rpc review_collection(p_collection, true)
    DB-->>O: review='aprobada' + rewards_ledger (peso x points_per_kg)
    Note over O,DB: se repite hasta sum(kg aprobados) >= quantity_kg
    O->>DB: rpc ship_batch(p_offer)
    DB-->>O: shipments(code 'LOTE-XXXXXXXX', status='enviado') + shipment_items
    E->>DB: rpc confirm_receipt(p_shipment, p_received_kg?)
    DB-->>E: shipments.status='recibido'; offers.status='completada'
```

Rama de rechazo: `review_collection(..., false)` deja la entrega en `rechazada`, sin puntos; los kg rechazados no cuentan para el lote.

---

## 1. Oferta — `offer_status`

Valores: `pendiente`, `en_proceso`, `completada`, `cancelada`. Default `pendiente`.

```mermaid
stateDiagram-v2
    [*] --> pendiente: insert (empresa)
    pendiente --> en_proceso: accept_offer
    pendiente --> cancelada: update (empresa)
    en_proceso --> completada: confirm_receipt
    completada --> [*]
    cancelada --> [*]
```

| Desde | Hacia | Disparador | Quién | Precondiciones exactas (SQL) |
|---|---|---|---|---|
| — | `pendiente` | `insert` en `offers` (política `offers_insert`) | `empresa` | `company_id = auth.uid()`, `my_role() = 'empresa'`, `status = 'pendiente'`; `quantity_kg > 0`, `price_per_kg > 0` |
| `pendiente` | `en_proceso` | RPC `accept_offer(p_offer)` | Organización | `can_manage_org()`; la oferta está en `status = 'pendiente'` **y** `(expires_at is null or expires_at > now())`. Fija `accepted_by_org = my_org()`. Si no actualiza ninguna fila: `'La oferta no esta disponible'` |
| `pendiente` | `cancelada` | `update` directo (política `offers_update_company`) | `empresa` dueña | `using`: `company_id = auth.uid() and status = 'pendiente'`; `with check`: `company_id = auth.uid() and status in ('pendiente','cancelada') and accepted_by_org is null` |
| `en_proceso` | `completada` | RPC `confirm_receipt(p_shipment, p_received_kg)` (efecto lateral) | `empresa` dueña | Ver lote (sección 4). Se hace `update offers set status='completada'` sin comprobar el estado previo |

Notas:

- Mientras está `pendiente`, la empresa puede editar cantidad, precio, condiciones, material y `expires_at` por el mismo `update`, sin cambiar `company_id` ni fijar `accepted_by_org`; `total_value` es columna generada (`quantity_kg * price_per_kg`).
- `en_proceso`, `completada` y `cancelada` no admiten `update` de la empresa (la política `using` exige `pendiente`).

### Huecos (oferta)

- No existe transición automática por `expires_at`: una oferta vencida sigue en `pendiente` y visible; solo `accept_offer` la rechaza. No hay estado `vencida`.
- Una oferta `en_proceso` no se puede cancelar ni liberar (ni la empresa ni la organización); no hay transición `en_proceso → pendiente/cancelada`.
- `expires_at` solo se evalúa al aceptar; no limita rutas, entregas ni el envío del lote.
- `ship_batch` no cambia el estado de la oferta: queda `en_proceso` hasta `confirm_receipt`. Desde 0005, con lote enviado la base ya no admite rutas, entregas ni revisiones en esa oferta.

---

## 2. Ruta — `route_status`

Valores: `asignada`, `completada`. Default `asignada`.

```mermaid
stateDiagram-v2
    [*] --> asignada: assign_route
    asignada --> completada: submit_collection
    completada --> [*]
```

| Desde | Hacia | Disparador | Quién | Precondiciones exactas (SQL) |
|---|---|---|---|---|
| — | `asignada` | RPC `assign_route(p_offer, p_collector, p_spot, p_notes)` | Organización | `can_manage_org()`; existe oferta con `id = p_offer and accepted_by_org = my_org() and status = 'en_proceso'`; existe perfil `id = p_collector and org_id = my_org() and role = 'reciclador'`. Si `p_spot` no es nulo, el foco debe estar `reportado` (si no: `'El foco ya fue asignado o recogido'`) y pasa a `asignado` |
| `asignada` | `completada` | RPC `submit_collection(...)` (efecto lateral) | Reciclador asignado | Ruta con `id = p_route and collector_id = auth.uid() and status = 'asignada'`; la oferta de la ruta sigue `en_proceso`. Si hay `spot_id`, el foco pasa a `recogido` |

### Huecos (ruta)

- Una ruta admite **una sola** entrega en llamadas secuenciales: al enviarla queda `completada`. No hay `for update` ni `UNIQUE(route_id)`, así que dos envíos concurrentes de la misma ruta podrían crear dos entregas. Para más entregas hay que asignar otra ruta.
- No hay cancelación, reasignación ni vencimiento de rutas.
- Si la entrega se **rechaza**, la ruta permanece `completada` (no vuelve a `asignada`).
- Un usuario con rol `organizacion` no puede ser `p_collector` (se exige `role = 'reciclador'`); el reciclador individual ya no gestiona: trabaja en ofertas como miembro de una organización.
- Desde 0004 un foco ya `asignado` o `recogido` no se puede asignar a otra ruta.

---

## 3. Entrega — `review_status` (`collections.review`)

Valores: `pendiente`, `aprobada`, `rechazada`. Default `pendiente`.

```mermaid
stateDiagram-v2
    [*] --> pendiente: submit_collection
    pendiente --> aprobada: review_collection(true)
    pendiente --> rechazada: review_collection(false)
    aprobada --> [*]
    rechazada --> [*]
```

| Desde | Hacia | Disparador | Quién | Precondiciones exactas (SQL) |
|---|---|---|---|---|
| — | `pendiente` | RPC `submit_collection(p_route, p_weight, p_material, p_condition, p_origin, p_photo)` | Reciclador (`collector_id = auth.uid()`) | Ruta propia en `asignada`; oferta de la ruta en `en_proceso`; `weight_kg > 0` (CHECK). Hereda `offer_id`, `org_id`, `collector_id`, `spot_id` de la ruta |
| `pendiente` | `aprobada` | RPC `review_collection(p_collection, true, p_weight?, p_material?, p_condition?)` | Organización | `can_manage_org()`; entrega con `org_id = my_org() and review = 'pendiente'` (bloqueada `for update`). Desde 0007, `p_weight`, `p_material` y `p_condition` opcionales reemplazan `weight_kg`, `material_type_id` y `material_condition` con lo que pesó y clasificó la organización (lo declarado queda en `declared_*`); `p_weight > 0` y el material debe existir. Guarda `reviewed_by` y `reviewed_at`. Inserta en `rewards_ledger` `(weight_kg * points_per_kg)::int` puntos con los valores confirmados, `reason = 'Entrega aprobada'` (0 si el material no existe) |
| `pendiente` | `rechazada` | RPC `review_collection(p_collection, false)` | Organización | Mismas que arriba; sin puntos. Con `p_weight`, `p_material` o `p_condition` falla: `'El peso y el material solo se confirman al aprobar'` |

### Huecos (entrega)

- `aprobada` y `rechazada` son terminales: no se puede revertir ni corregir, y los puntos otorgados no tienen reverso.
- `rechazada` no guarda motivo (no hay columna de comentario).
- `submit_collection` no valida que `p_material` / `p_condition` coincidan con los de la oferta, ni limita el peso. Desde 0007 es una declaración: la organización confirma kg, material y estado al aprobar, y eso es lo que cuenta para puntos, avance de la oferta y lote.
- Desde 0004 el reciclador individual no revisa entregas: `can_manage_org()` es falso para él.
- El foco se marca `recogido` al enviar la entrega, aunque luego sea rechazada.
- Desde 0005, `ship_batch` falla si quedan entregas `pendiente` en la oferta (`'Revisa las % entregas pendientes antes de enviar el lote'`); antes quedaban fuera del lote sin vincular.
- Desde 0005, con lote enviado no se puede revisar ninguna entrega de la oferta (trigger `collections_block_after_shipment`).
- Concurrencia: antes de 0005, una aprobación concurrente con `ship_batch` podía hacer que `total_kg` no coincidiera con la suma de `shipment_items`. Desde 0005 el trigger de revisión toma la oferta `for share` y `ship_batch` la toma `for update`, así que se ordenan.

---

## 4. Lote — `shipment_status`

Valores: `enviado`, `recibido`. Default `enviado`. Una oferta tiene como máximo un lote (`shipments.offer_id` único).

```mermaid
stateDiagram-v2
    [*] --> enviado: ship_batch
    enviado --> recibido: confirm_receipt
    recibido --> [*]
```

| Desde | Hacia | Disparador | Quién | Precondiciones exactas (SQL) |
|---|---|---|---|---|
| — | `enviado` | RPC `ship_batch(p_offer)` | Organización | `can_manage_org()`; oferta con `id = p_offer and accepted_by_org = my_org() and status = 'en_proceso'` (bloqueada `for update`); no existe un lote para esa oferta; `sum(weight_kg)` de entregas `aprobada` de la oferta **>= `quantity_kg`** (si no: `'Faltan % kg aprobados...'`); desde 0005, ninguna entrega de la oferta en `pendiente` (si no: `'Revisa las % entregas pendientes antes de enviar el lote'`). Genera `code = 'LOTE-' + 8 hex en mayúscula`, `total_kg` = suma aprobada, y un `shipment_items` por cada entrega aprobada. Desde 0005 borra las rutas `asignada` de la oferta y devuelve sus focos a `reportado` |
| `enviado` | `recibido` | RPC `confirm_receipt(p_shipment, p_received_kg)` | `empresa` dueña de la oferta | Lote con `sh.id = p_shipment and o.company_id = auth.uid() and sh.status = 'enviado'`. Fija `received_kg = coalesce(p_received_kg, total_kg)`, `received_at = now()` y la oferta pasa a `completada` |

### Huecos (lote)

- No hay estado para lote **rechazado, parcial o en disputa**: `confirm_receipt` solo marca `recibido`; si `received_kg` difiere de `total_kg` la diferencia no dispara nada (y no se valida `p_received_kg > 0`).
- No existe cancelación ni re-envío: con `offer_id` único, un lote enviado por error bloquea la oferta.
- `total_kg` puede superar `quantity_kg` (se envían todas las aprobadas, sin tope).
- Tras `ship_batch` la oferta sigue `en_proceso` hasta `confirm_receipt`. Desde 0005 los triggers `routes_block_after_shipment` y `collections_block_after_shipment` rechazan rutas, entregas y revisiones nuevas con `'Esta oferta ya tiene un lote enviado'`.
- `impact_stats.cop_paid` suma `total_value` de la oferta, no `received_kg * price_per_kg`.
- No hay registro de pago; el "pago" es solo el estado `completada`.

---

## 5. Foco — `spot_status`

Valores: `reportado`, `asignado`, `recogido`. Default `reportado`.

```mermaid
stateDiagram-v2
    [*] --> reportado: insert (avistador / reciclador)
    reportado --> asignado: assign_route(p_spot)
    asignado --> recogido: submit_collection
    reportado --> recogido: submit_collection
    recogido --> [*]
```

| Desde | Hacia | Disparador | Quién | Precondiciones exactas (SQL) |
|---|---|---|---|---|
| — | `reportado` | `insert` en `spots` (política `spots_insert`) | `avistador` o `reciclador` | `reporter_id = auth.uid()`, `my_role() in ('avistador','reciclador')`; `lat`/`lng` obligatorios. El default es `reportado`, pero la política no restringe `status`: se puede insertar en cualquier estado |
| `reportado` | `asignado` | RPC `assign_route` con `p_spot` | Organización | `update spots set status='asignado' where id = p_spot and status = 'reportado'`; si el foco ya estaba `asignado` o `recogido`, la RPC falla y no crea la ruta |
| `reportado` / `asignado` | `recogido` | RPC `submit_collection` (efecto lateral) | Reciclador asignado | La ruta tiene `spot_id`; se hace `update spots set status='recogido' where id = r.spot_id` sin filtrar el estado previo |
| cualquiera | cualquiera | `update` directo (política `spots_update_own`) | Quien reportó | `reporter_id = auth.uid()` antes y después. **No restringe columnas ni valores de `status`** |

### Huecos (foco)

- Desde 0004 el reportante solo edita título, descripción, ubicación, foto, material y kg; `status` cambia solo por RPC.
- No hay verificación/moderación del reporte ni vencimiento de focos.
- Un foco no está ligado a una oferta hasta que se le asigna una ruta; `collections.spot_id` se copia de la ruta.
- Solo `avistador` y `reciclador` pueden reportar; `empresa` y `organizacion` no (los reciclador individuales sí, por su rol).
- El foco pasa a `recogido` con cualquier entrega, aunque se rechace.

---

## Resumen de huecos transversales

1. Nada se vence solo: sin jobs/triggers temporales; `expires_at` es solo un filtro en `accept_offer`.
2. Estados terminales sin reverso (`cancelada`, `rechazada`, `recibido`, `completada`).
3. Autoaprobación del reciclador individual: resuelta en 0004 (el individual no gestiona).
4. Sin notificaciones en el esquema. La publicacion de Realtime sobre `offers`, `collections`, `shipments` y `spots` existe, pero la UI no se suscribe: cada accion refresca sus paginas con `revalidatePath`.
