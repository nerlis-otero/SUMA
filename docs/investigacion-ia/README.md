# Sugerencia de material con IA

Decisión del 2026-12-11, revisada el 2026-12-12 con un benchmark de 490 fotos (abajo): se cambió CLIP ViT-B/32 por SigLIP 2. Los informes `datasets.md`, `modelos.md` e `integracion.md` son la investigación previa; recomendaban `sengtha/iany-waste-v1`, pero la prueba con fotos lo descartó.

## Qué hace

En la entrega del reciclador y en el reporte de foco, después de elegir la foto aparece el botón **Sugerir material con IA**. La foto se analiza en el teléfono, sin servidor ni APIs de pago:

- Si parece PET, preselecciona la presentación del catálogo: transparente → `Cristal suelto`, verde → `Verde`, ámbar → `Ambar`, bandeja → `Lamina (bandejas)`, envase de aceite o aseo → `Aceite o aseo`.
- Si parece otro plástico, preselecciona su resina (migración 0015): PEAD/HDPE (2) → `Soplado blanco`, PVC (3) → `Tuberia`, PEBD/LDPE (4) → `Plastico color (flexible)`, PP (5) → `Monomaterial`, PS (6) → `Envases y empaques`. Si la base aún no tiene 0015, solo lo nombra.
- Si parece lata, vidrio, papel, orgánico u otro, avisa que no parece plástico.
- Con 50 % de probabilidad o menos responde "No estoy seguro" y da las dos opciones más probables.

El usuario siempre puede cambiar el material. La sugerencia no guarda nada nuevo en la base; solo necesita el catálogo por resina de la migración 0015.

## Cómo funciona

- Modelo: SigLIP 2 base (`onnx-community/siglip2-base-patch16-224-ONNX`, Apache 2.0, derivado de `google/siglip2-base-patch16-224`). Solo se usa el codificador de imagen cuantizado `vision_model_q4f16.onnx` (55 MB). Se descarga de Hugging Face fijado a un commit y queda en Cache Storage del navegador (`reciclo-modelos-ia-v2`; la caché `v1` del modelo anterior se borra).
- Preprocesado: la foto completa se lleva a 224x224 (sin recorte, como el procesador de SigLIP) y se normaliza con media y desviación 0.5.
- Clasificación sin entrenamiento (zero-shot): se compara el vector de la foto (`pooler_output`) con vectores de 4 a 7 descripciones en inglés por clase ("a photo of a crushed green plastic bottle", ...). Los vectores están precalculados en `public/models/clip-residuos/text-embeddings.json`. Para cambiar clases o descripciones, edita `prompts` en ese archivo y corre `scripts/clip-embeddings.mjs` (instrucciones en el script; sirve para SigLIP y CLIP).
- Runtime: `onnxruntime-web` 1.31.1 (MIT), importado bajo demanda solo en el cliente. El `.wasm` se carga de jsDelivr con la versión fijada; un solo hilo.
- Código: `src/features/material-suggestion/` (`classify.ts`, `mapping.ts`, `components/material-suggestion.tsx`).

## Benchmark (2026-12-12)

490 fotos etiquetadas de tres datasets abiertos: TrashNet (MIT, objetos sueltos sobre fondo blanco, 5 materiales), `viola77data/recycling-dataset` (Apache 2.0, fotos web de reciclables) y `aytvill/plastic-recycling-codes` (MIT, primeros planos del triángulo de resina, 7 clases). Muestras de 140 a 175 fotos por prueba: cada cifra puede variar unos ±7 puntos.

| Modelo (imagen) | Peso | Licencia | TrashNet | Fotos web | Símbolo de resina | Inferencia WASM 1 hilo (portátil) |
|---|---|---|---|---|---|---|
| CLIP B/32 q4f16 (anterior) | 53 MB | MIT | 45-49 % | 71 % | 27 % | ~1.1 s |
| **SigLIP 2 B/16 q4f16 (actual)** | 55 MB | Apache 2.0 | 51-55 % | 78-81 % | 66 % | ~3 s |
| MobileCLIP S1 fp16 | 43 MB | solo investigación | 54-57 % | 75 % | 79 % | ~1.1 s |

Otros hallazgos:

- CLIP B/32 confundía vidrio con PET el 90 % de las veces; SigLIP 2, el 63 %. Sigue siendo el error principal.
- **La mayor ganancia posible son prototipos de imagen**: con 10 fotos por clase tomadas en las mismas condiciones, mezcladas con los vectores de texto, el acierto sube a 89 % (CLIP) y 92 % (SigLIP 2). Con fotos de otro dataset casi no mejora, así que deben ser fotos locales. No se hizo por falta de tiempo para tomarlas.
- Descripciones más ricas: +3 a 4 puntos (incluidas). Promediar recorte, imagen completa y espejo: 0 a 2 puntos por el triple de cómputo (descartado).
- MobileCLIP se descartó: la licencia de los pesos de Apple es "for the sole purpose of scientific research", y sus ONNX `uint8` en `Xenova/mobileclip_*` están rotos (coseno 0.10 contra fp32).
- Prueba de punta a punta con el mismo runtime y JSON de la app: 67 % de acierto de material en 109 fotos.

**No está medido en un celular real**: en un teléfono puede tardar varios segundos por foto. Pruébalo antes de la demo.

## Límites (decirlos en el pitch)

- Una foto RGB no identifica la resina con certeza; la industria usa espectroscopía NIR. Por eso la IA solo sugiere y el reciclador confirma.
- El modelo aún confunde botellas de vidrio con PET.
- 55 MB es mucho con datos móviles: abre una vez la sugerencia con wifi antes de presentar para dejar el modelo en caché.

## Siguientes pasos

1. Prototipos de imagen con 10 a 15 fotos locales por clase (unos KB en el mismo JSON).
2. "Foto del símbolo ♻": una segunda foto del triángulo de resina; SigLIP 2 lo lee el 66 % de las veces en 7 clases.
3. Web Worker y WebGPU (`onnxruntime-web/webgpu`) para bajar el tiempo en teléfonos.
4. Guardar la sugerencia y la corrección del usuario para armar un dataset de Cartagena. Exige una migración nueva.
