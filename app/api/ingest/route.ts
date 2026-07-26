import { NextRequest, NextResponse } from "next/server";
import { getTags, upsertLicitacao } from "@/lib/data/store";
import { classificarTags } from "@/lib/tagging";
import { processarNovaLicitacao } from "@/lib/notifications/dispatcher";
import type { Licitacao } from "@/lib/types";

/**
 * Ponto de entrada para integracoes externas (scraper/robo de coleta de
 * portais de licitacao, ex: ComprasNet, BEC, Portal de Compras Publicas).
 * Recebe uma licitacao nova ou atualizada, classifica automaticamente as
 * tags e dispara o fluxo de alerta para os filtros configurados.
 */
export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!process.env.INGEST_API_TOKEN || token !== process.env.INGEST_API_TOKEN) {
    return NextResponse.json({ error: "Nao autorizado" }, { status: 401 });
  }

  const body = (await req.json()) as Partial<Licitacao>;
  if (!body.id || !body.objeto || !body.orgao) {
    return NextResponse.json({ error: "id, objeto e orgao sao obrigatorios" }, { status: 400 });
  }

  const tagsDisponiveis = await getTags();
  const agora = new Date().toISOString();

  const licitacao: Licitacao = {
    id: body.id,
    numeroLicitacao: body.numeroLicitacao ?? "",
    numeroProcesso: body.numeroProcesso ?? "",
    orgao: body.orgao,
    cnpjOrgao: body.cnpjOrgao,
    cidade: body.cidade ?? "",
    estado: body.estado ?? "",
    modalidade: body.modalidade ?? "Pregao Eletronico",
    situacao: body.situacao ?? "aberta",
    dataPublicacao: body.dataPublicacao ?? agora.slice(0, 10),
    dataAbertura: body.dataAbertura ?? agora.slice(0, 10),
    dataEncerramento: body.dataEncerramento,
    valorEstimado: body.valorEstimado,
    valorHomologado: body.valorHomologado,
    objeto: body.objeto,
    descricaoCompleta: body.descricaoCompleta ?? body.objeto,
    responsavel: body.responsavel,
    contato: body.contato,
    telefone: body.telefone,
    email: body.email,
    portalOrigem: body.portalOrigem ?? "Desconhecido",
    linkOficial: body.linkOficial ?? "",
    documentos: body.documentos ?? [],
    tags: [],
    historico: body.historico ?? [{ data: agora, titulo: "Edital recebido via integracao" }],
    criadoEm: agora,
    atualizadoEm: agora,
  };

  licitacao.tags = classificarTags(licitacao, tagsDisponiveis);

  await upsertLicitacao(licitacao);
  const disparos = await processarNovaLicitacao(licitacao);

  return NextResponse.json({ licitacao, notificacoesDisparadas: disparos.length }, { status: 201 });
}
