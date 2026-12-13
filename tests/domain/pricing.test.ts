import { describe, it, expect } from "vitest";
import { roundHalfUp, computeTotals, formatMoney } from "@/domain/pricing";

describe("roundHalfUp", () => {
  it.each([
    [0, 0],
    [0.4, 0],
    [0.5, 1],
    [1.5, 2],
    [2.5, 3],
    [2.4999, 2],
  ])("roundHalfUp(%s) = %s", (input, out) => {
    expect(roundHalfUp(input)).toBe(out);
  });
});

describe("computeTotals", () => {
  const items = [
    { unitPriceCents: 250, quantity: 2 }, // 5.00
    { unitPriceCents: 175, quantity: 1 }, // 1.75
  ];

  it("subtotal, IVA 15% and total without discount", () => {
    const t = computeTotals(items, { ivaRateBp: 1500 });
    expect(t.subtotalCents).toBe(675);
    expect(t.discountCents).toBe(0);
    expect(t.baseCents).toBe(675);
    expect(t.ivaCents).toBe(101); // 101.25 -> 101
    expect(t.totalCents).toBe(776);
  });

  it("IVA rounds half up at exactly .5 cent", () => {
    // base 10 cents * 15% = 1.5 -> 2
    const t = computeTotals([{ unitPriceCents: 10, quantity: 1 }], { ivaRateBp: 1500 });
    expect(t.ivaCents).toBe(2);
    expect(t.totalCents).toBe(12);
  });

  it("percentage discount applied before IVA", () => {
    const t = computeTotals(items, { ivaRateBp: 1500, discount: { type: "percent", value: 10 } });
    expect(t.discountCents).toBe(68); // 67.5 -> 68
    expect(t.baseCents).toBe(607);
    expect(t.ivaCents).toBe(91); // 91.05 -> 91
    expect(t.totalCents).toBe(698);
  });

  it("fixed discount in cents, never below zero", () => {
    const t = computeTotals(items, { ivaRateBp: 1500, discount: { type: "fixed", value: 1000 } });
    expect(t.discountCents).toBe(675);
    expect(t.baseCents).toBe(0);
    expect(t.ivaCents).toBe(0);
    expect(t.totalCents).toBe(0);
  });

  it("configurable IVA rate (0%)", () => {
    const t = computeTotals(items, { ivaRateBp: 0 });
    expect(t.totalCents).toBe(675);
  });

  it("line totals are exposed", () => {
    const t = computeTotals(items, { ivaRateBp: 1500 });
    expect(t.lines.map((l) => l.totalCents)).toEqual([500, 175]);
  });

  it("rejects invalid quantities and negative prices", () => {
    expect(() => computeTotals([{ unitPriceCents: 100, quantity: 0 }], { ivaRateBp: 1500 })).toThrow();
    expect(() => computeTotals([{ unitPriceCents: -1, quantity: 1 }], { ivaRateBp: 1500 })).toThrow();
    expect(() => computeTotals([{ unitPriceCents: 100, quantity: 1.5 }], { ivaRateBp: 1500 })).toThrow();
  });

  it("rejects percent discounts outside 0-100", () => {
    expect(() =>
      computeTotals(items, { ivaRateBp: 1500, discount: { type: "percent", value: 120 } }),
    ).toThrow();
  });
});

describe("formatMoney", () => {
  it("formats cents as USD", () => {
    expect(formatMoney(123456)).toBe("$1,234.56");
    expect(formatMoney(5)).toBe("$0.05");
  });
});
