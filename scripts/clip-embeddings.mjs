// Regenera public/models/clip-residuos/text-embeddings.json a partir de los
// "prompts" de ese mismo archivo. Solo hace falta si cambian las clases o sus
// descripciones; la app no lo ejecuta.
//
// @huggingface/transformers NO es dependencia del proyecto. Instalalo aparte:
//   mkdir ../clip-deps && cd ../clip-deps && npm init -y && npm i @huggingface/transformers@3.7.6
//   node scripts/clip-embeddings.mjs ../clip-deps
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const depsDir = process.argv[2];
if (!depsDir) {
  console.error("Uso: node scripts/clip-embeddings.mjs <carpeta con @huggingface/transformers>");
  process.exit(2);
}

const file = path.join(process.cwd(), "public/models/clip-residuos/text-embeddings.json");
const current = JSON.parse(fs.readFileSync(file, "utf8"));
const require = createRequire(path.join(path.resolve(depsDir), "package.json"));
const mod = await import(pathToFileURL(require.resolve("@huggingface/transformers")).href);
const { AutoTokenizer, CLIPTextModelWithProjection, SiglipTextModel } = mod.AutoTokenizer ? mod : mod.default;

// SigLIP (modelo actual) o CLIP, segun el id guardado en el JSON.
const isSiglip = current.model.toLowerCase().includes("siglip");
const tokenizer = await AutoTokenizer.from_pretrained(current.model);
// "q8" para SigLIP: el texto fp32 pesa 1.1 GB. Es lo que se uso en el benchmark.
const model = isSiglip
  ? await SiglipTextModel.from_pretrained(current.model, { dtype: "q8" })
  : await CLIPTextModelWithProjection.from_pretrained(current.model, { dtype: "fp32" });

const unit = (v) => {
  const n = Math.sqrt(v.reduce((a, x) => a + x * x, 0));
  return v.map((x) => x / n);
};

const labels = Object.keys(current.prompts);
const embeddings = [];
for (const label of labels) {
  const prompts = current.prompts[label];
  const inputs = isSiglip
    ? tokenizer(prompts, { padding: "max_length", max_length: 64, truncation: true })
    : tokenizer(prompts, { padding: true, truncation: true });
  const output = await model(inputs);
  const text_embeds = output.text_embeds ?? output.pooler_output;
  const [count, dim] = text_embeds.dims;
  const mean = new Array(dim).fill(0);
  for (let i = 0; i < count; i++) {
    const row = unit(Array.from(text_embeds.data.slice(i * dim, (i + 1) * dim)));
    row.forEach((x, j) => (mean[j] += x / count));
  }
  embeddings.push(unit(mean).map((x) => Math.round(x * 1e4) / 1e4));
}

fs.writeFileSync(file, JSON.stringify({ ...current, dim: embeddings[0].length, labels, embeddings }));
console.log(`OK: ${labels.length} clases en ${path.relative(process.cwd(), file)}`);
