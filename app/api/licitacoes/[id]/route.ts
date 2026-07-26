import { NextResponse } from "next/server";
import { getLicitacaoById } from "@/lib/data/store";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const licitacao = await getLicitacaoById(params.id);
  if (!licitacao) {
    return NextResponse.json({ error: "Licitacao nao encontrada" }, { status: 404 });
  }
  return NextResponse.json(licitacao);
}
