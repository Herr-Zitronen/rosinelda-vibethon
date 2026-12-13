import { asc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { products, promotions } from "@/db/schema";
import { getSession } from "@/server/session";
import { can } from "@/server/permissions";
import { PromoClient } from "./promo-client";

export const dynamic = "force-dynamic";

export default async function PromocionesPage() {
  const session = await getSession();
  if (!session || !can(session.rol, "promotions:write")) redirect("/panel/pos");
  const db = getDb();
  const [promos, prods] = await Promise.all([
    db.select().from(promotions).orderBy(asc(promotions.orden), asc(promotions.id)),
    db.select({ id: products.id, nombre: products.nombre }).from(products).orderBy(asc(products.nombre)),
  ]);
  return <PromoClient promos={promos.map((p) => ({ id: p.id, titulo: p.titulo, descripcion: p.descripcion, imagenUrl: p.imagenUrl, etiqueta: p.etiqueta, productId: p.productId, activa: p.activa, orden: p.orden }))} products={prods} />;
}
