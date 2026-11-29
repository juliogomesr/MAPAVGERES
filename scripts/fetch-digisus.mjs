// Baixa o CSV público do DigiSUS e salva só os municípios da V GERES em src/data/digisus.json.
// Se o DigiSUS estiver fora do ar, mantém o arquivo anterior (o site nunca quebra).
import { readFileSync, writeFileSync } from "node:fs";

const URL_CSV = "https://digisusgmp.saude.gov.br/v1.5/transparencia/extracao/download?co_esfera=1&fase=9&uf=PE&instrumento=0&formato=1";
const CICLO = "2026-2029";
const OUT = new URL("../src/data/digisus.json", import.meta.url);
const codigos = new Set(
  [...readFileSync(new URL("../src/data/municipios.ts", import.meta.url), "utf8").matchAll(/codigoIBGE:\s*(\d+)/g)].map((m) => m[1].slice(0, 6)),
);

function linha(l) {
  const c = []; let v = "", q = false;
  for (let i = 0; i < l.length; i++) {
    const ch = l[i];
    if (ch === '"') { if (q && l[i + 1] === '"') { v += '"'; i++; } else q = !q; }
    else if (ch === ";" && !q) { c.push(v); v = ""; }
    else v += ch;
  }
  c.push(v); return c;
}

try {
  const r = await fetch(URL_CSV, { headers: { Accept: "text/csv" }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const linhas = (await r.text()).replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
  const h = linha(linhas[0]);
  const col = (n) => { const i = h.indexOf(n); if (i < 0) throw new Error("Coluna ausente: " + n); return i; };
  const ix = { ins: col("TIPO_INSTRUMENTO"), ibge: col("IBGE"), mun: col("MUNICIPIO"), ex: col("EXERCICIO"), fase: col("FASE"), sit: col("SITUACAO"), data: col("DATA") };
  const rows = []; let fonte = "";
  for (const l of linhas.slice(1)) {
    const c = linha(l);
    if (c[ix.fase] !== CICLO || !codigos.has(String(c[ix.ibge]).slice(0, 6))) continue;
    rows.push({ ibgeCode: String(c[ix.ibge]).slice(0, 6), municipalityName: c[ix.mun], exercise: c[ix.ex], instrument: c[ix.ins], status: c[ix.sit] });
    const d = c[ix.data]?.match(/\d{4}-\d{2}-\d{2}/)?.[0];
    if (d && d > fonte) fonte = d;
  }
  if (!rows.length) throw new Error("CSV sem dados do ciclo " + CICLO);
  writeFileSync(OUT, JSON.stringify({ rows, sourceUpdatedAt: fonte, fetchedAt: new Date().toISOString() }));
  console.log(`DigiSUS: ${rows.length} registros (fonte de ${fonte}).`);
} catch (e) {
  console.warn("DigiSUS indisponível, mantendo dados anteriores:", e.message);
}
