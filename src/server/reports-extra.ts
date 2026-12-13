import { and, eq, gte, lt } from "drizzle-orm";
import type { DB } from "@/db/client";
import * as s from "@/db/schema";
import { localDayRange } from "@/domain/dates";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Total vendido (pagadas) por cada uno de los últimos 7 días de Ecuador, del más antiguo al de hoy. */
export async function getLast7Days(db: DB, now: Date = new Date()) {
  const { start, end } = localDayRange(now);
  const first = new Date(start.getTime() - 6 * DAY_MS);
  const rows = await db
    .select({ createdAt: s.sales.createdAt, totalCents: s.sales.totalCents })
    .from(s.sales)
    .where(and(gte(s.sales.createdAt, first), lt(s.sales.createdAt, end), eq(s.sales.estado, "pagada")));
  const days = Array.from({ length: 7 }, (_, i) => ({
    /** Medianoche local (instante UTC) del día. */
    dayStart: new Date(first.getTime() + i * DAY_MS).toISOString(),
    totalCents: 0,
    count: 0,
  }));
  for (const r of rows) {
    const idx = Math.floor((r.createdAt.getTime() - first.getTime()) / DAY_MS);
    if (idx >= 0 && idx < 7) {
      days[idx].totalCents += r.totalCents;
      days[idx].count += 1;
    }
  }
  return days;
}
