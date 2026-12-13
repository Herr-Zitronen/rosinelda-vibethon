import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { getDashboard } from "@/server/reports";
import { requireApi } from "@/server/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireApi("dashboard:read");
  if (auth.error) return auth.error;
  try {
    return NextResponse.json(await getDashboard(getDb()));
  } catch {
    return NextResponse.json({ error: "No se pudo cargar el panel" }, { status: 500 });
  }
}
