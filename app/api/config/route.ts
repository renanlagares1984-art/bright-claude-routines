import { NextResponse } from "next/server";
import { getConfigGeral } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getConfigGeral();
  return NextResponse.json(config);
}
