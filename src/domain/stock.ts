export type RecipeLine = { insumoId: number; quantity: number };
export type Recipes = Record<number, RecipeLine[]> | Map<number, RecipeLine[]>;

function getRecipe(recipes: Recipes, productId: number): RecipeLine[] {
  return (recipes instanceof Map ? recipes.get(productId) : recipes[productId]) ?? [];
}

/** Cantidad total de cada insumo que consume un pedido. */
export function computeConsumption(
  items: { productId: number; quantity: number }[],
  recipes: Recipes,
): Map<number, number> {
  const out = new Map<number, number>();
  for (const item of items) {
    for (const line of getRecipe(recipes, item.productId)) {
      out.set(line.insumoId, (out.get(line.insumoId) ?? 0) + line.quantity * item.quantity);
    }
  }
  return out;
}

export type Shortage = { insumoId: number; required: number; available: number };

export function findShortages(consumption: Map<number, number>, stock: Map<number, number>): Shortage[] {
  const out: Shortage[] = [];
  for (const [insumoId, required] of consumption) {
    const available = stock.get(insumoId) ?? 0;
    if (available < required) out.push({ insumoId, required, available });
  }
  return out;
}
