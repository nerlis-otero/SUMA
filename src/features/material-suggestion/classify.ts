// Solo se importa desde el cliente: carga onnxruntime-web y el modelo bajo demanda.
//
// Clasificacion "zero-shot" con CLIP: el modelo de imagen convierte la foto en
// un vector y se compara con vectores de descripciones de texto ("a photo of a
// green plastic soda bottle", ...) calculados de antemano con
// scripts/clip-embeddings.mjs y guardados en public/models/clip-residuos/.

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

const MODEL_REVISION = "6b7c523703ae26e39be4b03774966f8571c7f523";
export const MODEL_URL = `https://huggingface.co/Xenova/clip-vit-base-patch32/resolve/${MODEL_REVISION}/onnx/vision_model_q4f16.onnx`;
const EMBEDDINGS_URL = "/models/clip-residuos/text-embeddings.json";
const ORT_VERSION = "1.31.1";
const WASM_URL = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/ort-wasm-simd-threaded.wasm`;
const CACHE_NAME = "reciclo-modelos-ia-v1";
const SIZE = 224;
const MEAN = [0.48145466, 0.4578275, 0.40821073];
const STD = [0.26862954, 0.26130258, 0.27577711];
const LOGIT_SCALE = 100;

type Ort = typeof import("onnxruntime-web/wasm");
type Session = Awaited<ReturnType<Ort["InferenceSession"]["create"]>>;
type Embeddings = { labels: WasteLabel[]; embeddings: number[][] };

let loading: Promise<{ ort: Ort; session: Session; text: Embeddings }> | null = null;

/** Descarga el modelo una sola vez y lo guarda en Cache Storage. */
async function fetchModel(): Promise<Uint8Array> {
  let cache: Cache | undefined;
  try {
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

/** Recorta la foto al cuadrado central, la lleva a 224x224 y la normaliza (NCHW). */
async function toPixelValues(file: File): Promise<Float32Array> {
  const bitmap = await createImageBitmap(file);
  try {
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas no disponible");
    context.imageSmoothingQuality = "high";
    context.drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      SIZE,
      SIZE,
    );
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
  const image = outputs[session.outputNames[0]].data as Float32Array;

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
