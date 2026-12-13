import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { checkout } from "@/server/checkout";
import { voidInvoice } from "@/server/void";
import { getDashboard } from "@/server/reports";
import { makeTestDb, seedFixture, NOW } from "./helpers";
import type { DB } from "@/db/client";

let db: DB; let cleanup: () => void; let f: Awaited<ReturnType<typeof seedFixture>>;
beforeEach(async () => { ({ db, cleanup } = await makeTestDb()); f = await seedFixture(db); });
afterEach(() => cleanup());

describe("getDashboard", () => {
  it("figures match registered sales (voided excluded, rejected ignored)", async () => {
    await checkout(db, { userId: f.cajero.id, now: NOW, input: { items: [{ productId: f.mora.id, quantity: 2 }], payment: { method: "efectivo", receivedCents: 1000 } } }); // 2.50 + .38 = 2.88
    await checkout(db, { userId: f.cajero.id, now: NOW, input: { items: [{ productId: f.copa.id, quantity: 1 }], payment: { method: "tarjeta", cardNumber: "4111111111111111" } } }); // 3.50 + .53 = 4.03
    await checkout(db, { userId: f.cajero.id, now: NOW, input: { items: [{ productId: f.copa.id, quantity: 1 }], payment: { method: "tarjeta", cardNumber: "4111111111110000" } } }); // rechazada
    const toVoid = await checkout(db, { userId: f.cajero.id, now: NOW, input: { items: [{ productId: f.mora.id, quantity: 1 }], payment: { method: "transferencia", reference: "ABC123456" } } });
    if (toVoid.ok) await voidInvoice(db, { invoiceId: toVoid.invoiceId, motivo: "Prueba", userId: f.admin.id, now: NOW });

    const d = await getDashboard(db, NOW);
    expect(d.today.salesCount).toBe(2);
    expect(d.today.totalCents).toBe(288 + 403);
    expect(d.byPaymentMethod).toEqual(
      expect.arrayContaining([
        { metodo: "efectivo", totalCents: 288, count: 1 },
        { metodo: "tarjeta", totalCents: 403, count: 1 },
      ]),
    );
    expect(d.byPaymentMethod.find((p) => p.metodo === "transferencia")).toBeUndefined();
    expect(d.topProducts[0]).toMatchObject({ nombre: "Bola de Mora", cantidad: 2 });
    expect(d.lowStock.map((i) => i.nombre)).toContain("Copa desechable");
    expect(d.heladoDelDia?.nombre).toBe("Bola de Mora");
  });

  it("sales from yesterday (Ecuador time) are not counted today", async () => {
    const yesterdayLate = new Date("2026-12-13T04:30:00Z"); // 12-dic 23:30 en Ecuador
    await checkout(db, { userId: f.cajero.id, now: yesterdayLate, input: { items: [{ productId: f.mora.id, quantity: 1 }], payment: { method: "efectivo", receivedCents: 500 } } });
    const d = await getDashboard(db, NOW);
    expect(d.today.salesCount).toBe(0);
  });
});
