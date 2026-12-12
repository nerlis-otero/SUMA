// Solo se importa desde el cliente: carga onnxruntime-web y el modelo bajo demanda.
//
// Clasificacion "zero-shot" con SigLIP 2: el modelo de imagen convierte la foto
// en un vector y se compara con vectores de descripciones de texto ("a photo of
// a green plastic soda bottle", ...) calculados de antemano con
// scripts/clip-embeddings.mjs y guardados en public/models/clip-residuos/.
// Se eligio frente a CLIP B/32 con un benchmark de 490 fotos
// (docs/investigacion-ia/README.md).

export type WasteLabel =
  | "pet_clear"
  | "pet_green"
  | "pet_amber"
  | "pet_tray"
  | "pet_oil"
  | "hdpe"
  | "ldpe"
  | "pp"
  | "ps"
  | "pvc"
  | "can"
  | "glass"
  | "paper"
  | "organic"
  | "other";

export type WasteScore = { label: WasteLabel; probability: number };

const MODEL_REVISION = "dedd1e35000301332db9d8d769b3c0f9d5af72ad";
export const MODEL_URL = `https://huggingface.co/onnx-community/siglip2-base-patch16-224-ONNX/resolve/${MODEL_REVISION}/onnx/vision_model_q4f16.onnx`;
const EMBEDDINGS_URL = "/models/clip-residuos/text-embeddings.json";
const ORT_VERSION = "1.31.1";
const WASM_URL = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/ort-wasm-simd-threaded.wasm`;
const CACHE_NAME = "reciclo-modelos-ia-v2";
const OLD_CACHES = ["reciclo-modelos-ia-v1"];
const SIZE = 224;
const MEAN = [0.5, 0.5, 0.5];
const STD = [0.5, 0.5, 0.5];
const LOGIT_SCALE = 100;

type Ort = typeof import("onnxruntime-web/wasm");
type Session = Awaited<ReturnType<Ort["InferenceSession"]["create"]>>;
type Embeddings = { labels: WasteLabel[]; embeddings: number[][] };

let loading: Promise<{ ort: Ort; session: Session; text: Embeddings }> | null = null;

/** Descarga el modelo una sola vez y lo guarda en Cache Storage. */
async function fetchModel(): Promise<Uint8Array> {
  let cache: Cache | undefined;
  try {
    // El modelo anterior (CLIP, 53 MB) ya no se usa: se libera el espacio.
    await Promise.all(OLD_CACHES.map((name) => caches.delete(name)));
    cache = await caches.open(CACHE_NAME);
    const hit = await cache.match(MODEL_URL);
    if (hit) return new Uint8Array(await hit.arrayBuffer());
  } catch {
    cache = undefined;
  }
  const response = await fetch(MODEL_URL);
  if (!response.ok) throw new Error(`Modelo no disponible (${response.status})`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  try {
    await cache?.put(MODEL_URL, new Response(bytes.slice()));
  } catch {
    // Sin espacio o modo privado: se usa sin guardar.
  }
  return bytes;
}

async function fetchEmbeddings(): Promise<Embeddings> {
  const response = await fetch(EMBEDDINGS_URL);
  if (!response.ok) throw new Error(`Etiquetas no disponibles (${response.status})`);
  return (await response.json()) as Embeddings;
}

function loadModel() {
  loading ??= (async () => {
    const [ort, bytes, text] = await Promise.all([
      import("onnxruntime-web/wasm"),
      fetchModel(),
      fetchEmbeddings(),
    ]);
    ort.env.wasm.wasmPaths = { wasm: WASM_URL };
    ort.env.wasm.numThreads = 1;
    const session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
    return { ort, session, text };
  })().catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
}

export function preloadWasteModel(): void {
  void loadModel().catch(() => undefined);
}

/** Lleva la foto completa a 224x224 (como el procesador de SigLIP) y la normaliza (NCHW). */
async function toPixelValues(file: File): Promise<Float32Array> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas no disponible");
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, bitmap.width, bitmap.height, 0, 0, SIZE, SIZE);
    const rgba = context.getImageData(0, 0, SIZE, SIZE).data;
    const plane = SIZE * SIZE;
    const pixels = new Float32Array(3 * plane);
    for (let p = 0; p < plane; p++) {
      for (let c = 0; c < 3; c++) {
        pixels[c * plane + p] = (rgba[p * 4 + c] / 255 - MEAN[c]) / STD[c];
      }
    }
    return pixels;
  } finally {
    bitmap.close();
  }
}

/** Devuelve las clases ordenadas de mayor a menor probabilidad. */
export async function classifyWaste(file: File): Promise<WasteScore[]> {
  const [{ ort, session, text }, pixels] = await Promise.all([loadModel(), toPixelValues(file)]);

  const outputs = await session.run({
    [session.inputNames[0]]: new ort.Tensor("float32", pixels, [1, 3, SIZE, SIZE]),
  });
  // SigLIP entrega el vector de la imagen en "pooler_output".
  const outputName = session.outputNames.includes("pooler_output")
    ? "pooler_output"
    : session.outputNames[session.outputNames.length - 1];
  const image = outputs[outputName].data as Float32Array;

  let norm = 0;
  for (const value of image) norm += value * value;
  norm = Math.sqrt(norm);

  const logits = text.embeddings.map((embedding) => {
    let dot = 0;
    for (let i = 0; i < embedding.length; i++) dot += embedding[i] * image[i];
    return (LOGIT_SCALE * dot) / norm;
  });
  const max = Math.max(...logits);
  const exps = logits.map((logit) => Math.exp(logit - max));
  const sum = exps.reduce((total, value) => total + value, 0);

  return text.labels
    .map((label, i) => ({ label, probability: exps[i] / sum }))
    .sort((a, b) => b.probability - a.probability);
}
