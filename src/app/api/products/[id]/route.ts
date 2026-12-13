import { NextResponse } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { categories, insumos, products, recipeItems } from "@/db/schema";
import { requireApi } from "@/server/session";
import { parseBody } from "@/lib/api";
import { parseId, recipeSchema, revalidateStore, urlOrNull } from "../helpers";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  nombre: z.string().trim().min(1).max(120).optional(),
  descripcion: z.string().trim().max(500).optional(),
  categoryId: z.number().int().positive().optional(),
  precioCents: z.number().int().min(0).max(10_000_000).optional(),
  imagenUrl: urlOrNull.optional(),
  imagenRecorteUrl: urlOrNull.optional(),
  activo: z.boolean().optional(),
  destacado: z.boolean().optional(),
  recipe: recipeSchema.optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("catalog:write");
  if (auth.error) return auth.error;
  const id = parseId((await ctx.params).id);
  if (!id) return NextResponse.json({ error: "ID inválido" }, { status: 400 });
  const p = await parseBody(req, patchSchema);
  if (p.error) return p.error;
  const { recipe, ...fields } = p.data;
  const db = getDb();
  const [existing] = await db.select({ id: products.id }).from(products).where(eq(products.id, id));
  if (!existing) return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
  if (fields.categoryId) {
    const [c] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, fields.categoryId));
    if (!c) return NextResponse.json({ error: "Categoría no existe" }, { status: 400 });
  }
  if (recipe?.length) {
    const found = await db.select({ id: insumos.id }).from(insumos).where(inArray(insumos.id, recipe.map((r) => r.insumoId)));
    if (found.length !== recipe.length) return NextResponse.json({ error: "Insumo de receta no existe" }, { status: 400 });
  }
  const update = db.update(products).set({ ...fields, updatedAt: new Date() }).where(eq(products.id, id));
  if (recipe) {
    await db.batch([
      update,
      db.delete(recipeItems).where(eq(recipeItems.productId, id)),
      ...(recipe.length ? [db.insert(recipeItems).values(recipe.map((r) => ({ productId: id, insumoId: r.insumoId, cantidad: r.cantidad })))] : []),
    ] as unknown as Parameters<typeof db.batch>[0]);
  } else {
    await update;
  }
  revalidateStore("/panel/catalogo", "/panel/inventario");
  const [row] = await db.select().from(products).where(eq(products.id, id));
  return NextResponse.json(row);
}
