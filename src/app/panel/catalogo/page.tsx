import { asc } from "drizzle-orm";
import { getDb } from "@/db/client";
import { categories, insumos, products, recipeItems } from "@/db/schema";
import { getSession } from "@/server/session";
import { can } from "@/server/permissions";
import { CatalogClient, type ProductRow } from "./catalog-client";

export const dynamic = "force-dynamic";

export default async function CatalogoPage() {
  const session = await getSession();
  if (!session) return null;
  const db = getDb();
  const [cats, ins, prods, rec] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.orden), asc(categories.id)),
    db.select().from(insumos).orderBy(asc(insumos.nombre)),
    db.select().from(products).orderBy(asc(products.nombre)),
    db.select().from(recipeItems),
  ]);
  const rows: ProductRow[] = prods.map((p) => ({
    id: p.id,
    categoryId: p.categoryId,
    nombre: p.nombre,
    descripcion: p.descripcion,
    precioCents: p.precioCents,
    imagenUrl: p.imagenUrl,
    imagenRecorteUrl: p.imagenRecorteUrl,
    activo: p.activo,
    destacado: p.destacado,
    recipe: rec.filter((r) => r.productId === p.id).map((r) => ({ insumoId: r.insumoId, cantidad: r.cantidad })),
  }));
  return (
    <CatalogClient
      products={rows}
      categories={cats.map((c) => ({ id: c.id, nombre: c.nombre }))}
      insumos={ins.map((i) => ({ id: i.id, nombre: i.nombre, unidad: i.unidad }))}
      canEdit={can(session.rol, "catalog:write")}
    />
  );
}
