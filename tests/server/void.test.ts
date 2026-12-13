import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { eq } from "drizzle-orm";
import * as s from "@/db/schema";
import { checkout } from "@/server/checkout";
import { voidInvoice } from "@/server/void";
import { makeTestDb, seedFixture, NOW } from "./helpers";
import type { DB } from "@/db/client";

let db: DB; let cleanup: () => void; let f: Awaited<ReturnType<typeof seedFixture>>;
beforeEach(async () => { ({ db, cleanup } = await makeTestDb()); f = await seedFixture(db); });
afterEach(() => cleanup());

async function sell() {
  const r = await checkout(db, { userId: f.cajero.id, now: NOW, input: { items: [{ productId: f.copa.id, quantity: 2 }], payment: { method: "efectivo", receivedCents: 1000 } } });
  if (!r.ok) throw new Error("sale failed");
  return r;
}

describe("voidInvoice", () => {
  it("voids with reason and returns stock", async () => {
    const r = await sell();
    const v = await voidInvoice(db, { invoiceId: r.invoiceId, motivo: "Cliente se arrepintió", userId: f.admin.id, now: NOW });
    expect(v.ok).toBe(true);
    const [inv] = await db.select().from(s.invoices);
    expect(inv.estado).toBe("anulada");
    expect(inv.motivoAnulacion).toBe("Cliente se arrepintió");
    const [sale] = await db.select().from(s.sales);
    expect(sale.estado).toBe("anulada");
    const [helado] = await db.select().from(s.insumos).where(eq(s.insumos.id, f.helado.id));
    const [vaso] = await db.select().from(s.insumos).where(eq(s.insumos.id, f.vaso.id));
    expect(helado.stock).toBe(1000);
    expect(vaso.stock).toBe(3);
    const back = await db.select().from(s.stockMovements).where(eq(s.stockMovements.tipo, "entrada_anulacion"));
    expect(back).toHaveLength(2);
  });

  it("requires a reason", async () => {
    const r = await sell();
    const v = await voidInvoice(db, { invoiceId: r.invoiceId, motivo: " ", userId: f.admin.id, now: NOW });
    expect(v.ok).toBe(false);
  });

  it("is idempotent: a second void does not return stock twice", async () => {
    const r = await sell();
    await voidInvoice(db, { invoiceId: r.invoiceId, motivo: "Error de caja", userId: f.admin.id, now: NOW });
    const v2 = await voidInvoice(db, { invoiceId: r.invoiceId, motivo: "Error de caja", userId: f.admin.id, now: NOW });
    expect(v2.ok).toBe(false);
    if (!v2.ok) expect(v2.code).toBe("ALREADY_VOIDED");
    const [helado] = await db.select().from(s.insumos).where(eq(s.insumos.id, f.helado.id));
    expect(helado.stock).toBe(1000);
  });

  it("voided invoice number is not reused", async () => {
    const r = await sell();
    await voidInvoice(db, { invoiceId: r.invoiceId, motivo: "Prueba", userId: f.admin.id, now: NOW });
    const r2 = await sell();
    expect(r2.invoiceNumber).toBe(2);
  });
});
