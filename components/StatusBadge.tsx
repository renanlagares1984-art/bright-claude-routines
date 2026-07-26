import type { Situacao } from "@/lib/types";

const STYLES: Record<Situacao, string> = {
  aberta: "bg-emerald-100 text-emerald-800",
  em_analise: "bg-amber-100 text-amber-800",
  homologada: "bg-blue-100 text-blue-800",
  revogada: "bg-slate-200 text-slate-700",
  suspensa: "bg-orange-100 text-orange-800",
  encerrada: "bg-slate-100 text-slate-500",
};

const LABELS: Record<Situacao, string> = {
  aberta: "Aberta",
  em_analise: "Em Analise",
  homologada: "Homologada",
  revogada: "Revogada",
  suspensa: "Suspensa",
  encerrada: "Encerrada",
};

export default function StatusBadge({ situacao }: { situacao: Situacao }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[situacao]}`}>
      {LABELS[situacao]}
    </span>
  );
}
