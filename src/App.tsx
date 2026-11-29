import { useState, useRef, useEffect } from "react";
import { logo } from "./assets";
import MapaInterativo from "./components/MapaInterativo";
import PainelMunicipio from "./components/PainelMunicipio";
import VisaoGeral from "./components/VisaoGeral";
import AbaMunicipio from "./components/AbaMunicipio";
import { municipiosVGeres, getMunicipioById, type Municipio } from "./data/municipios";

type AbaAtiva = "visao-geral" | string;

// Paletas (mesmas do MapaInterativo.tsx — mantidas em sync)
const PALETA_VERDE    = ["#e8f7f0", "#c2ead6", "#8fd4b0", "#5bba8a", "#2d9c5e", "#1a6b3c"];
const PALETA_VERMELHA = ["#fff5f0", "#feddd5", "#f8a891", "#ef5f3c", "#cc2600", "#880f00"];

interface IndConfig { value: string; label: string; higherBetter: boolean }

const GRUPOS_INDICADORES: Array<{ grupo: string; itens: IndConfig[] }> = [
  {
    grupo: "Sem coloração",
    itens: [{ value: "none", label: "Sem coloração", higherBetter: true }],
  },
  {
    grupo: "Socioeconômico",
    itens: [
      { value: "idh",                label: "IDH",                       higherBetter: true  },
      { value: "pibPerCapita",       label: "PIB per capita",            higherBetter: true  },
      { value: "saneamentoAdequado", label: "Saneamento Adequado",       higherBetter: true  },
      { value: "receitaSaude",       label: "Receita em Saúde (%)",      higherBetter: true  },
      { value: "despesaHabitante",   label: "Despesa por Habitante",     higherBetter: true  },
      { value: "extremaPobreza",     label: "Extrema Pobreza",           higherBetter: false },
      { value: "analfabetismo",      label: "Analfabetismo",             higherBetter: false },
    ],
  },
  {
    grupo: "População",
    itens: [
      { value: "populacaoTotal", label: "População Total", higherBetter: true },
    ],
  },
  {
    grupo: "Mortalidade",
    itens: [
      { value: "obitosTotal",               label: "Óbitos Totais",                higherBetter: false },
      { value: "mortalidadeInfantilFetal",  label: "Mortalidade Infantil/Fetal",   higherBetter: false },
      { value: "mortalidadeCronicas",       label: "Mortalidade por Crônicas",     higherBetter: false },
      { value: "mortalidadeCausasExternas", label: "Causas Externas",              higherBetter: false },
      { value: "mortesTransito",            label: "Mortes no Trânsito",           higherBetter: false },
    ],
  },
  {
    grupo: "Doenças Crônicas",
    itens: [
      { value: "taxaPrevalenciaHipertensao", label: "Prevalência Hipertensão",  higherBetter: false },
      { value: "taxaPrevalenciaDiabetes",    label: "Prevalência Diabetes",     higherBetter: false },
    ],
  },
  {
    grupo: "Doenças Negligenciadas",
    itens: [
      { value: "dengue",          label: "Dengue",          higherBetter: false },
      { value: "esquistossomose", label: "Esquistossomose", higherBetter: false },
      { value: "hanseniase",      label: "Hanseníase",      higherBetter: false },
      { value: "tuberculose",     label: "Tuberculose",     higherBetter: false },
    ],
  },
  {
    grupo: "Violências",
    itens: [
      { value: "violenciaDomestica", label: "Violência Doméstica", higherBetter: false },
    ],
  },
];

// Flat map para busca rápida
const INDICADOR_MAP: Record<string, IndConfig> = {};
GRUPOS_INDICADORES.forEach(g => g.itens.forEach(i => { INDICADOR_MAP[i.value] = i; }));

