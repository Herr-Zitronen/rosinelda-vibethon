import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { eq } from "drizzle-orm";
import * as s from "@/db/schema";
import { checkout } from "@/server/checkout";
import { makeTestDb, seedFixture, NOW } from "./helpers";
import type { DB } from "@/db/client";

let db: DB; let cleanup: () => void; let f: Awaited<ReturnType<typeof seedFixture>>;
beforeEach(async () => { ({ db, cleanup } = await makeTestDb()); f = await seedFixture(db); });
afterEach(() => cleanup());

const cash = (receivedCents: number) => ({ method: "efectivo" as const, receivedCents });

describe("checkout", () => {
  it("approved sale persists sale, items, payment, invoice, movements and decrements stock", async () => {
    const r = await checkout(db, {
      userId: f.cajero.id, now: NOW,
      input: { items: [{ productId: f.copa.id, quantity: 2 }], payment: cash(1000) },
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    // 2 x 3.50 = 7.00 ; IVA 1.05 ; total 8.05 ; vuelto 1.95
    expect(r.totals.totalCents).toBe(805);
    expect(r.payment.changeCents).toBe(195);
    expect(r.invoiceNumber).toBe(1);

    const [sale] = await db.select().from(s.sales).where(eq(s.sales.id, r.saleId));
    expect(sale.totalCents).toBe(805);
    expect(sale.ivaRateBp).toBe(1500);
    expect(await db.select().from(s.saleItems)).toHaveLength(1);
    const pays = await db.select().from(s.paymentAttempts);
    expect(pays).toHaveLength(1);
    expect(pays[0].estado).toBe("aprobado");
    const [inv] = await db.select().from(s.invoices);
    expect(inv.saleId).toBe(r.saleId);
    expect(inv.clienteNombre).toBe("Consumidor final");
    const [helado] = await db.select().from(s.insumos).where(eq(s.insumos.id, f.helado.id));
    expect(helado.stock).toBe(1000 - 300);
    const movs = await db.select().from(s.stockMovements);
    expect(movs.map((m) => m.cantidad).sort((a, b) => a - b)).toEqual([-300, -2]);
  });

  it("rejected card payment stores only the attempt: no sale, no invoice, stock untouched", async () => {
    const r = await checkout(db, {
      userId: f.cajero.id, now: NOW,
      input: { items: [{ productId: f.copa.id, quantity: 1 }], payment: { method: "tarjeta", cardNumber: "4111111111110000" } },
    });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.code).toBe("PAYMENT_REJECTED");
    expect(await db.select().from(s.sales)).toHaveLength(0);
    expect(await db.select().from(s.invoices)).toHaveLength(0);
    const pays = await db.select().from(s.paymentAttempts);
    expect(pays).toHaveLength(1);
    expect(pays[0].estado).toBe("rechazado");
    expect(pays[0].saleId).toBeNull();
    const [helado] = await db.select().from(s.insumos).where(eq(s.insumos.id, f.helado.id));
    expect(helado.stock).toBe(1000);
  });

  it("insufficient stock blocks the sale and writes nothing", async () => {
    const r = await checkout(db, {
      userId: f.cajero.id, now: NOW,
      input: { items: [{ productId: f.copa.id, quantity: 4 }], payment: cash(5000) }, // solo hay 3 copas desechables
    });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.code).toBe("INSUFFICIENT_STOCK");
    expect(await db.select().from(s.sales)).toHaveLength(0);
    expect(await db.select().from(s.paymentAttempts)).toHaveLength(0);
    expect(await db.select().from(s.stockMovements)).toHaveLength(0);
  });

  it("invoice numbers are sequential and never repeat", async () => {
    const nums: number[] = [];
    for (let i = 0; i < 3; i++) {
      const r = await checkout(db, { userId: f.cajero.id, now: NOW, input: { items: [{ productId: f.mora.id, quantity: 1 }], payment: cash(500) } });
      if (r.ok) nums.push(r.invoiceNumber);
    }
    expect(nums).toEqual([1, 2, 3]);
  });

  it("uses current DB price, not a client price (price change reflected immediately)", async () => {
    await db.update(s.products).set({ precioCents: 200 }).where(eq(s.products.id, f.mora.id));
    const r = await checkout(db, { userId: f.cajero.id, now: NOW, input: { items: [{ productId: f.mora.id, quantity: 1 }], payment: cash(500) } });
    expect(r.ok && r.totals.subtotalCents).toBe(200);
  });

  it("inactive products cannot be sold", async () => {
    await db.update(s.products).set({ activo: false }).where(eq(s.products.id, f.mora.id));
    const r = await checkout(db, { userId: f.cajero.id, now: NOW, input: { items: [{ productId: f.mora.id, quantity: 1 }], payment: cash(500) } });
    expect(r.ok).toBe(false);
  });

  it("applies discount and customer data to the invoice", async () => {
    const r = await checkout(db, {
      userId: f.cajero.id, now: NOW,
      input: {
        items: [{ productId: f.copa.id, quantity: 1 }],
        discount: { type: "percent", value: 10 },
        customer: { identificacion: "1002003004", nombre: "Ana Pérez" },
        payment: { method: "transferencia", reference: "PICH-778899" },
      },
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.totals.discountCents).toBe(35);
    const [inv] = await db.select().from(s.invoices);
    expect(inv.clienteNombre).toBe("Ana Pérez");
    expect(inv.metodoPago).toBe("transferencia");
    expect(await db.select().from(s.customers)).toHaveLength(1);
  });

  it("assigns a daily turn number", async () => {
    const a = await checkout(db, { userId: f.cajero.id, now: NOW, input: { items: [{ productId: f.mora.id, quantity: 1 }], payment: cash(500) } });
    const b = await checkout(db, { userId: f.cajero.id, now: NOW, input: { items: [{ productId: f.mora.id, quantity: 1 }], payment: cash(500) } });
    expect(a.ok && b.ok && [a.turno, b.turno]).toEqual([1, 2]);
  });
});
