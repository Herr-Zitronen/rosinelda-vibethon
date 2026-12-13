import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { insumos } from "@/db/schema";
import { requireApi } from "@/server/session";
import { parseBody } from "@/lib/api";
import { parseId, revalidateStore } from "../../products/helpers";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  nombre: z.string().trim().min(1).max(80).optional(),
  unidad: z.enum(["g", "ml", "u"]).optional(),
  stockMinimo: z.number().int().min(0).optional(),
  costoCents: z.number().int().min(0).optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("inventory:write");
  if (auth.error) return auth.error;
  const id = parseId((await ctx.params).id);
  if (!id) return NextResponse.json({ error: "ID inválido" }, { status: 400 });
  const p = await parseBody(req, patchSchema);
  if (p.error) return p.error;
  if (Object.keys(p.data).length === 0) return NextResponse.json({ error: "Nada que actualizar" }, { status: 400 });
  const db = getDb();
  try {
    const [row] = await db.update(insumos).set(p.data).where(eq(insumos.id, id)).returning();
    if (!row) return NextResponse.json({ error: "Insumo no encontrado" }, { status: 404 });
    revalidateStore("/panel/inventario");
    return NextResponse.json(row);
  } catch {
    return NextResponse.json({ error: "Ya existe un insumo con ese nombre" }, { status: 409 });
  }
}
