# API de dominio

Las consultas se importan de `@/features/<dominio>/queries` y exportan sus tipos. Los errores de Supabase se propagan. Las acciones de `actions.ts` reciben `(prev: ActionResult, formData: FormData)` y devuelven `Promise<ActionResult>`. Para `useActionState`, importar `initialActionResult` y el tipo `ActionResult` de `@/lib/action-result`. Mostrar `error` al fallar y `message` al completar.

En los formularios, `?` indica campo opcional. `photo` admite un archivo de imagen de hasta 4 MB (limite de Vercel: 4,5 MB por peticion). El gestor es la organización o el reciclador individual. La RPC comprueba el permiso en la base de datos.

## Ofertas (`offers`)

`Offer` incluye la fila de `offers`, `material` (category, presentation), `company` (full_name, company_name) y `shipment` (id, code, status o null). `OfferWithProgress` añade `approved_kg` y `pending_kg`. La lista disponible excluye ofertas vencidas. `expires_at` acepta `YYYY-MM-DD` e incluye todo ese día en Colombia.

- `listMaterialTypes(): Promise<MaterialType[]>`
- `listCompanyOffers(): Promise<OfferWithProgress[]>`
- `listAvailableOffers(): Promise<Offer[]>`
- `listOrgOffers(): Promise<OfferWithProgress[]>`
- `getOffer(id: string): Promise<OfferWithProgress | null>`

| Acción | Campos de FormData | Rol | Páginas revalidadas |
|---|---|---|---|
| `createOfferAction` | `material_type_id`, `material_condition`, `quantity_kg`, `price_per_kg`, `delivery_conditions?`, `expires_at?` | Empresa | `/empresa/ofertas`, `/organizacion/ofertas` |
| `cancelOfferAction` | `offer_id` | Empresa | `/empresa/ofertas`, `/organizacion/ofertas` |
| `acceptOfferAction` | `offer_id` | Gestor | `/empresa/ofertas`, `/organizacion/ofertas`, `/organizacion/rutas` |

## Rutas (`routes`)

`Route` incluye la fila de `routes`, `collector`, `offer` con `material`, `shipment` (lote o null) y `spot` completo o null. `Collector` contiene `id`, `full_name` y `subrole`. El helper puro `canManageOrg` comprueba `org_id` y el rol organización (desde 0004 el reciclador individual no gestiona).

- `listOrgRoutes(): Promise<Route[]>`
- `listMyRoutes(): Promise<Route[]>`
- `listOrgCollectors(): Promise<Collector[]>`
- `listDeliverableRoutes(): Promise<Route[]>`
- `canManageOrg(profile: Profile): boolean`

| Acción | Campos de FormData | Rol | Páginas revalidadas |
|---|---|---|---|
| `assignRouteAction` | `offer_id`, `collector_id`, `spot_id?`, `notes?` | Gestor | `/organizacion/rutas`, `/reciclador/rutas`, `/reciclador/entrega`, `/empresa/mapa`, `/reciclador/mapa`, `/avistador/mapa`, `/avistador/mis-reportes` |
| `createInviteAction` | ninguno | Organización | `/organizacion/recicladores` |
| `revokeInviteAction` | `code` | Organización | `/organizacion/recicladores` |

## Entregas (`collections`)

`Collection` incluye la fila de `collections`, `collector` (id, full_name), `material` y `offer`. `Review` admite `pendiente`, `aprobada` o `rechazada`.

- `listOrgCollections(review?: Review): Promise<Collection[]>`
- `listMyCollections(): Promise<Collection[]>`

