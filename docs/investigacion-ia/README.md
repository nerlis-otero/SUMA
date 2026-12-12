# Sugerencia de material con IA

Decisión del 2026-12-11. Los informes `datasets.md`, `modelos.md` e `integracion.md` son la investigación previa; recomendaban `sengtha/iany-waste-v1`, pero la prueba con fotos lo descartó (abajo).

## Qué hace

En la entrega del reciclador y en el reporte de foco, después de elegir la foto aparece el botón **Sugerir material con IA**. La foto se analiza en el teléfono, sin servidor ni APIs de pago:

- Si parece PET, preselecciona la presentación del catálogo: transparente → `Cristal suelto`, verde → `Verde`, ámbar → `Ambar`, bandeja → `Lamina (bandejas)`, envase de aceite o aseo → `Aceite o aseo`.
- Si parece otro plástico, preselecciona su resina (migración 0015): PEAD/HDPE (2) → `Soplado blanco`, PVC (3) → `Tuberia`, PEBD/LDPE (4) → `Plastico color (flexible)`, PP (5) → `Monomaterial`, PS (6) → `Envases y empaques`. Si la base aún no tiene 0015, solo lo nombra.
- Si parece lata, vidrio, papel, orgánico u otro, avisa que no parece plástico.
- Con 40 % de probabilidad o menos responde "No estoy seguro" y da las dos opciones más probables.

El usuario siempre puede cambiar el material. La sugerencia no guarda nada nuevo en la base; solo necesita el catálogo por resina de la migración 0015.

## Cómo funciona

- Modelo: CLIP ViT-B/32 (`Xenova/clip-vit-base-patch32`, licencia MIT). Solo se usa el codificador de imagen cuantizado `vision_model_q4f16.onnx` (53 MB). Se descarga de Hugging Face fijado a un commit y queda en Cache Storage del navegador.
- Clasificación sin entrenamiento (zero-shot): se compara el vector de la foto con vectores de descripciones en inglés ("a photo of a green plastic soda bottle", ...). Los vectores de texto están precalculados en `public/models/clip-residuos/text-embeddings.json` (58 KB). Para cambiar clases o descripciones, edita `prompts` en ese archivo y corre `scripts/clip-embeddings.mjs` (instrucciones en el script).
- Runtime: `onnxruntime-web` 1.31.1 (MIT), importado bajo demanda solo en el cliente. El `.wasm` se carga de jsDelivr con la versión fijada; un solo hilo.
- Código: `src/features/material-suggestion/` (`classify.ts`, `mapping.ts`, `components/material-suggestion.tsx`).

## Pruebas (2026-12-11)

Fotos de Wikimedia Commons, en el navegador (Orca, `pnpm dev`) y en Node con el mismo runtime:

| Foto | iany-waste-v1 (descartado) | CLIP (elegido) |
|---|---|---|
| Botella de agua transparente | vidrio 64 % | PET transparente 72 % ✔ |
| Botellas con tapa verde | otro plástico 95 % | PET verde 44 % ✔ |
| Latas | lata 68 % (en Node: vidrio 73 %) | lata 84 % ✔ |
| Bolsa plástica | papel 81 % | LDPE 97 % ✔ |
| Jarra de leche | (no probada) | HDPE 100 % ✔ |
| Botellas de vidrio de cerveza | (no probada) | PET ámbar 34 % ✘ (cae en "No estoy seguro") |
| Vaso de icopor erosionado | (no probada) | PP 42 % ✘ |

Primera vez: unos 10 s (descarga y arranque); después, menos de 1 s por foto en un portátil. **No está medido en un celular real**: pruébalo antes de la demo.

## Límites (decirlos en el pitch)

- Una foto RGB no identifica la resina con certeza; la industria usa espectroscopía NIR. Por eso la IA solo sugiere y el reciclador confirma.
- CLIP confunde vidrio con PET y no lee el número del triángulo de reciclaje.
- 53 MB es mucho con datos móviles: abre una vez la sugerencia con wifi antes de presentar para dejar el modelo en caché.

## Siguiente paso

Guardar la sugerencia y la corrección del usuario para armar un dataset local de Cartagena y ajustar un modelo propio más pequeño. Exige una migración nueva.
