import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import geoLocal from "../data/geojs-26-mun.json";
import { municipiosVGeres, type Municipio } from "../data/municipios";

interface Props {
  municipioSelecionado: Municipio | null;
  onSelectMunicipio: (municipio: Municipio | null) => void;
  indicadorCor?: string;
}

// ── Paletas ─────────────────────────────────────────────────────────────────
const PALETA_VERDE    = ["#e8f7f0", "#c2ead6", "#8fd4b0", "#5bba8a", "#2d9c5e", "#1a6b3c"];
const PALETA_VERMELHA = ["#fff5f0", "#feddd5", "#f8a891", "#ef5f3c", "#cc2600", "#880f00"];

// Indicadores onde MAIOR = melhor → paleta verde escurecendo com o valor
const HIGHER_IS_BETTER = new Set([
  "populacaoTotal", "idh", "pibPerCapita", "saneamentoAdequado",
  "receitaSaude", "despesaHabitante",
]);

// ── Helpers ──────────────────────────────────────────────────────────────────
function normalizar(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, "").trim();
}

type NumFn = (m: Municipio) => number;

function minMax(fn: NumFn) {
  const vals = municipiosVGeres.map(fn);
  return { min: Math.min(...vals), max: Math.max(...vals) };
}

const indicadorFns: Record<string, NumFn> = {
  populacaoTotal:            m => m.populacaoTotal,
  idh:                       m => m.idh,
  pibPerCapita:              m => m.pibPerCapita,
  saneamentoAdequado:        m => m.saneamentoAdequado,
  receitaSaude:              m => m.receitaSaude,
  despesaHabitante:          m => m.despesaHabitante,
  analfabetismo:             m => m.analfabetismo,
  extremaPobreza:            m => m.extremaPobreza,
  obitosTotal:               m => m.obitosTotal,
  mortalidadeInfantilFetal:  m => m.mortalidadeInfantilFetal,
  mortalidadeCronicas:       m => m.mortalidadeCronicas,
  mortalidadeCausasExternas: m => m.mortalidadeCausasExternas,
  mortesTransito:            m => m.mortesTransito,
  violenciaDomestica:        m => m.violenciaDomestica,
  taxaPrevalenciaHipertensao:m => m.taxaPrevalenciaHipertensao,
  taxaPrevalenciaDiabetes:   m => m.taxaPrevalenciaDiabetes,
  dengue:                    m => m.dengue,
  esquistossomose:           m => m.esquistossomose,
  hanseniase:                m => m.hanseniase,
  tuberculose:               m => m.tuberculose,
};

// Cache para evitar recalcular min/max a cada render
const minMaxCache: Record<string, { min: number; max: number }> = {};
function getMinMax(key: string): { min: number; max: number } {
  if (!minMaxCache[key]) minMaxCache[key] = minMax(indicadorFns[key]);
  return minMaxCache[key];
}

function getCorIndicador(municipio: Municipio, indicador: string): string {
  const fn = indicadorFns[indicador];
  if (!fn) return "#1565C0";

  const valor = fn(municipio);
  const { min, max } = getMinMax(indicador);
  const norm = max === min ? 0.5 : (valor - min) / (max - min);
  const paleta = HIGHER_IS_BETTER.has(indicador) ? PALETA_VERDE : PALETA_VERMELHA;
  const idx = Math.min(Math.floor(norm * paleta.length), paleta.length - 1);
  return paleta[idx];
}

function resolverMunicipio(feature: any): Municipio | undefined {
  if (feature.properties?.name) {
    const nomeNorm = normalizar(feature.properties.name);
    return municipiosVGeres.find((m) => normalizar(m.nome) === nomeNorm);
  }
  if (feature.properties?.codarea) {
    const cod = parseInt(feature.properties.codarea, 10);
    return municipiosVGeres.find((m) => m.codigoIBGE === cod);
  }
  return undefined;
}

function buildEstilo(mun: Municipio | undefined, selId: string | null, indicadorCor: string): L.PathOptions {
  const isSel = !!mun && mun.id === selId;
  const fillColor =
    mun && indicadorCor !== "none"
      ? getCorIndicador(mun, indicadorCor)
      : isSel ? "#FF6F00" : "#1565C0";
  return {
    fillColor,
    weight: isSel ? 3 : 1.5,
    opacity: 1,
    color: isSel ? "#e65100" : "#0d47a1",
    fillOpacity: isSel ? 0.9 : 0.65,
  };
}