| Acción | Campos de FormData | Rol | Páginas revalidadas |
|---|---|---|---|
| `submitCollectionAction` | `route_id`, `weight_kg`, `material_type_id`, `material_condition`, `origin?`, `photo?` | Reciclador | `/organizacion/rutas`, `/reciclador/rutas`, `/reciclador/entrega`, `/empresa/mapa`, `/reciclador/mapa`, `/avistador/mapa`, `/avistador/mis-reportes`, `/empresa/ofertas`, `/organizacion/ofertas`, `/organizacion/entregas`, `/impacto` |
| `reviewCollectionAction` | `collection_id`, `approve ("true" o "false")` | Gestor | `/empresa/ofertas`, `/organizacion/ofertas`, `/organizacion/entregas`, `/organizacion/lotes`, `/organizacion/recicladores`, `/reciclador/entrega`, `/reciclador/puntos`, `/impacto` |

## Lotes (`shipments`)

`Shipment` incluye la fila de `shipments`, `organization.name` y `offer` con `material`. `listShippableOffers` exige oferta en proceso, sin lote y con kg aprobados suficientes. Puede devolver ofertas con `pending_kg > 0`: `ship_batch` las rechaza hasta revisar esas entregas (0005), y la UI muestra el aviso en vez del botón. `getBatchTrace` admite visitas sin sesión, devuelve `null` para un código desconocido y valida el JSON de `0002`. El mensaje de `shipBatchAction` contiene el código del lote.

- `listShippableOffers(): Promise<OfferWithProgress[]>`
- `listOrgShipments(): Promise<Shipment[]>`
- `listCompanyShipments(): Promise<Shipment[]>`
- `getBatchTrace(code: string): Promise<BatchTrace | null>`

| Acción | Campos de FormData | Rol | Páginas revalidadas |
|---|---|---|---|
| `shipBatchAction` | `offer_id` | Gestor | `/empresa/lotes`, `/organizacion/lotes`, `/empresa/ofertas`, `/organizacion/ofertas`, `/organizacion/rutas`, `/organizacion/entregas`, `/lote/[code]` |
| `confirmReceiptAction` | `shipment_id`, `received_kg?` | Empresa | `/empresa/lotes`, `/organizacion/lotes`, `/empresa/ofertas`, `/organizacion/ofertas`, `/empresa/pago`, `/impacto`, `/lote/[code]` |

## Focos (`spots`)

`MapSpot` contiene `id`, `title`, `lat`, `lng`, `status` y `material` o null. `Spot` añade todas las columnas de `spots`. `becomeCollectorAction` redirige a `/reciclador/rutas` al completar el cambio.

- `listSpots(): Promise<MapSpot[]>`
- `listMySpots(): Promise<Spot[]>`

| Acción | Campos de FormData | Rol | Páginas revalidadas |
|---|---|---|---|
| `reportSpotAction` | `title`, `description?`, `lat`, `lng`, `material_type_id?`, `est_kg?`, `photo?` | Avistador o reciclador | `/empresa/mapa`, `/reciclador/mapa`, `/avistador/mapa`, `/avistador/mis-reportes`, `/organizacion/rutas` |
| `becomeCollectorAction` | `kind` (`individual` o `miembro`), `invite_code` (solo si `miembro`) | Avistador | Layout raíz `/` |
| `joinOrganizationAction` | `invite_code` | Reciclador individual | Layout raíz `/` (redirige a `/reciclador/rutas`) |

## Puntos e impacto (`rewards`)

`MyPoints` contiene `total` y `movements` (filas de `rewards_ledger`, más recientes primero). `LeaderboardEntry` e `ImpactStats` son las filas de las vistas `leaderboard` e `impact_stats`.

- `getMyPoints(): Promise<MyPoints>`
- `getLeaderboard(): Promise<LeaderboardEntry[]>`
- `getImpactStats(): Promise<ImpactStats>`

## Perfil (`auth`)

Importar la acción desde `@/features/auth/profile-actions`. Omitir `phone` o `company_name` conserva el valor existente y enviar una cadena vacía lo borra.

| Acción | Campos de FormData | Rol | Páginas revalidadas |
|---|---|---|---|
| `updateProfileAction` | `full_name`, `company_name?`, `phone?` | Usuario autenticado | Layout raíz `/` |
