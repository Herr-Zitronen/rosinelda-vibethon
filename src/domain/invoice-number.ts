export const ESTABLECIMIENTO = "001";
export const PUNTO_EMISION = "001";

export function formatInvoiceNumber(seq: number): string {
  return `${ESTABLECIMIENTO}-${PUNTO_EMISION}-${String(seq).padStart(9, "0")}`;
}
