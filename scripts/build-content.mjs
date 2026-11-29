// Lê content/producoes/<municipio>/<producao>/ e gera src/data/producoes.json + public/producoes/.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, extname } from "node:path";

const RAIZ = new URL("..", import.meta.url).pathname;
const SRC = join(RAIZ, "content/producoes");
const PUB = join(RAIZ, "public/producoes");
const IMG = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
rmSync(PUB, { recursive: true, force: true });
const saida = {};

function lerTexto(arq) {
  const bruto = readFileSync(arq, "utf8").replace(/^\uFEFF/, "");
  const m = bruto.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta = {}; let corpo = bruto;
  if (m) { corpo = m[2]; for (const l of m[1].split(/\r?\n/)) { const k = l.indexOf(":"); if (k > 0) meta[l.slice(0, k).trim()] = l.slice(k + 1).trim(); } }
  return { meta, corpo: corpo.trim() };
}

if (existsSync(SRC)) {
  for (const mun of readdirSync(SRC)) {
    const dMun = join(SRC, mun);
    if (!statSync(dMun).isDirectory()) continue;
    for (const slug of readdirSync(dMun)) {
      const dProd = join(dMun, slug);
      if (!statSync(dProd).isDirectory()) continue;
      const arquivos = readdirSync(dProd);
      const t = arquivos.find((a) => /^texto\.(md|txt)$/i.test(a));
      const { meta, corpo } = t ? lerTexto(join(dProd, t)) : { meta: {}, corpo: "" };
      const base = `producoes/${mun}/${slug}`;
      mkdirSync(join(PUB, mun, slug), { recursive: true });
      const item = { slug, titulo: meta.titulo || slug.replace(/-/g, " "), autor: meta.autor || "", data: meta.data || "", texto: corpo, imagens: [], arquivos: [] };
      for (const a of arquivos.sort()) {
        if (a === t || a.startsWith(".")) continue;
        cpSync(join(dProd, a), join(PUB, mun, slug, a));
        const url = `${base}/${encodeURIComponent(a)}`;
        if (IMG.has(extname(a).toLowerCase())) item.imagens.push({ nome: a, url });
        else item.arquivos.push({ nome: a, url });
      }
      (saida[mun] ??= []).push(item);
    }
    saida[mun]?.sort((a, b) => (b.data || "").localeCompare(a.data || ""));
  }
}
writeFileSync(join(RAIZ, "src/data/producoes.json"), JSON.stringify(saida));
console.log("Produções:", Object.values(saida).flat().length);
