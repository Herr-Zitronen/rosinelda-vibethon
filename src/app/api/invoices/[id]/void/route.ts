import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db/client";
import { requireApi } from "@/server/session";
import { voidInvoice } from "@/server/void";
import { parseBody } from "@/lib/api";

export const dynamic = "force-dynamic";

const Body = z.object({ motivo: z.string().trim().min(3, "Indica el motivo de la anulación").max(300) });

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("invoices:void");
  if (auth.error) return auth.error;
  const body = await parseBody(req, Body);
  if (body.error) return body.error;
  const { id } = await ctx.params;
  const r = await voidInvoice(getDb(), { invoiceId: id, motivo: body.data.motivo, userId: auth.session.uid });
  if (!r.ok) {
    const status = r.code === "NOT_FOUND" ? 404 : r.code === "ALREADY_VOIDED" ? 409 : 400;
    return NextResponse.json({ error: r.message, code: r.code }, { status });
  }
  for (const p of ["/panel/facturas", "/panel/dashboard", "/panel/inventario", "/panel/pos"]) revalidatePath(p);
  revalidatePath(`/panel/facturas/${id}`);
  return NextResponse.json({ ok: true });
}
