import type { HistoricoEvento } from "@/lib/types";
import { formatarDataHora } from "./format";

export default function Timeline({ eventos }: { eventos: HistoricoEvento[] }) {
  const ordenados = [...eventos].sort((a, b) => a.data.localeCompare(b.data));

  return (
    <ol className="relative space-y-6 border-l border-slate-200 pl-6">
      {ordenados.map((evento, idx) => (
        <li key={`${evento.data}-${idx}`} className="relative">
          <span className="absolute -left-[29px] top-1 h-3 w-3 rounded-full border-2 border-white bg-brand-500" />
          <p className="text-xs font-medium text-slate-400">{formatarDataHora(evento.data)}</p>
          <p className="font-medium text-slate-800">{evento.titulo}</p>
          {evento.descricao && <p className="text-sm text-slate-500">{evento.descricao}</p>}
        </li>
      ))}
      {ordenados.length === 0 && <p className="text-sm text-slate-500">Sem historico de alteracoes.</p>}
    </ol>
  );
}
