"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Banknote, CreditCard, Landmark, Loader2, X } from "lucide-react";
import { formatMoney, type Totals } from "@/domain/pricing";
import { cn } from "@/lib/cn";

export type DiscountPayload = { type: "percent" | "fixed"; value: number };
export type CustomerPayload = { identificacion: string; nombre: string; email?: string };
type Method = "efectivo" | "tarjeta" | "transferencia";

export type SaleOk = {
  saleId: string;
  invoiceId: string;
  invoiceNumber: number;
  /** Firma del comprobante público (la agrega la API). */
  receiptToken?: string;
  turno: number;
  totals: Totals;
  payment: { method: Method; changeCents?: number; receivedCents?: number };
};

type Problem =
  | { kind: "rejected"; reason: string }
  | { kind: "stock"; items: string[]; message: string }
  | { kind: "other"; message: string };

const METHODS: { id: Method; label: string; Icon: typeof Banknote }[] = [
  { id: "efectivo", label: "Efectivo", Icon: Banknote },
  { id: "tarjeta", label: "Tarjeta", Icon: CreditCard },
  { id: "transferencia", label: "Transferencia", Icon: Landmark },
];

function toCents(text: string): number | null {
  const t = text.trim().replace(",", ".");
  if (!/^\d+(\.\d{0,2})?$/.test(t)) return null;
  return Math.round(parseFloat(t) * 100);
}