export default function App() {
  const [municipioSelecionado, setMunicipioSelecionado] = useState<Municipio | null>(null);
  const [abaAtiva, setAbaAtiva]       = useState<AbaAtiva>("visao-geral");
  const [indicadorCor, setIndicadorCor] = useState("none");
  const [painelAberto, setPainelAberto] = useState(false);
  const [menuAberto, setMenuAberto]   = useState(false);
  const abasRef = useRef<HTMLDivElement>(null);

  const handleSelectMunicipio = (municipio: Municipio | null) => {
    setMunicipioSelecionado(municipio);
    if (municipio) setPainelAberto(true);
  };

  const handleVerDetalhes = () => {
    if (municipioSelecionado) {
      setAbaAtiva(municipioSelecionado.id);
      setPainelAberto(false);
      scrollToTabs();
    }
  };

  const handleSelecionarMunicipioParaAba = (id: string) => {
    const m = getMunicipioById(id);
    if (m) { setMunicipioSelecionado(m); setAbaAtiva(id); scrollToTabs(); }
  };

  const scrollToTabs = () => {
    setTimeout(() => abasRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setPainelAberto(false); setMenuAberto(false); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const municipioAtual      = abaAtiva !== "visao-geral" ? getMunicipioById(abaAtiva) : null;
  const municipiosOrdenados = [...municipiosVGeres].sort((a, b) => a.nome.localeCompare(b.nome));

  const indAtual  = INDICADOR_MAP[indicadorCor];
  const paleta    = indAtual?.higherBetter ? PALETA_VERDE : PALETA_VERMELHA;
  const legendaDir = indAtual?.higherBetter ? "menor → maior" : "melhor → pior";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-blue-800 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-white/20 rounded-lg p-2 flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-base md:text-lg font-bold leading-tight truncate">Mapa Interativo — 5ª Região de Saúde</h1>
              <p className="text-blue-300 text-xs hidden sm:block">5ª Região de Saúde de Pernambuco • Sede: Garanhuns</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <select
              value={indicadorCor}
              onChange={(e) => setIndicadorCor(e.target.value)}
              className="bg-blue-700 text-white text-xs border border-blue-500 rounded-lg px-2 py-1.5 hidden md:block cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              {GRUPOS_INDICADORES.map((g) =>
                g.grupo === "Sem coloração" ? (
                  <option key="none" value="none">Sem coloração</option>
                ) : (
                  <optgroup key={g.grupo} label={`── ${g.grupo}`}>
                    {g.itens.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
                  </optgroup>
                )
              )}
            </select>
            <button
              onClick={() => { setAbaAtiva("visao-geral"); setPainelAberto(false); }}
              className="bg-white/20 hover:bg-white/30 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
            >
              Visão Geral
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-4 md:py-6 space-y-4">
        <section className="relative">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide flex items-center gap-2">
              <span className="w-1.5 h-4 bg-blue-700 rounded-full inline-block" />
              Mapa Regional
            </h2>
            <div className="flex items-center gap-2">
              <select
                value={indicadorCor}
                onChange={(e) => setIndicadorCor(e.target.value)}
                className="md:hidden bg-white text-gray-700 text-xs border border-gray-200 rounded-lg px-2 py-1.5 cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {GRUPOS_INDICADORES.map((g) =>
                  g.grupo === "Sem coloração" ? (
                    <option key="none" value="none">Sem coloração</option>
                  ) : (
                    <optgroup key={g.grupo} label={`── ${g.grupo}`}>
                      {g.itens.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
                    </optgroup>
                  )
                )}
              </select>
              {municipioSelecionado && (
                <button
                  onClick={() => setPainelAberto(!painelAberto)}
                  className="bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1"
                >
                  {painelAberto ? "‹" : "›"} {municipioSelecionado.nome}
                </button>
              )}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden shadow-lg border border-gray-200" style={{ height: "480px" }}>
            <MapaInterativo
              municipioSelecionado={municipioSelecionado}
              onSelectMunicipio={handleSelectMunicipio}
              indicadorCor={indicadorCor}
            />

            {painelAberto && municipioSelecionado && (
              <div className="absolute top-0 right-0 h-full w-72 bg-white shadow-2xl z-[1000] flex flex-col border-l border-gray-200 overflow-hidden">
                <PainelMunicipio
                  municipio={municipioSelecionado}
                  onFechar={() => setPainelAberto(false)}
                  onVerDetalhes={handleVerDetalhes}
                />
              </div>
            )}

            {indicadorCor !== "none" && indAtual && (
              <div className="absolute bottom-4 left-4 bg-white/92 backdrop-blur-sm rounded-lg px-3 py-2 shadow z-[999] text-xs">
                <p className="font-semibold text-gray-700 mb-1.5">{indAtual.label}</p>
                <div className="flex gap-1 items-center">
                  {paleta.map((c, i) => (
                    <div key={c} className="w-5 h-3 rounded" style={{ backgroundColor: c }}
                      title={i === 0 ? legendaDir.split(" → ")[0] : i === paleta.length - 1 ? legendaDir.split(" → ")[1] : ""}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-0.5 text-gray-400">
                  <span>{legendaDir.split(" → ")[0]}</span>
                  <span>{legendaDir.split(" → ")[1]}</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-500">
            <span>Clique para selecionar município</span>
            <span>•</span>
            <span>Role para zoom</span>
            <span>•</span>
            <span className="text-blue-600 font-medium">{municipiosVGeres.length} municípios na 5ª Região de Saúde</span>
          </div>
        </section>

        <section ref={abasRef}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide flex items-center gap-2">
              <span className="w-1.5 h-4 bg-blue-700 rounded-full inline-block" />
              Diagnóstico Situacional
            </h2>
            <button
              onClick={() => setMenuAberto(!menuAberto)}
              className="text-xs text-blue-700 font-medium flex items-center gap-1 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
            >
              {menuAberto ? "–" : "+"} Selecionar Município
            </button>
          </div>

          {menuAberto && (
            <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 mb-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
                {municipiosOrdenados.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { setAbaAtiva(m.id); setMunicipioSelecionado(m); setMenuAberto(false); }}
                    className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      abaAtiva === m.id ? "bg-blue-700 text-white" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
                    }`}
                  >
                    {m.nome}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="overflow-x-auto pb-1">
            <div className="flex gap-1.5 min-w-max">
              <button
                onClick={() => { setAbaAtiva("visao-geral"); setPainelAberto(false); }}
                className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  abaAtiva === "visao-geral"
                    ? "bg-blue-700 text-white shadow-md"
                    : "bg-white text-gray-600 border border-gray-200 hover:border-blue-300 hover:text-blue-700"
                }`}
              >
                Visão Geral da Regional
              </button>
              {municipiosOrdenados.map((m) => (
                <button
                  key={m.id}
                  onClick={() => { setAbaAtiva(m.id); setMunicipioSelecionado(m); }}
                  className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    abaAtiva === m.id
                      ? "bg-blue-700 text-white shadow-md"
                      : "bg-white text-gray-600 border border-gray-200 hover:border-blue-300 hover:text-blue-700"
                  }`}
                >
                  {m.nome}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 bg-white border border-gray-200 rounded-2xl shadow-sm p-5 md:p-6 min-h-96">
            {abaAtiva === "visao-geral" ? (
              <VisaoGeral onSelecionarMunicipio={handleSelecionarMunicipioParaAba} />
            ) : municipioAtual ? (
              <AbaMunicipio key={municipioAtual.id} municipio={municipioAtual} />
            ) : null}
          </div>
        </section>
      </div>

      <footer className="bg-white border-t border-gray-200 mt-4">
        <div className="max-w-7xl mx-auto px-4 py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
            <img src={logo("governo-pe-rgb-nobg")} alt="Governo de Pernambuco" className="h-12 md:h-16 object-contain" />
            <img src={logo("esppe-nobg")} alt="ESPPE" className="h-10 md:h-12 object-contain" />
            <img src={logo("residencia-redes")} alt="Residência Multiprofissional" className="h-10 md:h-12 object-contain" />
            <img src={logo("passaros-garoa-nobg")} alt="Pássaros da Garoa" className="h-16 md:h-20 object-contain" />
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-1 text-xs text-gray-400">
            <p>Mapa Interativo — 5ª Região de Saúde de Pernambuco • Secretaria Estadual de Saúde de Pernambuco</p>
            <p>Dados: Diagnóstico Situacional 2024–2025 • Cartografia: IBGE</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
