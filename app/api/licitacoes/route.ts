import { NextRequest, NextResponse } from "next/server";
import { getLicitacoes } from "@/lib/data/store";
import { buscarLicitacoes } from "@/lib/matching";
import type { Modalidade, Situacao } from "@/lib/types";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const licitacoes = await getLicitacoes();

  const resultado = buscarLicitacoes(licitacoes, {
    texto: params.get("q") ?? undefined,
    estado: params.get("estado") ?? undefined,
    cidade: params.get("cidade") ?? undefined,
    orgao: params.get("orgao") ?? undefined,
    modalidade: (params.get("modalidade") as Modalidade) ?? undefined,
    situacao: (params.get("situacao") as Situacao) ?? undefined,
    cnpjOrgao: params.get("cnpjOrgao") ?? params.get("cnpj") ?? undefined,
    tipoContratacao: params.get("tipoContratacao") ?? undefined,
    palavraChave: params.get("palavraChave") ?? undefined,
    valorMinimo: params.get("valorMin") ? Number(params.get("valorMin")) : undefined,
    valorMaximo: params.get("valorMax") ? Number(params.get("valorMax")) : undefined,
    dataInicio: params.get("dataInicio") ?? undefined,
    dataFim: params.get("dataFim") ?? undefined,
    tags: params.get("tags") ? params.get("tags")!.split(",") : undefined,
  });

  return NextResponse.json({ total: resultado.length, licitacoes: resultado });
}
