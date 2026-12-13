import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as s from "@/db/schema";
import { getIvaRateBp } from "@/server/settings";
import { PosClient, type PosCategory, type PosProduct } from "./pos-client";

export const dynamic = "force-dynamic";

export default async function PosPage() {
  const db = getDb();
  const [rows, recipeRows, insumoRows, ivaRateBp] = await Promise.all([
    db
      .select({
        id: s.products.id,
        nombre: s.products.nombre,
        precioCents: s.products.precioCents,
        imagenUrl: s.products.imagenUrl,
        categoryId: s.products.categoryId,
        catNombre: s.categories.nombre,
        catOrden: s.categories.orden,
      })
      .from(s.products)
      .innerJoin(s.categories, eq(s.products.categoryId, s.categories.id))
      .where(eq(s.products.activo, true))
      .orderBy(asc(s.categories.orden), asc(s.products.nombre)),
    db.select().from(s.recipeItems),
    db.select({ id: s.insumos.id, stock: s.insumos.stock }).from(s.insumos),
    getIvaRateBp(db),
  ]);

  const stock = new Map(insumoRows.map((i) => [i.id, i.stock]));
  const recipes = new Map<number, { insumoId: number; cantidad: number }[]>();
  for (const r of recipeRows) {
    const a = recipes.get(r.productId) ?? [];
    a.push({ insumoId: r.insumoId, cantidad: r.cantidad });
    recipes.set(r.productId, a);
  }

  const products: PosProduct[] = rows.map((p) => {
    const rec = recipes.get(p.id) ?? [];
    const maxQty = rec.length
      ? Math.max(0, Math.min(...rec.map((r) => Math.floor((stock.get(r.insumoId) ?? 0) / r.cantidad))))
      : 99;
    return {
      id: p.id,
      nombre: p.nombre,
      precioCents: p.precioCents,
      imagenUrl: p.imagenUrl,
      categoryId: p.categoryId,
      maxQty: Math.min(99, maxQty),
    };
  });

  const categories: PosCategory[] = [];
  for (const r of rows) {
    if (!categories.some((c) => c.id === r.categoryId)) categories.push({ id: r.categoryId, nombre: r.catNombre });
  }

  return <PosClient products={products} categories={categories} ivaRateBp={ivaRateBp} />;
}
