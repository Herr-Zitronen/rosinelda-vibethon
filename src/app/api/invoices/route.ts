import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { requireApi } from "@/server/session";
import { listInvoices } from "@/app/panel/facturas/data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireApi("invoices:read");
  if (auth.error) return auth.error;
  const u = new URL(req.url).searchParams;
  const page = Math.max(1, Math.floor(Number(u.get("page") ?? 1)) || 1);
  try {
    const data = await listInvoices(getDb(), { q: u.get("q") ?? "", estado: u.get("estado") ?? "", page });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "No se pudieron cargar las facturas" }, { status: 500 });
  }
}
