interface Props {
  titulo: string;
  valor: string | number;
  unidade?: string;
  icone: string;
  cor?: "azul" | "verde" | "cinza" | "laranja" | "roxo";
  subtitulo?: string;
}

const cores = {
  azul: { bg: "bg-blue-50", borda: "border-blue-200", icone: "bg-blue-600", texto: "text-blue-800" },
  verde: { bg: "bg-green-50", borda: "border-green-200", icone: "bg-green-600", texto: "text-green-800" },
  cinza: { bg: "bg-gray-50", borda: "border-gray-200", icone: "bg-gray-500", texto: "text-gray-700" },
  laranja: { bg: "bg-orange-50", borda: "border-orange-200", icone: "bg-orange-500", texto: "text-orange-800" },
  roxo: { bg: "bg-purple-50", borda: "border-purple-200", icone: "bg-purple-600", texto: "text-purple-800" },
};

export default function CardIndicador({ titulo, valor, unidade, icone: _icone, cor = "azul", subtitulo }: Props) {
  const c = cores[cor];
  return (
    <div className={`rounded-xl border ${c.bg} ${c.borda} p-4 flex items-start gap-3 shadow-sm`}>
      <div className={`${c.icone} w-1 self-stretch rounded-full flex-shrink-0`} />
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide truncate">{titulo}</p>
        <p className={`text-xl font-bold ${c.texto} leading-tight`}>
          {typeof valor === "number" ? valor.toLocaleString("pt-BR") : valor}
          {unidade && <span className="text-sm font-normal ml-1 text-gray-500">{unidade}</span>}
        </p>
        {subtitulo && <p className="text-xs text-gray-500 mt-0.5">{subtitulo}</p>}
      </div>
    </div>
  );
}
