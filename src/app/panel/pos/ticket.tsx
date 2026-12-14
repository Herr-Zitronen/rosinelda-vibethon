"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, FileText, Plus } from "lucide-react";
import { formatMoney } from "@/domain/pricing";
import { formatInvoiceNumber } from "@/domain/invoice-number";
import type { SaleOk } from "./pay-sheet";

const LABEL = { efectivo: "Efectivo", tarjeta: "Tarjeta", transferencia: "Transferencia" } as const;

export function Ticket({ sale, onNew }: { sale: SaleOk; onNew: () => void }) {
  const [qr, setQr] = useState<string | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const numero = formatInvoiceNumber(sale.invoiceNumber);
  const total = sale.totals.totalCents;

  useEffect(() => {
    let alive = true;
    const url = sale.receiptToken
      ? `${window.location.origin}/comprobante/${sale.receiptToken}`
      : `ROSINELDA|TURNO:${sale.turno}|FACTURA:${numero}|TOTAL:${total}`;
    import("qrcode")
      .then((m) => m.default.toDataURL(url, { margin: 1, width: 192 }))
      .then((u) => alive && setQr(u))
      .catch(() => {});
    btnRef.current?.focus();
    return () => {
      alive = false;
    };
  }, [sale.turno, sale.receiptToken, numero, total]);

  return (
    <motion.div className="fixed inset-0 z-[60] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/60" aria-hidden />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-title"
        className="ticket-paper relative max-h-[96dvh] w-full max-w-sm overflow-y-auto bg-white p-6 pb-9 text-center text-brown shadow-2xl"
        initial={{ scale: 0.7, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15, type: "spring", stiffness: 400, damping: 12 }} className="mx-auto w-fit text-brown">
          <CheckCircle2 className="h-10 w-10" aria-hidden />
        </motion.div>
        <p role="status" className="sr-only">Venta registrada. Turno {sale.turno}. Total {formatMoney(total)}.</p>
        <h2 id="ticket-title" className="mt-1 text-sm font-semibold text-fg-muted">
          Venta registrada
        </h2>
        <p className="font-display text-7xl font-bold leading-none text-brown">N.º {sale.turno}</p>
        <p className="mt-3 bg-sky px-3 py-2 text-sm font-bold text-brown">Te llamamos por este número cuando tu pedido esté listo.</p>
        <p className="mt-3 border-t-2 border-dotted border-brown pt-3 text-sm">Factura {numero} · IVA incluido</p>
        <p className="font-display text-4xl font-bold tabular-nums">{formatMoney(total)}</p>
        <p className="text-sm">
          {LABEL[sale.payment.method]}
          {sale.payment.method === "efectivo" && sale.payment.changeCents !== undefined && (
            <>
              {" · Vuelto "}
              <strong>{formatMoney(sale.payment.changeCents)}</strong>
            </>
          )}
        </p>

        <div className="mx-auto mt-3 flex h-48 w-48 items-center justify-center border-t-2 border-dotted border-brown bg-white p-1 pt-3">
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt={`Código QR del comprobante digital, turno ${sale.turno}`} width={192} height={192} />
          ) : (
            <div className="skeleton h-full w-full" />
          )}
        </div>
        <p className="mt-1 text-sm text-fg-muted">Escanea para ver tu comprobante</p>

        <div className="mt-4 grid gap-2">
          <Link
            href={`/panel/facturas/${sale.invoiceId}`}
            className="plate flex h-12 items-center justify-center gap-2 border-2 border-brown bg-white font-display uppercase text-brown"
          >
            <FileText className="h-5 w-5" aria-hidden /> Ver o imprimir factura
          </Link>
          {sale.receiptToken && (
            <button
              type="button"
              onClick={async () => {
                const url = `${location.origin}/comprobante/${sale.receiptToken}`;
                try {
                  if (navigator.share) await navigator.share({ title: `Comprobante N.º ${sale.turno}`, url });
                  else await navigator.clipboard.writeText(url);
                } catch {}
              }}
              className="plate flex h-12 items-center justify-center gap-2 border-2 border-brown bg-white font-display uppercase text-brown"
            >
              Compartir comprobante
            </button>
          )}
          <button
            ref={btnRef}
            type="button"
            onClick={onNew}
            className="plate flex h-14 items-center justify-center gap-2 border-2 border-brown bg-brown font-display text-lg font-bold uppercase text-white"
          >
            <Plus className="h-5 w-5" aria-hidden /> Nueva venta
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
