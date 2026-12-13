import { NextResponse } from "next/server";
import { asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { categories, insumos, products, recipeItems } from "@/db/schema";
import { requireApi } from "@/server/session";
import { parseBody } from "@/lib/api";
import { recipeSchema, revalidateStore, urlOrNull } from "./helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireApi("catalog:read");
  if (auth.error) return auth.error;
  const db = getDb();
  const rows = await db
    .select({ product: products, category: categories })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(asc(categories.orden), asc(products.nombre));
  const rec = await db
    .select({ productId: recipeItems.productId, insumoId: recipeItems.insumoId, cantidad: recipeItems.cantidad, nombre: insumos.nombre, unidad: insumos.unidad })
    .from(recipeItems)
    .innerJoin(insumos, eq(recipeItems.insumoId, insumos.id));
  return NextResponse.json(rows.map((r) => ({ ...r.product, category: r.category, recipe: rec.filter((x) => x.productId === r.product.id) })));
}

const createSchema = z.object({
  nombre: z.string().trim().min(1, "Nombre requerido").max(120),
  descripcion: z.string().trim().max(500).default(""),
  categoryId: z.number().int().positive(),
  precioCents: z.number().int().min(0).max(10_000_000),
  imagenUrl: urlOrNull.optional(),
  imagenRecorteUrl: urlOrNull.optional(),
  activo: z.boolean().default(true),
  destacado: z.boolean().default(false),
  recipe: recipeSchema.default([]),
});

export async function POST(req: Request) {
  const auth = await requireApi("catalog:write");
  if (auth.error) return auth.error;
  const p = await parseBody(req, createSchema);
  if (p.error) return p.error;
  const d = p.data;
  const db = getDb();
  const [cat] = await db.select().from(categories).where(eq(categories.id, d.categoryId));
  if (!cat) return NextResponse.json({ error: "Categoría no existe" }, { status: 400 });
  if (d.recipe.length) {
    const found = await db.select({ id: insumos.id }).from(insumos).where(inArray(insumos.id, d.recipe.map((r) => r.insumoId)));
    if (found.length !== d.recipe.length) return NextResponse.json({ error: "Insumo de receta no existe" }, { status: 400 });
  }
  const now = new Date();
  const [row] = await db
    .insert(products)
    .values({ categoryId: d.categoryId, nombre: d.nombre, descripcion: d.descripcion, precioCents: d.precioCents, imagenUrl: d.imagenUrl ?? null, imagenRecorteUrl: d.imagenRecorteUrl ?? null, activo: d.activo, destacado: d.destacado, createdAt: now, updatedAt: now })
    .returning();
  if (d.recipe.length) {
    try {
      await db.insert(recipeItems).values(d.recipe.map((r) => ({ productId: row.id, insumoId: r.insumoId, cantidad: r.cantidad })));
    } catch {
      await db.delete(products).where(eq(products.id, row.id));
      return NextResponse.json({ error: "No se pudo guardar la receta" }, { status: 400 });
    }
  }
  revalidateStore("/panel/catalogo");
  return NextResponse.json(row, { status: 201 });
}
