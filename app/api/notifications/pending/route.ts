import { NextRequest, NextResponse } from "next/server";
import { getNotificacoesPendentes } from "@/lib/data/store";

export const dynamic = "force-dynamic";

/**
 * Consultado pelo workflow n8n (a cada 5 min) para buscar notificacoes de
 * WhatsApp pendentes de envio. O envio efetivo acontece no n8n via
 * Helena.app; o resultado e reportado de volta em POST /api/notifications/callback.
 */
export async function GET(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!process.env.N8N_SHARED_SECRET || token !== process.env.N8N_SHARED_SECRET) {
    return NextResponse.json({ error: "Nao autorizado" }, { status: 401 });
  }

  const pendentes = await getNotificacoesPendentes("whatsapp");
  const notificacoes = pendentes.map((n) => ({
    id: n.id,
    destinatario: n.destinatario,
    mensagem: n.mensagem ?? "",
  }));

  return NextResponse.json({ notificacoes });
}
