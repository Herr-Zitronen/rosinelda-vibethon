import { formatMoney, roundHalfUp } from "@/domain/pricing";

/** Precio de lista (sin IVA) -> precio al público con IVA incluido. */
export function withIva(cents: number, ivaRateBp: number): number {
  return roundHalfUp((cents * (10000 + ivaRateBp)) / 10000);
}
export function priceLabel(cents: number, ivaRateBp: number): string {
  return formatMoney(withIva(cents, ivaRateBp));
}
