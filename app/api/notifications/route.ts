import { NextResponse } from "next/server";
import { getNotificacoes } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const notificacoes = await getNotificacoes();
  return NextResponse.json({ notificacoes });
}
