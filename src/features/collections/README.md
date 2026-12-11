# collections

**Responsabilidad:** formulario de entrega del reciclador (peso, tipo, estado, origen, foto) y revision de la organizacion (aprobar o rechazar).

**Tablas:** `collections`, `routes`, `material_types`. Fotos en el bucket de Storage `evidence`.

**RPC:** `submit_collection` (reciclador; cierra la ruta y marca el foco como `recogido`), `review_collection` (organizacion; al aprobar suma puntos en `rewards_ledger`).
