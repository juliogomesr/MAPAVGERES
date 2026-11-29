import { useState } from "react";
import todas from "../data/producoes.json";

type Prod = { slug: string; titulo: string; autor: string; data: string; texto: string; imagens: { nome: string; url: string }[]; arquivos: { nome: string; url: string }[] };
const base = import.meta.env.BASE_URL;
const fmt = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + "T12:00:00").toLocaleDateString("pt-BR") : d);

function Texto({ t }: { t: string }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-gray-700">
      {t.split(/\n{2,}/).map((p, i) =>
        p.startsWith("## ") ? <h5 key={i} className="pt-1 text-sm font-bold text-gray-800">{p.slice(3)}</h5>
        : <p key={i} className="whitespace-pre-line">{p}</p>)}
    </div>
  );
}

export default function ProducoesResidentes({ municipioId, municipioNome }: { municipioId: string; municipioNome: string }) {
  const lista = ((todas as Record<string, Prod[]>)[municipioId] ?? []);
  const [ampliada, setAmpliada] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-blue-800 px-5 py-4 text-white">
        <h3 className="text-lg font-bold">Produções dos residentes · {municipioNome}</h3>
        <p className="mt-1 text-sm text-blue-100">Relatórios, diagnósticos, fotografias e materiais produzidos durante a vivência no território.</p>
      </div>
      {!lista.length && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-sm text-gray-600">
          Ainda não há produções publicadas para {municipioNome}. Para incluir, adicione uma pasta em{" "}
          <code className="rounded bg-white px-1.5 py-0.5 text-xs text-blue-800">content/producoes/{municipioId}/</code> no repositório do site, com um arquivo <code className="rounded bg-white px-1.5 py-0.5 text-xs text-blue-800">texto.md</code>, as fotos e os documentos.
        </div>
      )}
      {lista.map((p) => (
        <article key={p.slug} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
          <header>
            <h4 className="text-base font-bold text-gray-800">{p.titulo}</h4>
            {(p.autor || p.data) && <p className="mt-0.5 text-xs text-gray-500">{[p.autor, fmt(p.data)].filter(Boolean).join(" · ")}</p>}
          </header>
          {p.texto && <Texto t={p.texto} />}
          {p.imagens.length > 0 && (
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
              {p.imagens.map((im) => (
                <button key={im.url} type="button" onClick={() => setAmpliada(im.url)} className="aspect-[4/3] overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                  <img src={base + im.url} alt={im.nome} loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {p.arquivos.length > 0 && (
            <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
              {p.arquivos.map((a) => (
                <li key={a.url}>
                  <a href={base + a.url} target="_blank" rel="noreferrer" download className="flex items-center justify-between px-3 py-2 text-sm text-blue-700 hover:bg-blue-50">
                    <span className="truncate">{a.nome}</span>
                    <span className="ml-3 flex-shrink-0 text-xs text-gray-500">{a.nome.split(".").pop()?.toUpperCase()} · baixar</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
      {ampliada && (
        <div role="dialog" aria-label="Imagem ampliada" onClick={() => setAmpliada(null)} className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/80 p-4">
          <img src={base + ampliada} alt="" className="max-h-full max-w-full rounded-lg" />
        </div>
      )}
    </div>
  );
}
