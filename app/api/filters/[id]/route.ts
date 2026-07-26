import { NextResponse } from "next/server";
import { removeFiltro } from "@/lib/data/store";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  await removeFiltro(params.id);
  return NextResponse.json({ ok: true });
}
