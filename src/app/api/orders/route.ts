import { NextResponse } from "next/server";
import { and, eq, gte, lt, asc } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as s from "@/db/schema";
import { requireApi } from "@/server/session";
import { localDayRange } from "@/domain/dates";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireApi("sales:create");
  if (auth.error) return auth.error;
  try {
    const db = getDb();
    const { start, end } = localDayRange();
    const sales = await db
      .select()
      .from(s.sales)
      .where(and(eq(s.sales.estado, "pagada"), gte(s.sales.createdAt, start), lt(s.sales.createdAt, end)))
      .orderBy(asc(s.sales.createdAt));
    const items = await db
      .select({ saleId: s.saleItems.saleId, nombre: s.saleItems.nombreSnapshot, cantidad: s.saleItems.cantidad })
      .from(s.saleItems)
      .innerJoin(s.sales, eq(s.sales.id, s.saleItems.saleId))
      .where(and(eq(s.sales.estado, "pagada"), gte(s.sales.createdAt, start), lt(s.sales.createdAt, end)))
      .orderBy(asc(s.saleItems.id));
    const by = new Map<string, { nombre: string; cantidad: number }[]>();
    for (const i of items) (by.get(i.saleId) ?? by.set(i.saleId, []).get(i.saleId)!).push({ nombre: i.nombre, cantidad: i.cantidad });
    return NextResponse.json({
      orders: sales.map((x) => ({
        id: x.id,
        turno: x.turno,
        estadoPedido: x.estadoPedido,
        createdAt: x.createdAt.getTime(),
        items: by.get(x.id) ?? [],
      })),
      now: Date.now(),
    });
  } catch {
    return NextResponse.json({ error: "No se pudieron cargar los pedidos" }, { status: 500 });
  }
}
