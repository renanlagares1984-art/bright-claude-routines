import Link from "next/link";
import type { Licitacao } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import TagBadge from "./TagBadge";
import { formatarData, formatarMoeda } from "./format";

export default function LicitacaoCard({ licitacao }: { licitacao: Licitacao }) {
  return (
    <Link
      href={`/licitacoes/${licitacao.id}`}
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-slate-500">{licitacao.numeroLicitacao}</p>
          <h3 className="font-semibold text-slate-900">{licitacao.orgao}</h3>
        </div>
        <StatusBadge situacao={licitacao.situacao} />
      </div>

      <p className="line-clamp-2 text-sm text-slate-600">{licitacao.objeto}</p>

      <div className="flex flex-wrap gap-1.5">
        {licitacao.tags.slice(0, 4).map((tag) => (
          <TagBadge key={tag} label={tag} />
        ))}
        {licitacao.tags.length > 4 && (
          <span className="text-xs text-slate-400">+{licitacao.tags.length - 4}</span>
        )}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div>
          <span className="block text-slate-400">Cidade/UF</span>
          {licitacao.cidade} - {licitacao.estado}
        </div>
        <div>
          <span className="block text-slate-400">Modalidade</span>
          {licitacao.modalidade}
        </div>
        <div>
          <span className="block text-slate-400">Valor Estimado</span>
          {formatarMoeda(licitacao.valorEstimado)}
        </div>
        <div>
          <span className="block text-slate-400">Abertura</span>
          {formatarData(licitacao.dataAbertura)}
        </div>
      </div>
    </Link>
  );
}
