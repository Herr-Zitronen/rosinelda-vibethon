import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { requireApi } from "@/server/session";
import { getInvoiceDetail } from "@/app/panel/facturas/data";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("invoices:read");
  if (auth.error) return auth.error;
  const { id } = await ctx.params;
  const d = await getInvoiceDetail(getDb(), id);
  if (!d) return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 });
  return NextResponse.json(d);
}
