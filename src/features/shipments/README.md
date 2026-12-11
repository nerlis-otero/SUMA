# shipments

**Responsabilidad:** envio del lote cuando los kg aprobados completan la oferta, codigo QR del lote, confirmacion de recepcion por la empresa y pagina de trazabilidad `lote/[code]`.

**Tablas:** `shipments`, `shipment_items`, `collections`, `offers`.

**RPC:** `ship_batch` (organizacion; genera el codigo `LOTE-XXXXXXXX`), `confirm_receipt` (empresa; marca el lote `recibido` y la oferta `completada`).
