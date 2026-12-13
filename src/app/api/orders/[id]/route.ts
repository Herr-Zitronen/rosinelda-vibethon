import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import * as s from "@/db/schema";
import { requireApi } from "@/server/session";
import { parseBody } from "@/lib/api";

export const dynamic = "force-dynamic";

const Body = z.object({ estadoPedido: z.enum(["preparando", "listo", "entregado"]) });

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("sales:create");
  if (auth.error) return auth.error;
  const body = await parseBody(req, Body);
  if (body.error) return body.error;
  const { id } = await ctx.params;
  const db = getDb();
  const [sale] = await db.select({ estado: s.sales.estado }).from(s.sales).where(eq(s.sales.id, id));
  if (!sale) return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 });
  if (sale.estado === "anulada") return NextResponse.json({ error: "El pedido está anulado" }, { status: 409 });
  await db.update(s.sales).set({ estadoPedido: body.data.estadoPedido }).where(and(eq(s.sales.id, id), eq(s.sales.estado, "pagada")));
  return NextResponse.json({ ok: true });
}
