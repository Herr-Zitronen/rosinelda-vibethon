export type PaymentMethod = "efectivo" | "tarjeta" | "transferencia";

export type PaymentInput =
  | { method: "efectivo"; amountCents: number; receivedCents: number }
  | { method: "tarjeta"; amountCents: number; cardNumber: string }
  | { method: "transferencia"; amountCents: number; reference: string };

export type PaymentResult = {
  method: PaymentMethod;
  amountCents: number;
  status: "aprobado" | "rechazado";
  reason?: string;
  receivedCents?: number;
  changeCents?: number;
  cardLast4?: string;
  reference?: string;
};

/** Regla de prueba: toda tarjeta que termina en 0000 se rechaza. */
export const REJECTED_CARD_SUFFIX = "0000";

export function evaluatePayment(input: PaymentInput): PaymentResult {
  const base = { method: input.method, amountCents: input.amountCents } as const;
  switch (input.method) {
    case "efectivo": {
      if (!Number.isInteger(input.receivedCents) || input.receivedCents < input.amountCents) {
        return { ...base, status: "rechazado", reason: "Efectivo insuficiente", receivedCents: input.receivedCents };
      }
      return {
        ...base,
        status: "aprobado",
        receivedCents: input.receivedCents,
        changeCents: input.receivedCents - input.amountCents,
      };
    }
    case "tarjeta": {
      const digits = (input.cardNumber ?? "").replace(/\D/g, "");
      const cardLast4 = digits.slice(-4);
      if (digits.length < 12 || digits.length > 19) {
        return { ...base, status: "rechazado", reason: "Número de tarjeta inválido", cardLast4 };
      }
      if (cardLast4 === REJECTED_CARD_SUFFIX) {
        return { ...base, status: "rechazado", reason: "Tarjeta rechazada por el emisor (regla de prueba)", cardLast4 };
      }
      return { ...base, status: "aprobado", cardLast4 };
    }
    case "transferencia": {
      const reference = (input.reference ?? "").trim();
      if (!/^[A-Za-z0-9-]{6,20}$/.test(reference)) {
        return { ...base, status: "rechazado", reason: "Número de referencia inválido", reference };
      }
      return { ...base, status: "aprobado", reference };
    }
  }
}
