import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getDb } from "@/db/client";
import { formatDateTime } from "@/domain/dates";
import { formatInvoiceNumber } from "@/domain/invoice-number";
import { formatMoney } from "@/domain/pricing";
import { verifyReceiptToken } from "@/server/receipt-token";
import { getAllSettings } from "@/server/settings";
import { getInvoiceDetail } from "@/app/panel/facturas/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Comprobante",
  robots: { index: false, follow: false, nocache: true },
};

const METODO = { efectivo: "Efectivo", tarjeta: "Tarjeta", transferencia: "Transferencia" } as const;

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${strong ? "font-display text-h3" : "text-body"}`}>
      <dt>{k}</dt>
      <dd className="tabular-nums">{v}</dd>
    </div>
  );
}

export default async function ComprobantePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invoiceId = verifyReceiptToken(decodeURIComponent(token));
  if (!invoiceId) notFound();
  const db = getDb();
  const d = await getInvoiceDetail(db, invoiceId);
  if (!d) notFound();
  const st = await getAllSettings(db);
  const nombre = st.razon_social || st.nombre_local || "";
  const anulada = d.invoice.estado === "anulada";

  return (
    <div className="bg-bg px-4 py-12 sm:py-20">
      <article
        aria-label={`Comprobante ${formatInvoiceNumber(d.invoice.numero)}`}
        className="mx-auto max-w-md border-2 border-brown bg-white p-6 text-brown shadow-[8px_8px_0_0_var(--color-brown)] sm:p-8"
      >
        <header className="flex items-start justify-between gap-4">
          <Image src="/brand/rosinelda-logo.svg" alt={st.nombre_local ?? "La Rosinelda"} width={64} height={67} style={{ height: "auto" }} />
          <div className="text-right text-label text-brown-light">
            {nombre && <p className="font-semibold">{nombre}</p>}
            {st.ruc && <p>RUC {st.ruc}</p>}
            {st.direccion && <p>{st.direccion}</p>}
          </div>
        </header>

        <p className="mt-8 text-label font-semibold uppercase tracking-wide text-brown-light">Comprobante de venta</p>
        <h1 className="font-display text-h2 leading-none tabular-nums text-red">{formatInvoiceNumber(d.invoice.numero)}</h1>
        <p className="mt-2 text-label text-brown-light">{formatDateTime(d.invoice.createdAt)}</p>

        {anulada && (
          <div role="status" className="mt-5 border-2 border-red bg-white p-3 text-red">
            <p className="font-display text-h3">Anulada</p>
            <p className="text-body">
              Motivo: {d.invoice.motivoAnulacion || "No indicado"}
              {d.invoice.anuladaAt && <span className="block text-label">{formatDateTime(d.invoice.anuladaAt)}</span>}
            </p>
          </div>
        )}

        <hr className="my-6 border-0 border-t-2 border-dotted border-brown" />

        <ul className={anulada ? "space-y-3 opacity-70" : "space-y-3"}>
          {d.items.map((i) => (
            <li key={i.id} className="flex items-baseline justify-between gap-3 text-body">
              <span className="min-w-0">
                <span className="tabular-nums">{i.cantidad} × </span>
                {i.nombreSnapshot}
                <span className="block text-label text-brown-light tabular-nums">{formatMoney(i.precioUnitCents)} c/u</span>
              </span>
              <span className="tabular-nums">{formatMoney(i.totalCents)}</span>
            </li>
          ))}
        </ul>

        <hr className="my-6 border-0 border-t-2 border-dotted border-brown" />

        <dl className="space-y-2">
          <Row k="Subtotal" v={formatMoney(d.sale.subtotalCents)} />
          {d.sale.descuentoCents > 0 && <Row k="Descuento" v={`-${formatMoney(d.sale.descuentoCents)}`} />}
          <Row k={`IVA ${d.sale.ivaRateBp / 100}%`} v={formatMoney(d.sale.ivaCents)} />
          <Row k="Total" v={formatMoney(d.sale.totalCents)} strong />
        </dl>

        <hr className="my-6 border-0 border-t-2 border-dotted border-brown" />

        <p className="text-body">
          Forma de pago: <strong>{METODO[d.invoice.metodoPago]}</strong>
        </p>
        <p className="mt-6 text-label text-brown-light">Gracias por visitarnos.</p>
      </article>
    </div>
  );
}
