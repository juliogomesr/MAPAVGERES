import type { Municipio } from "../data/municipios";

interface Props {
  municipio: Municipio;
  onFechar: () => void;
  onVerDetalhes: () => void;
}

export default function PainelMunicipio({ municipio, onFechar, onVerDetalhes }: Props) {
  const idhCor =
    municipio.idh >= 0.65
      ? "text-green-700"
      : municipio.idh >= 0.55
      ? "text-yellow-700"
      : "text-red-700";
  const idhLabel =
    municipio.idh >= 0.65 ? "Médio Alto" : municipio.idh >= 0.55 ? "Médio" : "Baixo";

  return (
    <div className="flex flex-col h-full">
      <div className="bg-blue-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-white font-bold text-base">{municipio.nome}</h2>
          <p className="text-blue-200 text-xs">5ª Região de Saúde de Pernambuco</p>
        </div>
        <button
          onClick={onFechar}
          className="text-blue-200 hover:text-white transition-colors text-xl leading-none"
          aria-label="Fechar"
        >
          ×
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
            <p className="text-xs text-gray-500 uppercase font-medium">População</p>
            <p className="text-lg font-bold text-blue-800">
              {municipio.populacaoTotal.toLocaleString("pt-BR")}
            </p>
          </div>
          <div className="bg-green-50 rounded-lg p-3 border border-green-100">
            <p className="text-xs text-gray-500 uppercase font-medium">IDH</p>
            <p className={`text-lg font-bold ${idhCor}`}>
              {municipio.idh.toFixed(3)}
              <span className="text-xs ml-1 font-normal">({idhLabel})</span>
            </p>
          </div>
          <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
            <p className="text-xs text-gray-500 uppercase font-medium">PIB per capita</p>
            <p className="text-sm font-bold text-purple-800">
              R$ {municipio.pibPerCapita.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="bg-orange-50 rounded-lg p-3 border border-orange-100">
            <p className="text-xs text-gray-500 uppercase font-medium">Extrema Pobreza</p>
            <p className="text-lg font-bold text-orange-700">{municipio.extremaPobreza}%</p>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-3">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Dados Socioeconômicos</p>
          <div className="space-y-1.5">
            <BarraIndicador label="Saneamento Adequado" valor={municipio.saneamentoAdequado} max={100} cor="blue" />
            <BarraIndicador label="Analfabetismo" valor={municipio.analfabetismo} max={50} cor="orange" />
            <BarraIndicador label="Receita própria em saúde" valor={municipio.receitaSaude} max={40} cor="green" />
          </div>
        </div>

        <div className="border-t border-gray-100 pt-3">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Mortalidade (2025)</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-red-50 rounded-lg p-2 border border-red-100 text-center">
              <p className="text-xs text-gray-500">Infantil/Fetal</p>
              <p className="text-lg font-bold text-red-700">{municipio.mortalidadeInfantilFetal}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2 border border-gray-100 text-center">
              <p className="text-xs text-gray-500">Óbitos totais</p>
              <p className="text-lg font-bold text-gray-700">{municipio.obitosTotal}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-3">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Violências e Agravos</p>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Violência Doméstica</span>
              <span className="font-bold text-red-600">{municipio.violenciaDomestica}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Violência Interpessoal</span>
              <span className="font-bold text-orange-600">{municipio.violenciaInterpessoal}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Dengue (2025)</span>
              <span className="font-bold text-yellow-600">{municipio.dengue}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Sífilis adquirida</span>
              <span className="font-bold text-purple-600">{municipio.sifilis}</span>
            </div>
          </div>
        </div>

        {municipio.nrComunidadesQuilombolas > 0 && (
          <div className="border-t border-gray-100 pt-3">
            <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Comunidades Quilombolas</p>
            <p className="text-xs text-gray-600">
              {municipio.nrComunidadesQuilombolas} comunidade(s) •{" "}
              {municipio.popQuilombolas.toLocaleString("pt-BR")} pessoas
            </p>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-100 flex-shrink-0">
        <button
          onClick={onVerDetalhes}
          className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors text-sm"
        >
          Ver ficha completa
        </button>
      </div>
    </div>
  );
}

function BarraIndicador({ label, valor, max, cor }: { label: string; valor: number; max: number; cor: string }) {
  const cores: Record<string, string> = {
    blue: "bg-blue-600",
    green: "bg-green-600",
    orange: "bg-orange-500",
  };
  const pct = Math.min((valor / max) * 100, 100);
  return (
    <div>
      <div className="flex justify-between mb-0.5">
        <span className="text-xs text-gray-600">{label}</span>
        <span className="text-xs font-semibold text-gray-700">{valor}%</span>
      </div>
      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full ${cores[cor]} rounded-full`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
