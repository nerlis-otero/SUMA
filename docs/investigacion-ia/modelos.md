# Modelos de IA en navegador para sugerir tipo de residuo y tipo de plástico

Investigación para la función opcional "la IA sugiere, el usuario confirma". Fecha de verificación: 2026-12-11.
Criterios: costo cero, inferencia en navegador, idealmente menos de 50 MB, licencia que permita un proyecto público.
Todo dato marcado **no verificado** no se confirmó en la fuente. No se han medido precisiones propias.

## 1. Candidatos de modelos

| # | ID / URL | Tarea | Clases exactas | ¿Diferencia resinas? | Formato | Tamaño | Licencia | Precisión reportada |
|---|---|---|---|---|---|---|---|---|
| 1 | `sengtha/iany-waste-v1` · https://huggingface.co/sengtha/iany-waste-v1 | Clasificación de imagen (MobileNetV2, transfer learning) | `can`, `glass`, `organic`, `other`, `paper`, `plastic_bottle`, `plastic_other` | No. Solo `plastic_bottle` vs `plastic_other` | ONNX en raíz (`model.onnx`), entrada `[1,224,224,3]` float32, normalización x/127.5 − 1 | **8.96 MB** | CC-BY-4.0 (pide citar TrashNet y iAny) | No visible en la tarjeta |
| 2 | `Xenova/clip-vit-base-patch32` · https://huggingface.co/Xenova/clip-vit-base-patch32 | Zero-shot image classification (CLIP) | Libres, definidas por texto | Solo si el prompt lo describe; no verificado | ONNX en `onnx/` para transformers.js | **154 MB** cuantizado (`vision_model_quantized` 89.1 + `text_model_quantized` 64.5). fp16: 304 MB total, sin verificar | MIT (metadata de la página) | No reportada en la página (**no verificado**) |
| 3 | `Xenova/siglip-base-patch16-224` · https://huggingface.co/Xenova/siglip-base-patch16-224 | Zero-shot (SigLIP) | Libres, por texto | Igual que CLIP | ONNX en `onnx/` | 211 MB cuantizado (`model_quantized`); vision cuantizado 99.5 MB | **No visible** en la página; upstream `google/siglip-base-patch16-224` no verificado | No reportada |
| 4 | `tribber93/my-trash-classification` · https://huggingface.co/tribber93/my-trash-classification | Clasificación (ViT fine-tune sobre TrashNet) | `cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash` | No | Solo Safetensors/PyTorch. Sin ONNX | 85.8M parámetros F32 ≈ 343 MB sin cuantizar (cálculo propio) | **No visible** | 94.26% validación, epoch 3 (autoreportado) |
| 5 | `tonghahaha/trashnet-resnet18` · https://huggingface.co/tonghahaha/trashnet-resnet18 | Clasificación (ResNet18 sobre TrashNet) | `cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash` | No | Solo PyTorch (`.pth`). Sin ONNX | No visible. Estimación ≈ 47 MB F32 (11.7M parámetros, cálculo propio) | MIT | No visible en la tarjeta |
| 6 | `Kisu-2003/Plastic-classification` · https://huggingface.co/Kisu-2003/Plastic-classification | Clasificación de resina | `HDPE`, `PE`, `PET`, `PP`, `PVC` (inferidas de ejemplos; lista de etiquetas **no verificada**) | **Sí** (la única señal de resinas hallada) | Solo Safetensors/PyTorch | 85.8M parámetros F32 ≈ 343 MB (cálculo propio) | **No visible** | 70.3% autoreportado |

Descartados: 4, 5 y 6 porque no tienen ONNX ni licencia clara, o pesan demasiado para el navegador. Sin convertir a ONNX no sirven para la app.

**Dataset relevante (no es modelo):** PlasticWaste-DB, https://data.mendeley.com/datasets/tvfx5dspf3/1. Licencia CC BY 4.0. 2,229 imágenes en 6 clases: `PET` 500, `HDPE` 322, `PVC` 168, `LDPE` 440, `PP` 327, `PS` 472. Las carpetas son "Code 1 (PET)" a "Code 6 (PS)". No publica modelo entrenado. La página del sitio tiene un pie que dice "all rights reserved, including ... AI training"; no sabemos si aplica al dataset (ambigüedad a revisar). Hay un paper asociado (arXiv 2011.07747, CC BY 4.0 para el paper) cuyo dataset WaDaBa no pudimos verificar.

## 2. Opción zero-shot: CLIP en transformers.js

- **ID exacto:** `Xenova/clip-vit-base-patch32`, pipeline `zero-shot-image-classification`, paquete `@huggingface/transformers`.
- **Tamaño:** 154 MB cuantizado (el más pequeño verificado para el par completo). Supera el objetivo de 50 MB. El `vision_model_q4f16` (53.3 MB) queda cerca, pero no lo verificamos como combinación con el texto.
- **Razonable para resinas:** baja. CLIP distingue bien objeto y forma (botella, bolsa, lata, vaso), pero no ve el código de resina, que casi nunca se ve en la foto. Cualquier distinción PET/HDPE será poco fiable. Sirve como sugerencia de baja confianza, no como clasificación.
- **Etiquetas de texto propuestas:** "a PET plastic bottle", "an HDPE milk jug", "a plastic bag", "a PP yogurt cup", "a PS foam tray", "an aluminum can", "a glass bottle", "a cardboard box or paper", "food waste".
- **Ejemplo verificado en la página del modelo:** `pipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32')` y `classifier(url, ['tiger','horse','dog'])`.

## 3. Opción Teachable Machine (Google) exportada a TF.js

