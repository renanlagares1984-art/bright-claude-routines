import { NextRequest, NextResponse } from "next/server";
import { getFiltros, upsertFiltro } from "@/lib/data/store";
import type { FiltroSalvo } from "@/lib/types";

export async function GET() {
  const filtros = await getFiltros();
  return NextResponse.json({ filtros });
}

function gerarId(): string {
  return `filtro-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Partial<FiltroSalvo>;
  if (!body.nome) {
    return NextResponse.json({ error: "nome e obrigatorio" }, { status: 400 });
  }

  const filtro: FiltroSalvo = {
    id: body.id ?? gerarId(),
    nome: body.nome,
    tags: body.tags,
    estado: body.estado,
    cidade: body.cidade,
    orgao: body.orgao,
    modalidade: body.modalidade,
    valorMinimo: body.valorMinimo,
    valorMaximo: body.valorMaximo,
    dataInicio: body.dataInicio,
    dataFim: body.dataFim,
    situacao: body.situacao,
    palavraChave: body.palavraChave,
    cnpjOrgao: body.cnpjOrgao,
    tipoContratacao: body.tipoContratacao,
    canais: body.canais ?? [],
    destinatarios: body.destinatarios ?? {},
    ativo: body.ativo ?? true,
    horarioNotificacao: body.horarioNotificacao,
    criadoEm: body.criadoEm ?? new Date().toISOString(),
  };

  await upsertFiltro(filtro);
  return NextResponse.json(filtro, { status: 201 });
}
