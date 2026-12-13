import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { insumos, stockMovements } from "@/db/schema";
import { requireApi } from "@/server/session";
import { parseBody } from "@/lib/api";
import { parseId, revalidateStore } from "../../../products/helpers";

export const dynamic = "force-dynamic";

const bodySchema = z
  .object({
    tipo: z.enum(["ingreso", "ajuste"]),
    cantidad: z.number().int(),
    nota: z.string().trim().max(200).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.tipo === "ingreso" && v.cantidad <= 0) ctx.addIssue({ code: "custom", path: ["cantidad"], message: "El ingreso debe ser mayor a 0" });
    if (v.tipo === "ajuste" && v.cantidad === 0) ctx.addIssue({ code: "custom", path: ["cantidad"], message: "El ajuste no puede ser 0" });
  });

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("inventory:write");
  if (auth.error) return auth.error;
  const id = parseId((await ctx.params).id);
  if (!id) return NextResponse.json({ error: "ID inválido" }, { status: 400 });
  const p = await parseBody(req, bodySchema);
  if (p.error) return p.error;
  const { tipo, cantidad, nota } = p.data;
  const db = getDb();
  const [ins] = await db.select().from(insumos).where(eq(insumos.id, id));
  if (!ins) return NextResponse.json({ error: "Insumo no encontrado" }, { status: 404 });
  try {
    await db.batch([
      db.update(insumos).set({ stock: sql`${insumos.stock} + ${cantidad}` }).where(eq(insumos.id, id)),
      db.insert(stockMovements).values({ insumoId: id, tipo, cantidad, nota: nota || null, userId: auth.session.uid, createdAt: new Date() }),
    ]);
  } catch (e) {
    const msg = String((e as { message?: string; cause?: { message?: string } })?.message ?? "") + String((e as { cause?: { message?: string } })?.cause?.message ?? "");
    if (/CHECK|constraint/i.test(msg)) return NextResponse.json({ error: "El ajuste dejaría el stock en negativo" }, { status: 409 });
    return NextResponse.json({ error: "No se pudo registrar el movimiento" }, { status: 500 });
  }
  revalidateStore("/panel/inventario");
  const [row] = await db.select().from(insumos).where(eq(insumos.id, id));
  return NextResponse.json(row, { status: 201 });
}
