import { NextRequest, NextResponse } from "next/server";
import { getLicitacaoById, getTags, upsertLicitacao } from "@/lib/data/store";
import { classificarTags } from "@/lib/tagging";
import { processarNovaLicitacao } from "@/lib/notifications/dispatcher";
import type { HistoricoEvento, Licitacao, TagDefinicao } from "@/lib/types";

// Campos cuja mudanca entre ingestoes deve virar um evento na linha do
// tempo do edital (ex: reclassificacao de situacao, homologacao de valor).
const CAMPOS_RASTREADOS_NO_HISTORICO = [
  { campo: "situacao", titulo: "Situacao atualizada" },
  { campo: "valorEstimado", titulo: "Valor estimado atualizado" },
  { campo: "valorHomologado", titulo: "Valor homologado atualizado" },
  { campo: "dataAbertura", titulo: "Data de abertura atualizada" },
  { campo: "dataEncerramento", titulo: "Data de encerramento atualizada" },
] as const;

function detectarMudancas(
  existente: Licitacao,
  atualizada: Pick<
    Licitacao,
    "situacao" | "valorEstimado" | "valorHomologado" | "dataAbertura" | "dataEncerramento"
  >,
  agora: string,
): HistoricoEvento[] {
  const eventos: HistoricoEvento[] = [];
  for (const { campo, titulo } of CAMPOS_RASTREADOS_NO_HISTORICO) {
    const valorAnterior = existente[campo];
    const valorNovo = atualizada[campo];
    if (valorNovo !== undefined && valorNovo !== valorAnterior) {
      eventos.push({
        data: agora,
        titulo,
        descricao: `De "${valorAnterior ?? "nao informado"}" para "${valorNovo}"`,
      });
    }
  }
  return eventos;
}

interface LicitacaoEntrada extends Partial<Licitacao> {
  // Identificador da licitacao na fonte de origem (ex: "pncp-<numeroControlePNCP>").
  // Usado como id interno quando "id" nao e informado.
  fonteId?: string;
}

async function normalizarLicitacao(
  entrada: LicitacaoEntrada,
  tagsDisponiveis: TagDefinicao[],
): Promise<Licitacao | null> {
  const id = entrada.id ?? entrada.fonteId;
  if (!id || !entrada.objeto || !entrada.orgao) return null;

  const agora = new Date().toISOString();
  const existente = await getLicitacaoById(id);

  const licitacao: Licitacao = {
    id,
    numeroLicitacao: entrada.numeroLicitacao ?? existente?.numeroLicitacao ?? "",
    numeroProcesso: entrada.numeroProcesso ?? existente?.numeroProcesso ?? "",
    orgao: entrada.orgao,
    cnpjOrgao: entrada.cnpjOrgao ?? existente?.cnpjOrgao,
    cidade: entrada.cidade ?? existente?.cidade ?? "",
    estado: entrada.estado ?? existente?.estado ?? "",
    modalidade: entrada.modalidade ?? existente?.modalidade ?? "Nao informado",
    situacao: entrada.situacao ?? existente?.situacao ?? "aberta",
    dataPublicacao: entrada.dataPublicacao ?? existente?.dataPublicacao ?? agora.slice(0, 10),
    dataAbertura: entrada.dataAbertura ?? existente?.dataAbertura ?? agora.slice(0, 10),
    dataEncerramento: entrada.dataEncerramento ?? existente?.dataEncerramento,
    valorEstimado: entrada.valorEstimado ?? existente?.valorEstimado,
    valorHomologado: entrada.valorHomologado ?? existente?.valorHomologado,
    objeto: entrada.objeto,
    descricaoCompleta: entrada.descricaoCompleta ?? existente?.descricaoCompleta ?? entrada.objeto,
    responsavel: entrada.responsavel ?? existente?.responsavel,
    contato: entrada.contato ?? existente?.contato,
    telefone: entrada.telefone ?? existente?.telefone,
    email: entrada.email ?? existente?.email,
    portalOrigem: entrada.portalOrigem ?? existente?.portalOrigem ?? "Desconhecido",
    linkOficial: entrada.linkOficial ?? existente?.linkOficial ?? "",
    documentos: entrada.documentos ?? existente?.documentos ?? [],
    tags: existente?.tags ?? [],
    historico: existente?.historico ?? [{ data: agora, titulo: "Edital recebido via integracao" }],
    criadoEm: existente?.criadoEm ?? agora,
    atualizadoEm: agora,
  };

  if (existente) {
    const novosEventos = detectarMudancas(existente, licitacao, agora);
    licitacao.historico = [...existente.historico, ...novosEventos];
  }

  licitacao.tags = classificarTags(licitacao, tagsDisponiveis);
  return licitacao;
}

/**
 * Ponto de entrada para integracoes externas (ex: workflow n8n que coleta
 * editais no PNCP). Aceita um lote `{ licitacoes: [...] }` ou uma licitacao
 * unica no corpo, classifica automaticamente as tags e dispara o fluxo de
 * alerta para os filtros configurados. Autenticado via N8N_SHARED_SECRET.
 */
export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!process.env.N8N_SHARED_SECRET || token !== process.env.N8N_SHARED_SECRET) {
    return NextResponse.json({ error: "Nao autorizado" }, { status: 401 });
  }

  const body = (await req.json()) as { licitacoes?: LicitacaoEntrada[] } & LicitacaoEntrada;
  const entradas: LicitacaoEntrada[] = Array.isArray(body.licitacoes) ? body.licitacoes : [body];

  const tagsDisponiveis = await getTags();
  let processadas = 0;
  let notificacoesDisparadas = 0;
  const ignoradas: string[] = [];

  for (const entrada of entradas) {
    const licitacao = await normalizarLicitacao(entrada, tagsDisponiveis);
    if (!licitacao) {
      ignoradas.push(entrada.id ?? entrada.fonteId ?? entrada.numeroLicitacao ?? "desconhecido");
      continue;
    }
    await upsertLicitacao(licitacao);
    const disparos = await processarNovaLicitacao(licitacao);
    processadas += 1;
    notificacoesDisparadas += disparos.length;
  }

  return NextResponse.json(
    { processadas, notificacoesDisparadas, ignoradas },
    { status: 201 },
  );
}