- Es gratis y no requiere cuenta de pago. El flujo que describe una guía comunitaria: elegir "TensorFlow.js" en exportar, subir el modelo y copiar la URL, que contiene `model.json` y `metadata.json`. **Oficial no verificado:** la página de Teachable Machine se renderiza con JavaScript y no pudimos leerla.
- **Tiempo de entrenamiento:** **no verificado**. Con unos cientos de fotos por clase, el entrenamiento en el navegador suele tomar minutos. Es estimación, no medición. La ventaja real es que se puede entrenar con PlasticWaste-DB para tener resinas.
- **Dependencias:** usa `@teachablemachine/image` y `@tensorflow/tfjs`. Ambas requieren aprobación humana (no están en la lista del stack). El paquete npm dio 403 al consultarlo, así que **licencia y versión no verificadas**.
- **Licencia de los modelos exportados:** no verificada.

## 4. Recomendación

**Principal: `sengtha/iany-waste-v1` para el tipo de residuo.**
- Pesa 8.96 MB, licencia CC-BY-4.0 (permite uso público con atribución), ONNX, y ya está en el formato del navegador.
- Limitación: no da el tipo de resina. Solo separa `plastic_bottle` de `plastic_other`.
- Precisión: **no reportada ni probada**. Hay que correr 20 a 30 fotos propias antes de confiar en él.
- Integración: el modelo no está en `onnx/`, así que `transformers.js` no lo carga como pipeline sin configuración extra. La vía directa es `onnxruntime-web`, que necesita aprobación humana.
- Recomendación de licencia: copiar `model.onnx` y `labels.txt` a `public/models/` del repo, con la atribución en la UI o en docs. Así la app no depende de Hugging Face en runtime.

**Plan B: CLIP zero-shot (`Xenova/clip-vit-base-patch32`, MIT).**
- Úsalo si iany falla con nuestras fotos. Da también una pista de resina, con baja confianza.
- Costo: 154 MB de descarga, por encima del objetivo.

**Resina (tipo de plástico):** no hay modelo verificado que cumpla las restricciones. Recomendación para el MVP: que el usuario elija la resina a mano cuando el residuo sea `plastic_*`. Como extensión opcional, entrenar un Teachable Machine con PlasticWaste-DB (sujeto a revisar la licencia del dataset).

**Snippet conceptual (TypeScript, requiere aprobar `onnxruntime-web`):**

```ts
import * as ort from "onnxruntime-web"; // dependencia nueva: pedir aprobación

const LABELS = ["can","glass","organic","other","paper","plastic_bottle","plastic_other"];
// Orden de LABELS según la tarjeta del modelo; confirmar contra labels.txt antes de usar.

const session = await ort.InferenceSession.create("/models/iany-waste-v1/model.onnx", {
  executionProviders: ["wasm"],
});

// Preprocesado: recorte centrado cuadrado, resize a 224x224, NHWC float32, x/127.5 - 1.
function toInput(img: HTMLImageElement): Float32Array { /* canvas 224x224 -> Float32Array(224*224*3) */ }

export async function suggestWasteType(img: HTMLImageElement) {
  const data = toInput(img);
  const tensor = new ort.Tensor("float32", data, [1, 224, 224, 3]);
  const out = await session.run({ [session.inputNames[0]]: tensor });
  const probs = out[session.outputNames[0]].data as Float32Array; // la tarjeta indica softmax
  let best = 0;
  for (let i = 1; i < probs.length; i++) if (probs[i] > probs[best]) best = i;
  return { label: LABELS[best], confidence: probs[best] }; // mostrar como sugerencia
}
```

## 5. Tabla de mapeo etiqueta -> tipo de material

Las categorías del seed actual son solo `PET` (`supabase/seed.sql`). Las demás (Metal, Vidrio, Papel, Plástico) **no existen en `material_types`**. Agregarlas requiere una migración nueva que se anuncia antes (`AGENTS.md`).

| Etiqueta iany | Sugerencia de categoría (`material_types.category`) | Notas |
|---|---|---|
| `plastic_bottle` | `PET` | Sugerido. Puede ser HDPE u otro. El usuario corrige. |
| `plastic_other` | Plástico (sin resina) | Pedir la resina manualmente: PET, HDPE, PVC, LDPE, PP, PS u otros. |
| `can` | Metal (no existe aún) | Nueva categoría a definir. |
| `glass` | Vidrio (no existe aún) | Nueva categoría a definir. |
| `paper` | Papel/cartón (no existe aún) | Nueva categoría a definir. |
| `organic` | Sin material reciclable | No mapear a `material_types`; avisar al usuario. |
| `other` | Revisar manual | No mapear automáticamente. |

**Mapeo de Plan B (CLIP):**

| Prompt CLIP | Categoría |
|---|---|
| "a PET plastic bottle" | `PET` |
| "an HDPE milk jug" | HDPE (no existe aún) |
| "a plastic bag" | LDPE (no existe aún), baja confianza |
| "a PP yogurt cup" | PP (no existe aún) |
| "a PS foam tray" | PS (no existe aún) |
| "an aluminum can" | Metal (no existe aún) |
| "a glass bottle" | Vidrio (no existe aún) |
| "a cardboard box or paper" | Papel/cartón (no existe aún) |
| "food waste" | Sin material reciclable |

## 6. Pendientes antes de implementar

1. Aprobar `onnxruntime-web` (o `@huggingface/transformers` para Plan B). No están en la lista del stack.
2. Probar iany con 20 a 30 fotos reales de botellas, bolsas, latas y vasos. Sin esta prueba no hay precisión.
3. Confirmar el contenido de `labels.txt` de iany (no lo leímos) y el nombre del tensor de salida.
4. Decidir la migración de categorías de `material_types`, que hoy solo tiene PET.
5. Revisar la licencia del dataset PlasticWaste-DB antes de usarlo para entrenar.
