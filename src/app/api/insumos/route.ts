import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { insumos } from "@/db/schema";
import { requireApi } from "@/server/session";
import { parseBody } from "@/lib/api";
import { revalidateStore } from "../products/helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireApi("inventory:read");
  if (auth.error) return auth.error;
  return NextResponse.json(await getDb().select().from(insumos).orderBy(asc(insumos.nombre)));
}

const createSchema = z.object({
  nombre: z.string().trim().min(1, "Nombre requerido").max(80),
  unidad: z.enum(["g", "ml", "u"]),
  stock: z.number().int().min(0).default(0),
  stockMinimo: z.number().int().min(0).default(0),
  costoCents: z.number().int().min(0).default(0),
});

export async function POST(req: Request) {
  const auth = await requireApi("inventory:write");
  if (auth.error) return auth.error;
  const p = await parseBody(req, createSchema);
  if (p.error) return p.error;
  try {
    const [row] = await getDb().insert(insumos).values(p.data).returning();
    revalidateStore("/panel/inventario");
    return NextResponse.json(row, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Ya existe un insumo con ese nombre" }, { status: 409 });
  }
}