export function PaySheet({
  totals,
  lines,
  discount,
  customer,
  onClose,
  onSuccess,
}: {
  totals: Totals;
  lines: { productId: number; quantity: number }[];
  discount: DiscountPayload | null;
  customer: CustomerPayload | null;
  onClose: () => void;
  onSuccess: (r: SaleOk) => void;
}) {
  const [method, setMethod] = useState<Method>("efectivo");
  const [received, setReceived] = useState("");
  const [card, setCard] = useState("");
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const busyRef = useRef(false);
  const total = totals.totalCents;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busyRef.current) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const receivedCents = toCents(received);
  const change = receivedCents !== null ? receivedCents - total : null;
  const cardDigits = card.replace(/\D/g, "");
  const valid =
    method === "efectivo"
      ? receivedCents !== null && receivedCents >= total
      : method === "tarjeta"
        ? cardDigits.length >= 12 && cardDigits.length <= 19
        : /^[A-Za-z0-9-]{6,20}$/.test(ref.trim());

  async function confirm() {
    if (busyRef.current || !valid) return;
    busyRef.current = true;
    setBusy(true);
    setProblem(null);
    const payment =
      method === "efectivo"
        ? { method, receivedCents: receivedCents ?? 0 }
        : method === "tarjeta"
          ? { method, cardNumber: cardDigits }
          : { method, reference: ref.trim() };
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: lines, discount, customer, payment }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201) {
        onSuccess(data as SaleOk);
        return;
      }
      if (res.status === 402) {
        setProblem({ kind: "rejected", reason: data.message ?? data.error ?? "Pago rechazado" });
      } else if (res.status === 409 && Array.isArray(data.shortages)) {
        setProblem({
          kind: "stock",
          message: data.error ?? "Stock insuficiente",
          items: data.shortages.map(
            (x: { nombre: string; unidad: string; required: number; available: number }) =>
              `${x.nombre}: faltan ${x.required - x.available} ${x.unidad} (hay ${x.available}, se necesitan ${x.required})`,
          ),
        });
      } else if (res.status === 401) {
        setProblem({ kind: "other", message: "Tu sesión expiró. Vuelve a iniciar sesión; el pedido no se perdió." });
      } else {
        setProblem({ kind: "other", message: data.error ?? "No se pudo registrar la venta. No se guardó nada." });
      }
    } catch {
      setProblem({ kind: "other", message: "Sin conexión con el servidor. No se guardó nada; intenta de nuevo." });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  const inputCls = "h-14 w-full rounded-xl border border-border bg-surface px-4 text-xl text-fg";

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/55" onClick={() => !busy && onClose()} aria-hidden />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-title"
        className="relative max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface p-5 text-fg shadow-2xl sm:rounded-3xl"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Cerrar cobro"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-2 disabled:opacity-40"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
        <h2 id="pay-title" className="font-display text-2xl font-bold">
          Cobrar
        </h2>
        <p className="font-display text-5xl font-bold text-red dark:text-yellow">{formatMoney(total)}</p>

        <div role="radiogroup" aria-label="Método de pago" className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1">
          {METHODS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={method === id}
              disabled={busy}
              onClick={() => {
                setMethod(id);
                setProblem(null);
              }}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg text-sm font-semibold transition-colors",
                method === id ? "bg-surface shadow ring-2 ring-red" : "text-fg-muted",
              )}
            >
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          {method === "efectivo" && (
            <>
              <label htmlFor="pay-recv" className="block text-sm font-semibold">
                Efectivo recibido
              </label>
              <input
                id="pay-recv"
                inputMode="decimal"
                autoComplete="off"
                autoFocus
                value={received}
                onChange={(e) => setReceived(e.target.value)}
                placeholder="0.00"
                className={inputCls}
              />
              <div className="grid grid-cols-4 gap-2">
                {[
                  { l: "Exacto", c: total },
                  { l: "$5", c: 500 },
                  { l: "$10", c: 1000 },
                  { l: "$20", c: 2000 },
                ].map((b) => (
                  <button
                    key={b.l}
                    type="button"
                    onClick={() => setReceived((b.c / 100).toFixed(2))}
                    aria-label={b.l === "Exacto" ? `Recibido exacto, ${formatMoney(b.c)}` : `Recibido ${formatMoney(b.c)}`}
                    className="h-12 rounded-lg border border-border font-semibold hover:bg-surface-2"
                  >
                    {b.l}
                  </button>
                ))}
              </div>
              <p className="text-lg" aria-live="polite">
                Vuelto:{" "}
                <strong className={cn("font-display text-2xl", change !== null && change < 0 && "text-red")}>
                  {change === null ? "—" : change < 0 ? `Faltan ${formatMoney(-change)}` : formatMoney(change)}
                </strong>
              </p>
            </>
          )}
          {method === "tarjeta" && (
            <>
              <label htmlFor="pay-card" className="block text-sm font-semibold">
                Número de tarjeta
              </label>
              <input
                id="pay-card"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                value={card}
                onChange={(e) =>
                  setCard(
                    e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 19)
                      .replace(/(.{4})/g, "$1 ")
                      .trim(),
                  )
                }
                placeholder="0000 0000 0000 0000"
                className={inputCls}
              />
              <p className="text-sm text-fg-muted">Simulación: las tarjetas que terminan en 0000 se rechazan</p>
            </>
          )}
          {method === "transferencia" && (
            <>
              <label htmlFor="pay-ref" className="block text-sm font-semibold">
                Número de referencia
              </label>
              <input
                id="pay-ref"
                autoComplete="off"
                spellCheck={false}
                autoFocus
                maxLength={20}
                value={ref}
                onChange={(e) => setRef(e.target.value.replace(/[^A-Za-z0-9-]/g, ""))}
                placeholder="Ej. TRF-123456"
                className={inputCls}
              />
              <p className="text-sm text-fg-muted">6 a 20 caracteres: letras, números o guion.</p>
            </>
          )}
        </div>

        <div aria-live="assertive">
          {problem && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: [0, -8, 8, -4, 0] }}
              transition={{ duration: 0.4 }}
              className="mt-4 rounded-xl border-2 border-red bg-red/10 p-3"
            >
              <p className="flex items-center gap-2 font-display font-bold text-red dark:text-yellow">
                <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
                {problem.kind === "rejected" ? "Pago rechazado" : problem.kind === "stock" ? "Stock insuficiente" : "No se pudo cobrar"}
              </p>
              {problem.kind === "rejected" && (
                <>
                  <p className="mt-1 text-sm">{problem.reason}</p>
                  <p className="mt-1 text-sm text-fg-muted">Intento registrado como rechazado. El pedido sigue intacto: cambia el método o reintenta.</p>
                </>
              )}
              {problem.kind === "stock" && (
                <>
                  <p className="mt-1 text-sm">{problem.message}</p>
                  {problem.items.length > 0 && (
                    <ul className="mt-1 list-disc pl-5 text-sm">
                      {problem.items.map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-1 text-sm text-fg-muted">Ajusta el pedido y vuelve a cobrar.</p>
                </>
              )}
              {problem.kind === "other" && <p className="mt-1 text-sm">{problem.message}</p>}
            </motion.div>
          )}
        </div>

        <button
          type="button"
          onClick={confirm}
          disabled={busy || !valid}
          className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-red font-display text-xl font-bold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Procesando…
            </>
          ) : problem ? (
            "Reintentar cobro"
          ) : (
            "Confirmar cobro"
          )}
        </button>
      </motion.div>
    </motion.div>
  );
}
