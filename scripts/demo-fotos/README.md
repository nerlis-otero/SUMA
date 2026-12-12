# Fotos de la demo

Opcional: la demo se presenta sin fotos precargadas (decisión del equipo, ver `docs/DEMO.md`). Si se agregan, `pnpm demo` sube las fotos de esta carpeta al bucket `evidence` y las enlaza a los focos y entregas de demo, para que la trazabilidad de los lotes (`/lote/<codigo>`) muestre evidencia.

Usa fotos reales: plástico recogido en playas, canales o zonas turísticas de Cartagena, tomadas por el equipo o con permiso de quien las tomó. Si no son propias, revisa la licencia y anota el autor abajo.

| Archivo | Se usa en |
|---|---|
| `bocagrande.jpg` | Foco "Botellas en Playa de Bocagrande" |
| `boquilla.jpg` | Foco "Botellas en Playa La Boquilla" y su entrega (lote recibido) |
| `castillogrande.jpg` | Foco "Envases en Playa de Castillogrande" y su entrega (lote enviado) |
| `cienaga.jpg` | Foco "Plásticos en la bocana de la Ciénaga de la Virgen" |
| `angola.jpg` | Foco "Botellas junto al Canal Juan Angola" y su entrega (lote recibido) |
| `getsemani.jpg` | Foco "Envases en la Plaza de la Trinidad, Getsemaní" |
| `marbella.jpg` | Foco "Botellas en Playa de Marbella" y su entrega (oferta en proceso) |
| `manga.jpg` | Foco "Envases en el sector portuario de Manga" y su entrega (lote enviado) |

- La entrega usa `<clave>-entrega.jpg` si existe (por ejemplo, el material ya pesado en el acopio); si no, la foto del foco.
- Formatos: `.jpg`, `.jpeg`, `.png` o `.webp`, de 4 MB como máximo (el mismo límite de la app). Reduce las fotos a unos 1600 px de ancho.
- Otra carpeta: `DEMO_FOTOS=<ruta> pnpm demo`.

## Datos de demo que ya existen

El script es idempotente: no duplica focos, ofertas ni entregas.

- **Focos sin foto:** los completa solo (el autor puede editar `photo_url`).
- **Entregas sin foto:** la app no deja editar una entrega, así que el script sube las fotos y al final imprime sentencias `update public.collections set photo_url = ...`. Pégalas en el SQL Editor de Supabase; solo tocan `photo_url` de esas entregas.

## Autoría

| Archivo | Autor y licencia |
|---|---|
| | |
