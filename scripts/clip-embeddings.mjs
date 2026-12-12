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
const { AutoTokenizer, CLIPTextModelWithProjection } = mod.AutoTokenizer ? mod : mod.default;

const tokenizer = await AutoTokenizer.from_pretrained(current.model);
const model = await CLIPTextModelWithProjection.from_pretrained(current.model, { dtype: "fp32" });

const unit = (v) => {
  const n = Math.sqrt(v.reduce((a, x) => a + x * x, 0));
  return v.map((x) => x / n);
};

const labels = Object.keys(current.prompts);
const embeddings = [];
for (const label of labels) {
  const prompts = current.prompts[label];
  const { text_embeds } = await model(tokenizer(prompts, { padding: true, truncation: true }));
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