async function fetchGeoJSON(): Promise<any> {
  // Dados embutidos no site: funcionam offline e em qualquer hospedagem.
  const data = JSON.parse(JSON.stringify(geoLocal));
  data.features = (data.features ?? []).filter((f: any) => resolverMunicipio(f) !== undefined);
  return data;
}

export default function MapaInterativo({ municipioSelecionado, onSelectMunicipio, indicadorCor = "none" }: Props) {
  const mapRef       = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const geoLayerRef  = useRef<L.GeoJSON | null>(null);
  const selRef       = useRef<string | null>(null);
  const indicadorRef = useRef<string>(indicadorCor);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro]             = useState<string | null>(null);

  useEffect(() => { selRef.current = municipioSelecionado?.id ?? null; }, [municipioSelecionado]);
  useEffect(() => { indicadorRef.current = indicadorCor; }, [indicadorCor]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { center: [-8.3, -36.1], zoom: 8, zoomControl: true });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    fetchGeoJSON()
      .then((geojson) => {
        if (!mapRef.current) return;
        const layer = L.geoJSON(geojson, {
          style: (feature) => buildEstilo(resolverMunicipio(feature!), selRef.current, indicadorRef.current),
          onEachFeature: (feature, featureLayer) => {
            const mun = resolverMunicipio(feature);
            if (!mun) return;
            featureLayer.on({
              mouseover(e) {
                (e.target as L.Path).setStyle({ weight: 3, fillOpacity: 0.85 });
              },
              mouseout(e) {
                const isSel = selRef.current === mun.id;
                (e.target as L.Path).setStyle({
                  weight: isSel ? 3 : 1.5,
                  fillOpacity: isSel ? 0.9 : 0.65,
                  color: isSel ? "#e65100" : "#0d47a1",
                });
              },
              click: () => onSelectMunicipio(mun),
            });
            featureLayer.bindTooltip(
              `<div style="font-weight:700;color:#1565C0;font-size:13px">${mun.nome}</div>
               <div style="font-size:11px;color:#555">Pop: ${mun.populacaoTotal.toLocaleString("pt-BR")}</div>
               <div style="font-size:11px;color:#555">IDH: ${mun.idh.toFixed(3)}</div>`,
              { sticky: true, direction: "top", offset: [0, -10] }
            );
          },
        }).addTo(map);
        geoLayerRef.current = layer;
        const bounds = layer.getBounds();
        if (bounds.isValid()) map.fitBounds(bounds, { padding: [30, 30] });
        setCarregando(false);
      })
      .catch((err: any) => {
        console.error("Erro ao carregar mapa:", err?.message ?? err);
        setErro("Não foi possível carregar o mapa. Verifique a conexão com a internet.");
        setCarregando(false);
      });

    return () => { map.remove(); mapRef.current = null; geoLayerRef.current = null; };
  }, []);

  useEffect(() => {
    const layer = geoLayerRef.current;
    if (!layer) return;
    const selId = municipioSelecionado?.id ?? null;
    layer.setStyle((feature) => buildEstilo(resolverMunicipio(feature!), selId, indicadorCor));
  }, [municipioSelecionado, indicadorCor]);

  return (
    <div className="relative w-full h-full">
      {carregando && (
        <div className="absolute inset-0 flex items-center justify-center bg-blue-50 z-[900] rounded-xl">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-blue-700 font-medium text-sm">Carregando mapa...</p>
            <p className="text-blue-400 text-xs mt-1">Buscando dados geográficos</p>
          </div>
        </div>
      )}
      {erro && !carregando && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-50 z-[900] rounded-xl p-6">
          <div className="text-center">
            <p className="text-red-600 font-semibold mb-1">Erro ao carregar mapa</p>
            <p className="text-red-400 text-sm">{erro}</p>
          </div>
        </div>
      )}
      <div ref={containerRef} className="w-full h-full rounded-xl" />
    </div>
  );
}
