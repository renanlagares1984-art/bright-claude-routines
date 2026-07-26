import { notFound } from "next/navigation";
import Link from "next/link";
import { getLicitacaoById } from "@/lib/data/store";
import StatusBadge from "@/components/StatusBadge";
import TagBadge from "@/components/TagBadge";
import Timeline from "@/components/Timeline";
import DocumentList from "@/components/DocumentList";
import { formatarData, formatarMoeda } from "@/components/format";

export default async function LicitacaoDetalhePage({ params }: { params: { id: string } }) {
  const licitacao = await getLicitacaoById(params.id);
  if (!licitacao) notFound();

  const campo = (label: string, valor?: string | null) => (
    <div>
      <span className="block text-xs font-medium text-slate-400">{label}</span>
      <span className="text-sm text-slate-800">{valor && valor.length > 0 ? valor : "-"}</span>
    </div>
  );

  return (
    <div className="space-y-6">
      <Link href="/licitacoes" className="text-sm text-brand-600 hover:underline">
        ← Voltar para a Central de Licitacoes
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-500">{licitacao.numeroLicitacao} · Processo {licitacao.numeroProcesso}</p>
            <h1 className="text-xl font-semibold text-slate-900">{licitacao.orgao}</h1>
          </div>
          <StatusBadge situacao={licitacao.situacao} />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {licitacao.tags.map((tag) => (
            <TagBadge key={tag} label={tag} />
          ))}
        </div>

        <p className="mt-4 font-medium text-slate-800">{licitacao.objeto}</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{licitacao.descricaoCompleta}</p>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
          {campo("Cidade", licitacao.cidade)}
          {campo("Estado", licitacao.estado)}
          {campo("Modalidade", licitacao.modalidade)}
          {campo("Portal de Origem", licitacao.portalOrigem)}
          {campo("Data de Publicacao", formatarData(licitacao.dataPublicacao))}
          {campo("Data de Abertura", formatarData(licitacao.dataAbertura))}
          {campo("Data de Encerramento", formatarData(licitacao.dataEncerramento))}
          {campo("Valor Estimado", formatarMoeda(licitacao.valorEstimado))}
          {campo("Valor Homologado", formatarMoeda(licitacao.valorHomologado))}
          {campo("CNPJ do Orgao", licitacao.cnpjOrgao)}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
          {campo("Responsavel", licitacao.responsavel)}
          {campo("Contato", licitacao.contato)}
          {campo("Telefone", licitacao.telefone)}
          {campo("E-mail", licitacao.email)}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <a
            href={licitacao.linkOficial}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            🔗 Acessar link oficial do edital
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Documentos e Anexos</h2>
          <DocumentList documentos={licitacao.documentos} />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Linha do Tempo / Historico de Alteracoes</h2>
          <Timeline eventos={licitacao.historico} />
        </div>
      </div>
    </div>
  );
}
