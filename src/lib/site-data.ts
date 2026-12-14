import { cache } from "react";
import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { getDb, type DB } from "@/db/client";
import { insumos, products, recipeItems, saleItems, sales, categories } from "@/db/schema";
import { localDayRange } from "@/domain/dates";
import { computeConsumption, findShortages, type RecipeLine } from "@/domain/stock";
import { getPublicData, type PublicData, type PublicProduct } from "@/server/public";

export type SiteProduct = PublicProduct & { agotado?: boolean };
export type SiteData = Omit<PublicData, "categories" | "featured" | "flavors"> & {
  categories: (Omit<PublicData["categories"][number], "products"> & { products: SiteProduct[] })[];
  featured: SiteProduct[];
  flavors: SiteProduct[];
  /** Año de fundación guardado en settings.fundacion; null si falta o es inválido. */
  fundacion: number | null;
  /** Sabor más vendido hoy (o un destacado como respaldo); null si no hay datos. */
  heladoDelDia: { id: number; nombre: string } | null;
};

/** Ids de productos con receta cuyo insumo no alcanza para 1 unidad (solo lectura). */
async function soldOutIds(db: DB): Promise<Set<number>> {
  const [recipeRows, stockRows] = await Promise.all([
    db.select({ productId: recipeItems.productId, insumoId: recipeItems.insumoId, quantity: recipeItems.cantidad }).from(recipeItems),
    db.select({ id: insumos.id, stock: insumos.stock }).from(insumos),
  ]);
  const recipes = new Map<number, RecipeLine[]>();
  for (const r of recipeRows) recipes.set(r.productId, [...(recipes.get(r.productId) ?? []), { insumoId: r.insumoId, quantity: r.quantity }]);
  const stock = new Map(stockRows.map((r) => [r.id, r.stock]));
  const out = new Set<number>();
  for (const productId of recipes.keys()) {
    if (findShortages(computeConsumption([{ productId, quantity: 1 }], recipes), stock).length > 0) out.add(productId);
  }
  return out;
}

/** Sabor más vendido hoy (misma lógica de ventas pagadas que el tablero). */
async function topFlavorToday(db: DB): Promise<{ id: number; nombre: string } | null> {
  const { start, end } = localDayRange();
  const [row] = await db
    .select({ id: products.id, nombre: products.nombre, cantidad: sql<number>`sum(${saleItems.cantidad})` })
    .from(saleItems)
    .innerJoin(sales, eq(sales.id, saleItems.saleId))
    .innerJoin(products, eq(products.id, saleItems.productId))
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .where(and(gte(sales.createdAt, start), lt(sales.createdAt, end), eq(sales.estado, "pagada"), eq(categories.tipo, "sabor"), eq(products.activo, true)))
    .groupBy(products.id)
    .orderBy(desc(sql`sum(${saleItems.cantidad})`))
    .limit(1);
  return row ? { id: row.id, nombre: row.nombre } : null;
}

/** Año de fundación válido (4 dígitos) o null: sin la clave, el año simplemente no se muestra. */
export function parseFundacion(v: string | undefined): number | null {
  const n = Number((v ?? "").trim());
  return /^\d{4}$/.test((v ?? "").trim()) && n <= new Date().getFullYear() ? n : null;
}

async function load(): Promise<SiteData> {
  const db = getDb();
  const [data, out, top] = await Promise.all([getPublicData(db), soldOutIds(db), topFlavorToday(db)]);
  const mark = (p: PublicProduct): SiteProduct => (out.has(p.id) ? { ...p, agotado: true } : p);
  const cats = data.categories.map((c) => ({ ...c, products: c.products.map(mark) }));
  const fallback = data.flavors.find((p) => p.destacado && !out.has(p.id)) ?? data.flavors.find((p) => !out.has(p.id));
  return {
    ...data,
    categories: cats,
    featured: data.featured.map(mark),
    flavors: data.flavors.map(mark),
    fundacion: parseFundacion(data.settings.fundacion),
    heladoDelDia: top ?? (fallback ? { id: fallback.id, nombre: fallback.nombre } : null),
  };
}

/** Datos públicos, compartidos por layout y página dentro de una misma petición. */
export const getSiteData = cache(load);
