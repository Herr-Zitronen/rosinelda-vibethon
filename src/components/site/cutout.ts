import type { PublicProduct } from "@/server/public";

/** Recorte sin fondo del producto, si existe (versión utilizable desde server components). */
export function cutoutOf(p: PublicProduct): string | null {
  return p.imagenRecorteUrl ?? null;
}
