import { and, asc, eq } from "drizzle-orm";
import type { DB } from "@/db/client";
import { categories, products, promotions } from "@/db/schema";
import { getAllSettings, getIvaRateBp } from "@/server/settings";

export type PublicProduct = {
  id: number;
  categoryId: number;
  nombre: string;
  descripcion: string;
  precioCents: number;
  imagenUrl: string | null;
  imagenRecorteUrl: string | null;
  destacado: boolean;
};
export type PublicCategory = {
  id: number;
  nombre: string;
  slug: string;
  tipo: "sabor" | "cono" | "copa" | "topping" | "bebida" | "otro";
  products: PublicProduct[];
};
export type PublicPromotion = {
  id: number;
  titulo: string;
  descripcion: string;
  imagenUrl: string | null;
  etiqueta: string | null;
};
export type PublicData = {
  categories: PublicCategory[];
  featured: PublicProduct[];
  flavors: PublicProduct[];
  promotions: PublicPromotion[];
  settings: Record<string, string>;
  ivaRateBp: number;
};

/** Todo lo que necesita el sitio público; solo registros activos. */
export async function getPublicData(db: DB): Promise<PublicData> {
  const [cats, prods, promos, settings, ivaRateBp] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.orden), asc(categories.id)),
    db
      .select({
        id: products.id,
        categoryId: products.categoryId,
        nombre: products.nombre,
        descripcion: products.descripcion,
        precioCents: products.precioCents,
        imagenUrl: products.imagenUrl,
        imagenRecorteUrl: products.imagenRecorteUrl,
        destacado: products.destacado,
      })
      .from(products)
      .where(eq(products.activo, true))
      .orderBy(asc(products.id)),
    db
      .select()
      .from(promotions)
      .where(and(eq(promotions.activa, true)))
      .orderBy(asc(promotions.orden), asc(promotions.id)),
    getAllSettings(db),
    getIvaRateBp(db),
  ]);

  const result: PublicCategory[] = cats
    .map((c) => ({
      id: c.id,
      nombre: c.nombre,
      slug: c.slug,
      tipo: c.tipo,
      products: prods.filter((p) => p.categoryId === c.id),
    }))
    .filter((c) => c.products.length > 0);

  return {
    categories: result,
    featured: result.flatMap((c) => c.products).filter((p) => p.destacado),
    // Los sabores de color intenso abren la escena: el goteo celeste de la portada contrasta sobre ellos.
    flavors: result
      .filter((c) => c.tipo === "sabor")
      .flatMap((c) => c.products)
      .sort((a, b) => flavorRank(a.nombre) - flavorRank(b.nombre)),
    promotions: promos.map((p) => ({
      id: p.id,
      titulo: p.titulo,
      descripcion: p.descripcion,
      imagenUrl: p.imagenUrl,
      etiqueta: p.etiqueta,
    })),
    settings,
    ivaRateBp,
  };
}

const FLAVOR_ORDER = ["mora", "maracuy", "chocolate", "coco", "fresa", "naranjilla", "ron", "vainilla"];
function flavorRank(nombre: string): number {
  const n = nombre.toLowerCase();
  const i = FLAVOR_ORDER.findIndex((k) => n.includes(k));
  return i === -1 ? FLAVOR_ORDER.length : i;
}
