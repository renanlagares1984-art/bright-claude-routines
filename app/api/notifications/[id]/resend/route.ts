import { NextResponse } from "next/server";
import { getLicitacaoById, getNotificacaoById } from "@/lib/data/store";
import { montarMensagemAlerta } from "@/lib/notifications/templates";
import { reenviarNotificacao } from "@/lib/notifications/queue";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const registro = await getNotificacaoById(params.id);
  if (!registro) {
    return NextResponse.json({ error: "Notificacao nao encontrada" }, { status: 404 });
  }

  const licitacao = await getLicitacaoById(registro.licitacaoId);
  if (!licitacao) {
    return NextResponse.json({ error: "Licitacao associada nao encontrada" }, { status: 404 });
  }

  const atualizado = await reenviarNotificacao(params.id, montarMensagemAlerta(licitacao));
  return NextResponse.json(atualizado);
}
