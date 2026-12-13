import { describe, it, expect } from "vitest";
import { computeConsumption, findShortages } from "@/domain/stock";

const recipes = {
  1: [ { insumoId: 10, quantity: 120 }, { insumoId: 11, quantity: 1 } ], // copa: 120g helado + 1 copa
  2: [ { insumoId: 10, quantity: 80 }, { insumoId: 12, quantity: 1 } ],  // cono: 80g helado + 1 cono
};

describe("computeConsumption", () => {
  it("multiplies recipe by quantity and aggregates per insumo", () => {
    const c = computeConsumption([ { productId: 1, quantity: 2 }, { productId: 2, quantity: 3 } ], recipes);
    expect(c).toEqual(new Map([[10, 480], [11, 2], [12, 3]]));
  });

  it("products without recipe consume nothing", () => {
    expect(computeConsumption([{ productId: 99, quantity: 1 }], recipes).size).toBe(0);
  });
});

describe("findShortages", () => {
  it("lists insumos where stock is not enough", () => {
    const consumption = new Map([[10, 480], [11, 2]]);
    const stock = new Map([[10, 400], [11, 5]]);
    expect(findShortages(consumption, stock)).toEqual([{ insumoId: 10, required: 480, available: 400 }]);
  });

  it("missing insumo counts as zero stock", () => {
    expect(findShortages(new Map([[7, 1]]), new Map())).toEqual([{ insumoId: 7, required: 1, available: 0 }]);
  });
});
