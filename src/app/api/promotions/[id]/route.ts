import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { promotions } from "@/db/schema";
import { requireApi } from "@/server/session";
import { parseBody } from "@/lib/api";
import { parseId, revalidateStore, urlOrNull } from "../../products/helpers";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  titulo: z.string().trim().min(1).max(120).optional(),
  descripcion: z.string().trim().max(500).optional(),
  etiqueta: z.string().trim().max(40).nullable().optional(),
  imagenUrl: urlOrNull.optional(),
  productId: z.number().int().positive().nullable().optional(),
  activa: z.boolean().optional(),
  orden: z.number().int().min(0).max(9999).optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("promotions:write");
  if (auth.error) return auth.error;
  const id = parseId((await ctx.params).id);
  if (!id) return NextResponse.json({ error: "ID inválido" }, { status: 400 });
  const p = await parseBody(req, patchSchema);
  if (p.error) return p.error;
  if (Object.keys(p.data).length === 0) return NextResponse.json({ error: "Nada que actualizar" }, { status: 400 });
  try {
    const [row] = await getDb().update(promotions).set({ ...p.data, ...(p.data.etiqueta !== undefined ? { etiqueta: p.data.etiqueta || null } : {}) }).where(eq(promotions.id, id)).returning();
    if (!row) return NextResponse.json({ error: "Promoción no encontrada" }, { status: 404 });
    revalidateStore("/panel/promociones");
    return NextResponse.json(row);
  } catch {
    return NextResponse.json({ error: "Producto asociado no existe" }, { status: 400 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("promotions:write");
  if (auth.error) return auth.error;
  const id = parseId((await ctx.params).id);
  if (!id) return NextResponse.json({ error: "ID inválido" }, { status: 400 });
  const rows = await getDb().delete(promotions).where(eq(promotions.id, id)).returning({ id: promotions.id });
  if (!rows.length) return NextResponse.json({ error: "Promoción no encontrada" }, { status: 404 });
  revalidateStore("/panel/promociones");
  return NextResponse.json({ ok: true });
}
