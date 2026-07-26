import Link from "next/link";
import type { Licitacao } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import { formatarData, formatarMoeda } from "./format";

export default function LicitacaoTable({ licitacoes }: { licitacoes: Licitacao[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Numero</th>
            <th className="px-4 py-3">Orgao</th>
            <th className="px-4 py-3">Cidade/UF</th>
            <th className="px-4 py-3">Modalidade</th>
            <th className="px-4 py-3">Situacao</th>
            <th className="px-4 py-3">Valor Estimado</th>
            <th className="px-4 py-3">Abertura</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {licitacoes.map((l) => (
            <tr key={l.id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <Link href={`/licitacoes/${l.id}`} className="font-medium text-brand-700 hover:underline">
                  {l.numeroLicitacao}
                </Link>
              </td>
              <td className="max-w-xs truncate px-4 py-3">{l.orgao}</td>
              <td className="px-4 py-3 whitespace-nowrap">
                {l.cidade} - {l.estado}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">{l.modalidade}</td>
              <td className="px-4 py-3">
                <StatusBadge situacao={l.situacao} />
              </td>
              <td className="px-4 py-3 whitespace-nowrap">{formatarMoeda(l.valorEstimado)}</td>
              <td className="px-4 py-3 whitespace-nowrap">{formatarData(l.dataAbertura)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {licitacoes.length === 0 && (
        <p className="p-6 text-center text-sm text-slate-500">Nenhuma licitacao encontrada.</p>
      )}
    </div>
  );
}
