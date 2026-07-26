import { NextRequest, NextResponse } from "next/server";
import { getTags, removeTag, upsertTag } from "@/lib/data/store";
import type { TagDefinicao } from "@/lib/types";

export async function GET() {
  const tags = await getTags();
  return NextResponse.json({ tags });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Partial<TagDefinicao>;
  if (!body.id || !body.label) {
    return NextResponse.json({ error: "id e label sao obrigatorios" }, { status: 400 });
  }
  const tag: TagDefinicao = {
    id: body.id,
    label: body.label,
    categoria: body.categoria,
    keywords: body.keywords ?? [],
    ativa: body.ativa ?? true,
  };
  await upsertTag(tag);
  return NextResponse.json(tag, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id obrigatorio" }, { status: 400 });
  await removeTag(id);
  return NextResponse.json({ ok: true });
}
