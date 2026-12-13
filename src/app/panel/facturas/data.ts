import { and, desc, eq, like, or, sql, type SQL } from "drizzle-orm";
import type { DB } from "@/db/client";
import * as s from "@/db/schema";

export const PAGE_SIZE = 20;

export type InvoiceRow = {
  id: string;
  numero: number;
  clienteNombre: string;
  clienteIdentificacion: string;
  metodoPago: "efectivo" | "tarjeta" | "transferencia";
  estado: "emitida" | "anulada";
  totalCents: number;
  turno: number;
  createdAt: number;
};

export async function listInvoices(db: DB, p: { q?: string; estado?: string; page: number }) {
  const conds: SQL[] = [];
  const q = (p.q ?? "").trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    const parts: SQL[] = [like(s.invoices.clienteNombre, `%${q}%`), like(s.invoices.clienteIdentificacion, `%${q}%`)];
    if (digits && /^[\d\s-]+$/.test(q)) parts.push(eq(s.invoices.numero, Number(digits.slice(-9))));
    conds.push(or(...parts)!);
  }
  if (p.estado === "emitida" || p.estado === "anulada") conds.push(eq(s.invoices.estado, p.estado));
  const where = conds.length ? and(...conds) : undefined;

  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(s.invoices).where(where);
  const rows = await db
    .select({
      id: s.invoices.id,
      numero: s.invoices.numero,
      clienteNombre: s.invoices.clienteNombre,
      clienteIdentificacion: s.invoices.clienteIdentificacion,
      metodoPago: s.invoices.metodoPago,
      estado: s.invoices.estado,
      totalCents: s.sales.totalCents,
      turno: s.sales.turno,
      createdAt: s.invoices.createdAt,
    })
    .from(s.invoices)
    .innerJoin(s.sales, eq(s.sales.id, s.invoices.saleId))
    .where(where)
    .orderBy(desc(s.invoices.createdAt), desc(s.invoices.numero))
    .limit(PAGE_SIZE)
    .offset((Math.max(1, p.page) - 1) * PAGE_SIZE);
  return {
    items: rows.map((r) => ({ ...r, createdAt: r.createdAt.getTime() })) as InvoiceRow[],
    total: Number(n),
    page: Math.max(1, p.page),
    pageSize: PAGE_SIZE,
  };
}

export async function getInvoiceDetail(db: DB, id: string) {
  const [inv] = await db.select().from(s.invoices).where(eq(s.invoices.id, id));
  if (!inv) return null;
  const [sale] = await db.select().from(s.sales).where(eq(s.sales.id, inv.saleId));
  if (!sale) return null;
  const items = await db.select().from(s.saleItems).where(eq(s.saleItems.saleId, sale.id)).orderBy(s.saleItems.id);
  const [payment] = await db
    .select()
    .from(s.paymentAttempts)
    .where(and(eq(s.paymentAttempts.saleId, sale.id), eq(s.paymentAttempts.estado, "aprobado")));
  const [cashier] = await db.select({ nombre: s.users.nombre }).from(s.users).where(eq(s.users.id, sale.userId));
  let voidedBy: string | null = null;
  if (inv.anuladaPor) {
    const [u] = await db.select({ nombre: s.users.nombre }).from(s.users).where(eq(s.users.id, inv.anuladaPor));
    voidedBy = u?.nombre ?? null;
  }
  return { invoice: inv, sale, items, payment: payment ?? null, cajero: cashier?.nombre ?? null, anuladaPorNombre: voidedBy };
}
