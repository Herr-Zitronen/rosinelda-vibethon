import { revalidatePath } from "next/cache";
import { z } from "zod";

export function revalidateStore(...extra: string[]) {
  revalidatePath("/");
  revalidatePath("/panel/pos");
  for (const p of extra) revalidatePath(p);
}

export const recipeSchema = z
  .array(z.object({ insumoId: z.number().int().positive(), cantidad: z.number().int().positive("La cantidad debe ser mayor a 0") }))
  .max(40)
  .refine((r) => new Set(r.map((x) => x.insumoId)).size === r.length, "Insumo repetido en la receta");

export const urlOrNull = z.string().url().max(500).nullable();

export function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}
