import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { insumos, stockMovements, users } from "@/db/schema";
import { requireApi } from "@/server/session";

export const dynamic = "force-dynamic";

const TIPOS = ["ingreso", "salida_venta", "entrada_anulacion", "ajuste"] as const;

export async function GET(req: Request) {
  const auth = await requireApi("inventory:read");
  if (auth.error) return auth.error;
  const sp = new URL(req.url).searchParams;
  const conds = [];
  const insumoId = Number(sp.get("insumoId"));
  if (sp.get("insumoId") && Number.isInteger(insumoId) && insumoId > 0) conds.push(eq(stockMovements.insumoId, insumoId));
  const tipo = sp.get("tipo");
  if (tipo) {
    if (!(TIPOS as readonly string[]).includes(tipo)) return NextResponse.json({ error: "Tipo inválido" }, { status: 400 });
    conds.push(eq(stockMovements.tipo, tipo as (typeof TIPOS)[number]));
  }
  const rows = await getDb()
    .select({
      id: stockMovements.id,
      insumoId: stockMovements.insumoId,
      insumoNombre: insumos.nombre,
      unidad: insumos.unidad,
      tipo: stockMovements.tipo,
      cantidad: stockMovements.cantidad,
      saleId: stockMovements.saleId,
      nota: stockMovements.nota,
      userNombre: users.nombre,
      createdAt: stockMovements.createdAt,
    })
    .from(stockMovements)
    .innerJoin(insumos, eq(stockMovements.insumoId, insumos.id))
    .leftJoin(users, eq(stockMovements.userId, users.id))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(stockMovements.createdAt), desc(stockMovements.id))
    .limit(100);
  return NextResponse.json(rows);
}
