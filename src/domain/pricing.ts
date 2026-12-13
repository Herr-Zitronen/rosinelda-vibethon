export type Discount = { type: "percent" | "fixed"; value: number };

export type PriceLine = { unitPriceCents: number; quantity: number };

export type Totals = {
  lines: (PriceLine & { totalCents: number })[];
  subtotalCents: number;
  discountCents: number;
  baseCents: number;
  ivaRateBp: number;
  ivaCents: number;
  totalCents: number;
};

/** Redondeo comercial: .5 sube. Para valores no negativos. */
export function roundHalfUp(value: number): number {
  // Evita errores de coma flotante (ej. 67.49999999)
  return Math.floor(value + 0.5 + 1e-9);
}

/**
 * Reglas de dinero de La Rosinelda:
 * - Todo en centavos enteros.
 * - Los precios NO incluyen IVA.
 * - El descuento se aplica al subtotal antes del IVA.
 * - IVA = roundHalfUp(base * tasa_bp / 10000).
 */
export function computeTotals(
  lines: PriceLine[],
  opts: { ivaRateBp: number; discount?: Discount | null },
): Totals {
  const { ivaRateBp, discount } = opts;
  if (!Number.isInteger(ivaRateBp) || ivaRateBp < 0 || ivaRateBp > 10000) {
    throw new Error("Tasa de IVA inválida");
  }
  const priced = lines.map((l) => {
    if (!Number.isInteger(l.quantity) || l.quantity <= 0) throw new Error("Cantidad inválida");
    if (!Number.isInteger(l.unitPriceCents) || l.unitPriceCents < 0) throw new Error("Precio inválido");
    return { ...l, totalCents: l.unitPriceCents * l.quantity };
  });
  const subtotalCents = priced.reduce((s, l) => s + l.totalCents, 0);

  let discountCents = 0;
  if (discount && discount.value > 0) {
    if (discount.type === "percent") {
      if (discount.value > 100) throw new Error("Descuento inválido");
      discountCents = roundHalfUp((subtotalCents * discount.value) / 100);
    } else {
      if (!Number.isInteger(discount.value)) throw new Error("Descuento inválido");
      discountCents = discount.value;
    }
  } else if (discount && discount.value < 0) {
    throw new Error("Descuento inválido");
  }
  discountCents = Math.min(discountCents, subtotalCents);

  const baseCents = subtotalCents - discountCents;
  const ivaCents = roundHalfUp((baseCents * ivaRateBp) / 10000);
  return {
    lines: priced,
    subtotalCents,
    discountCents,
    baseCents,
    ivaRateBp,
    ivaCents,
    totalCents: baseCents + ivaCents,
  };
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export function formatMoney(cents: number): string {
  return usd.format(cents / 100);
}
