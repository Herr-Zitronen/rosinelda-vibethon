import { z } from "zod";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import type { DB } from "@/db/client";
import * as s from "@/db/schema";
import { computeTotals, type Totals } from "@/domain/pricing";
import { evaluatePayment, type PaymentResult } from "@/domain/payment";
import { computeConsumption, findShortages, type Shortage } from "@/domain/stock";
import { localDayRange } from "@/domain/dates";
import { getIvaRateBp } from "./settings";

export const checkoutSchema = z.object({
  items: z
    .array(z.object({ productId: z.number().int().positive(), quantity: z.number().int().positive().max(99) }))
    .min(1, "El pedido está vacío"),
  discount: z
    .object({ type: z.enum(["percent", "fixed"]), value: z.number().int().nonnegative() })
    .nullish(),
  customer: z
    .object({
      identificacion: z.string().trim().regex(/^\d{10}(\d{3})?$/, "Cédula (10) o RUC (13) dígitos"),
      nombre: z.string().trim().min(2).max(120),
      email: z.string().trim().email().optional().or(z.literal("")),
    })
    .nullish(),
  payment: z.discriminatedUnion("method", [
    z.object({ method: z.literal("efectivo"), receivedCents: z.number().int().nonnegative() }),
    z.object({ method: z.literal("tarjeta"), cardNumber: z.string().max(30) }),
    z.object({ method: z.literal("transferencia"), reference: z.string().max(30) }),
  ]),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export type CheckoutResult =
  | {
      ok: true;
      saleId: string;
      invoiceId: string;
      invoiceNumber: number;
      turno: number;
      totals: Totals;
      payment: PaymentResult;
    }
  | { ok: false; code: "INVALID"; message: string }
  | { ok: false; code: "PRODUCT_UNAVAILABLE"; message: string; productIds: number[] }
  | { ok: false; code: "INSUFFICIENT_STOCK"; message: string; shortages: (Shortage & { nombre: string; unidad: string })[] }
  | { ok: false; code: "PAYMENT_REJECTED"; message: string; payment: PaymentResult; attemptId: string };

/**
 * Única ruta de escritura de ventas.
 * 1) Valida y vuelve a cotizar contra la BD (nunca confía en precios del cliente).
 * 2) Verifica stock según recetas.
 * 3) Evalúa el pago simulado. Rechazado => solo se guarda el intento.
 * 4) Aprobado => UN batch atómico (libSQL): venta + detalle + pago + factura + movimientos + stock.
 *    Si cualquier sentencia falla (p. ej. CHECK stock >= 0 por carrera), no se guarda nada.
 */
export async function checkout(
  db: DB,
  args: { input: unknown; userId: number; now?: Date },
): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(args.input);
  if (!parsed.success) {
    return { ok: false, code: "INVALID", message: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const input = parsed.data;
  const now = args.now ?? new Date();

  // Agrupa cantidades repetidas del mismo producto
  const qty = new Map<number, number>();
  for (const it of input.items) qty.set(it.productId, (qty.get(it.productId) ?? 0) + it.quantity);
  const productIds = [...qty.keys()];

  const prods = await db.select().from(s.products).where(inArray(s.products.id, productIds));
  const unavailable = productIds.filter((id) => !prods.find((p) => p.id === id && p.activo));
  if (unavailable.length) {
    return { ok: false, code: "PRODUCT_UNAVAILABLE", message: "Hay productos inactivos o inexistentes en el pedido", productIds: unavailable };
  }

  const ivaRateBp = await getIvaRateBp(db);
  const lines = productIds.map((id) => {
    const p = prods.find((x) => x.id === id)!;
    return { product: p, unitPriceCents: p.precioCents, quantity: qty.get(id)! };
  });
  let totals: Totals;
  try {
    totals = computeTotals(lines, { ivaRateBp, discount: input.discount ?? null });
  } catch (e) {
    return { ok: false, code: "INVALID", message: (e as Error).message };
  }

  // Stock según recetas
  const recipeRows = await db.select().from(s.recipeItems).where(inArray(s.recipeItems.productId, productIds));
  const recipes = new Map<number, { insumoId: number; quantity: number }[]>();
  for (const r of recipeRows) {
    const arr = recipes.get(r.productId) ?? [];
    arr.push({ insumoId: r.insumoId, quantity: r.cantidad });
    recipes.set(r.productId, arr);
  }
  const consumption = computeConsumption(
    lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
    recipes,
  );
  const insumoIds = [...consumption.keys()];
  const insumoRows = insumoIds.length
    ? await db.select().from(s.insumos).where(inArray(s.insumos.id, insumoIds))
    : [];
  const shortages = findShortages(consumption, new Map(insumoRows.map((i) => [i.id, i.stock])));
  if (shortages.length) {
    return {
      ok: false,
      code: "INSUFFICIENT_STOCK",
      message: "Stock insuficiente: " + shortages.map((x) => insumoRows.find((i) => i.id === x.insumoId)?.nombre ?? x.insumoId).join(", "),
      shortages: shortages.map((x) => {
        const ins = insumoRows.find((i) => i.id === x.insumoId);
        return { ...x, nombre: ins?.nombre ?? "?", unidad: ins?.unidad ?? "" };
      }),
    };
  }

  // Pago simulado
  const payment = evaluatePayment({ ...input.payment, amountCents: totals.totalCents } as Parameters<typeof evaluatePayment>[0]);
  const attemptId = randomUUID();
  const attemptRow = {
    id: attemptId,
    userId: args.userId,
    metodo: payment.method,
    montoCents: totals.totalCents,
    recibidoCents: payment.receivedCents ?? null,
    vueltoCents: payment.changeCents ?? null,
    tarjetaLast4: payment.cardLast4 ?? null,
    referencia: payment.reference ?? null,
    motivo: payment.reason ?? null,
    createdAt: now,
  };
  if (payment.status === "rechazado") {
    await db.insert(s.paymentAttempts).values({ ...attemptRow, estado: "rechazado", saleId: null });
    return { ok: false, code: "PAYMENT_REJECTED", message: payment.reason ?? "Pago rechazado", payment, attemptId };
  }

  // Venta atómica
  const saleId = randomUUID();
  const invoiceId = randomUUID();
  const { start } = localDayRange(now);
  const customer = input.customer ?? null;

  const stmts = [
    db
      .insert(s.counters)
      .values({ name: "invoice", value: 1 })
      .onConflictDoUpdate({ target: s.counters.name, set: { value: sql`${s.counters.value} + 1` } }),
    ...(customer
      ? [
          db
            .insert(s.customers)
            .values({ identificacion: customer.identificacion, nombre: customer.nombre, email: customer.email || null, createdAt: now })
            .onConflictDoUpdate({ target: s.customers.identificacion, set: { nombre: customer.nombre } }),
        ]
      : []),
    db.insert(s.sales).values({
      id: saleId,
      userId: args.userId,
      customerId: customer
        ? sql`(select id from customers where identificacion = ${customer.identificacion})`
        : null,
      subtotalCents: totals.subtotalCents,
      descuentoCents: totals.discountCents,
      baseCents: totals.baseCents,
      ivaRateBp: totals.ivaRateBp,
      ivaCents: totals.ivaCents,
      totalCents: totals.totalCents,
      turno: sql`(select count(*) from sales where created_at >= ${start.getTime()}) % 99 + 1`,
      createdAt: now,
    }),
    db.insert(s.saleItems).values(
      lines.map((l, i) => ({
        saleId,
        productId: l.product.id,
        nombreSnapshot: l.product.nombre,
        precioUnitCents: l.unitPriceCents,
        cantidad: l.quantity,
        totalCents: totals.lines[i].totalCents,
      })),
    ),
    db.insert(s.paymentAttempts).values({ ...attemptRow, estado: "aprobado", saleId }),
    db.insert(s.invoices).values({
      id: invoiceId,
      numero: sql`(select value from counters where name = 'invoice')`,
      saleId,
      clienteIdentificacion: customer?.identificacion ?? "9999999999999",
      clienteNombre: customer?.nombre ?? "Consumidor final",
      metodoPago: payment.method,
      createdAt: now,
    }),
    ...[...consumption].flatMap(([insumoId, cantidad]) => [
      db
        .update(s.insumos)
        .set({ stock: sql`${s.insumos.stock} - ${cantidad}` })
        .where(eq(s.insumos.id, insumoId)),
      db.insert(s.stockMovements).values({
        insumoId,
        tipo: "salida_venta" as const,
        cantidad: -cantidad,
        saleId,
        userId: args.userId,
        nota: "Venta",
        createdAt: now,
      }),
    ]),
  ];

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await db.batch(stmts as any);
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    if (/CHECK constraint failed: insumos_stock_chk/i.test(msg)) {
      await db.insert(s.paymentAttempts).values({ ...attemptRow, id: randomUUID(), estado: "rechazado", saleId: null, motivo: "Venta revertida: stock insuficiente" });
      return { ok: false, code: "INSUFFICIENT_STOCK", message: "El stock cambió mientras se cobraba. Intenta de nuevo.", shortages: [] };
    }
    throw e;
  }

  const [inv] = await db.select({ numero: s.invoices.numero }).from(s.invoices).where(eq(s.invoices.id, invoiceId));
  const [sale] = await db.select({ turno: s.sales.turno }).from(s.sales).where(and(eq(s.sales.id, saleId), gte(s.sales.createdAt, start)));
  return { ok: true, saleId, invoiceId, invoiceNumber: inv.numero, turno: sale?.turno ?? 0, totals, payment };
}
