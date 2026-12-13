import { describe, it, expect } from "vitest";
import { evaluatePayment } from "@/domain/payment";

describe("evaluatePayment", () => {
  it("cash: approves and computes change", () => {
    const r = evaluatePayment({ method: "efectivo", amountCents: 776, receivedCents: 1000 });
    expect(r.status).toBe("aprobado");
    expect(r.changeCents).toBe(224);
  });

  it("cash: rejects when received is less than total", () => {
    const r = evaluatePayment({ method: "efectivo", amountCents: 776, receivedCents: 500 });
    expect(r.status).toBe("rechazado");
    expect(r.reason).toMatch(/insuficiente/i);
  });

  it("card: number ending in 0000 is always rejected (test rule)", () => {
    const r = evaluatePayment({ method: "tarjeta", amountCents: 776, cardNumber: "4111 1111 1111 0000" });
    expect(r.status).toBe("rechazado");
    expect(r.cardLast4).toBe("0000");
  });

  it("card: other numbers are approved and only last4 is kept", () => {
    const r = evaluatePayment({ method: "tarjeta", amountCents: 776, cardNumber: "4111111111111111" });
    expect(r.status).toBe("aprobado");
    expect(r.cardLast4).toBe("1111");
    expect(JSON.stringify(r)).not.toContain("4111111111111111");
  });

  it("card: invalid card number is rejected", () => {
    const r = evaluatePayment({ method: "tarjeta", amountCents: 776, cardNumber: "12" });
    expect(r.status).toBe("rechazado");
  });

  it("transfer: requires a reference number", () => {
    expect(evaluatePayment({ method: "transferencia", amountCents: 776, reference: "" }).status).toBe("rechazado");
    const ok = evaluatePayment({ method: "transferencia", amountCents: 776, reference: "BP-123456" });
    expect(ok.status).toBe("aprobado");
    expect(ok.reference).toBe("BP-123456");
  });
});
