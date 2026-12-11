# offers

**Responsabilidad:** ofertas tipo "bounty" que publica la empresa (material, estado, kg, precio por kg, plazo, condiciones de entrega), su listado, cancelacion mientras estan pendientes y su avance.

**Tablas y vistas:** `offers`, `material_types`, vista `offer_progress`.

**RPC:** `accept_offer` (la organizacion toma la oferta). La creacion y la cancelacion son `insert`/`update` directos permitidos por RLS solo a la empresa duena y solo en estado `pendiente`.
