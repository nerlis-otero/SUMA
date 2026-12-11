# spots

**Responsabilidad:** reportes de focos de residuos con foto y ubicacion hechos por avistadores (persona o comercio) y recicladores, y el cambio de avistador a reciclador.

**Tablas:** `spots`, `material_types`. Fotos en el bucket de Storage `evidence`.

**RPC:** `become_collector` (avistador pasa a reciclador individual o miembro). El reporte es un `insert` directo permitido por RLS.
