import { NextRequest, NextResponse } from "next/server";
import { getNotificacaoById, updateNotificacao } from "@/lib/data/store";

/**
 * Callback chamado pelo workflow n8n apos tentar enviar via Helena.app,
 * reportando sucesso ou falha de uma notificacao de WhatsApp buscada em
 * GET /api/notifications/pending. Atualiza o historico para refletir o
 * resultado real do envio e evitar reprocessamento indevido.
 */
export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!process.env.N8N_SHARED_SECRET || token !== process.env.N8N_SHARED_SECRET) {
    return NextResponse.json({ error: "Nao autorizado" }, { status: 401 });
  }

  const body = (await req.json()) as { id?: string; status?: "enviado" | "falhou"; erro?: string };
  if (!body.id || (body.status !== "enviado" && body.status !== "falhou")) {
    return NextResponse.json({ error: "id e status ('enviado'|'falhou') sao obrigatorios" }, { status: 400 });
  }

  const registro = await getNotificacaoById(body.id);
  if (!registro) {
    return NextResponse.json({ error: "Notificacao nao encontrada" }, { status: 404 });
  }

  const atualizado = await updateNotificacao(body.id, {
    status: body.status,
    tentativas: registro.tentativas + 1,
    enviadoEm: body.status === "enviado" ? new Date().toISOString() : undefined,
    ultimoErro: body.status === "falhou" ? (body.erro ?? "Falha reportada pelo n8n") : undefined,
  });

  return NextResponse.json(atualizado);
}
