import { and, desc, eq, gte, lt, sql, lte } from "drizzle-orm";
import type { DB } from "@/db/client";
import * as s from "@/db/schema";
import { localDayRange, localHour } from "@/domain/dates";

export async function getDashboard(db: DB, now: Date = new Date()) {
  const { start, end } = localDayRange(now);
  const todayPaid = and(gte(s.sales.createdAt, start), lt(s.sales.createdAt, end), eq(s.sales.estado, "pagada"));

  const [today] = await db
    .select({
      salesCount: sql<number>`count(*)`,
      totalCents: sql<number>`coalesce(sum(${s.sales.totalCents}), 0)`,
      ivaCents: sql<number>`coalesce(sum(${s.sales.ivaCents}), 0)`,
    })
    .from(s.sales)
    .where(todayPaid);

  const byPaymentMethod = await db
    .select({
      metodo: s.paymentAttempts.metodo,
      totalCents: sql<number>`sum(${s.paymentAttempts.montoCents})`,
      count: sql<number>`count(*)`,
    })
    .from(s.paymentAttempts)
    .innerJoin(s.sales, eq(s.sales.id, s.paymentAttempts.saleId))
    .where(and(todayPaid, eq(s.paymentAttempts.estado, "aprobado")))
    .groupBy(s.paymentAttempts.metodo);

  const [rejected] = await db
    .select({ count: sql<number>`count(*)` })
    .from(s.paymentAttempts)
    .where(and(eq(s.paymentAttempts.estado, "rechazado"), gte(s.paymentAttempts.createdAt, start), lt(s.paymentAttempts.createdAt, end)));

  const topProducts = await db
    .select({
      productId: s.saleItems.productId,
      nombre: s.products.nombre,
      cantidad: sql<number>`sum(${s.saleItems.cantidad})`,
      totalCents: sql<number>`sum(${s.saleItems.totalCents})`,
    })
    .from(s.saleItems)
    .innerJoin(s.sales, eq(s.sales.id, s.saleItems.saleId))
    .innerJoin(s.products, eq(s.products.id, s.saleItems.productId))
    .where(todayPaid)
    .groupBy(s.saleItems.productId)
    .orderBy(desc(sql`sum(${s.saleItems.cantidad})`))
    .limit(5);

  const lowStock = await db
    .select()
    .from(s.insumos)
    .where(lte(s.insumos.stock, s.insumos.stockMinimo))
    .orderBy(sql`cast(${s.insumos.stock} as real) / max(${s.insumos.stockMinimo}, 1)`);

  // Helado del día: sabor más vendido en los últimos 7 días; también los menos vendidos para promocionar.
  const weekAgo = new Date(start.getTime() - 6 * 24 * 60 * 60 * 1000);
  const flavorSales = await db
    .select({
      productId: s.products.id,
      nombre: s.products.nombre,
      imagenUrl: s.products.imagenUrl,
      cantidad: sql<number>`coalesce(sum(case when ${s.sales.estado} = 'pagada' and ${s.sales.createdAt} >= ${weekAgo.getTime()} then ${s.saleItems.cantidad} end), 0)`,
    })
    .from(s.products)
    .innerJoin(s.categories, eq(s.categories.id, s.products.categoryId))
    .leftJoin(s.saleItems, eq(s.saleItems.productId, s.products.id))
    .leftJoin(s.sales, eq(s.sales.id, s.saleItems.saleId))
    .where(and(eq(s.categories.tipo, "sabor"), eq(s.products.activo, true)))
    .groupBy(s.products.id)
    .orderBy(desc(sql`4`));
  const heladoDelDia = flavorSales[0] && flavorSales[0].cantidad > 0 ? flavorSales[0] : null;
  const slowFlavors = [...flavorSales].reverse().slice(0, 3);

  const todaySales = await db
    .select({ createdAt: s.sales.createdAt, totalCents: s.sales.totalCents })
    .from(s.sales)
    .where(todayPaid);
  const byHour = Array.from({ length: 24 }, (_, h) => ({ hour: h, totalCents: 0, count: 0 }));
  for (const row of todaySales) {
    const h = localHour(row.createdAt);
    byHour[h].totalCents += row.totalCents;
    byHour[h].count += 1;
  }

  return {
    today: { salesCount: Number(today.salesCount), totalCents: Number(today.totalCents), ivaCents: Number(today.ivaCents) },
    rejectedPayments: Number(rejected.count),
    byPaymentMethod: byPaymentMethod.map((r) => ({ metodo: r.metodo, totalCents: Number(r.totalCents), count: Number(r.count) })),
    topProducts: topProducts.map((r) => ({ ...r, cantidad: Number(r.cantidad), totalCents: Number(r.totalCents) })),
    lowStock,
    heladoDelDia,
    slowFlavors,
    byHour,
  };
}
