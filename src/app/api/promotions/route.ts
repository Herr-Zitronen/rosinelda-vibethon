import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { promotions } from "@/db/schema";
import { requireApi } from "@/server/session";
import { parseBody } from "@/lib/api";
import { revalidateStore, urlOrNull } from "../products/helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireApi("promotions:write");
  if (auth.error) return auth.error;
  return NextResponse.json(await getDb().select().from(promotions).orderBy(asc(promotions.orden), asc(promotions.id)));
}

const promoSchema = z.object({
  titulo: z.string().trim().min(1, "Título requerido").max(120),
  descripcion: z.string().trim().max(500).default(""),
  etiqueta: z.string().trim().max(40).nullable().optional(),
  imagenUrl: urlOrNull.optional(),
  productId: z.number().int().positive().nullable().optional(),
  activa: z.boolean().default(true),
  orden: z.number().int().min(0).max(9999).default(0),
});

export async function POST(req: Request) {
  const auth = await requireApi("promotions:write");
  if (auth.error) return auth.error;
  const p = await parseBody(req, promoSchema);
  if (p.error) return p.error;
  const d = p.data;
  try {
    const [row] = await getDb()
      .insert(promotions)
      .values({ ...d, etiqueta: d.etiqueta || null, imagenUrl: d.imagenUrl ?? null, productId: d.productId ?? null, createdAt: new Date() })
      .returning();
    revalidateStore("/panel/promociones");
    return NextResponse.json(row, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Producto asociado no existe" }, { status: 400 });
  }
}
