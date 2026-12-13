"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Printer, ArrowLeft, Ban } from "lucide-react";
import { formatMoney } from "@/domain/pricing";
import { formatDateTime } from "@/domain/dates";
import { formatInvoiceNumber } from "@/domain/invoice-number";

type Data = {
  id: string; numero: number; estado: "emitida" | "anulada"; createdAt: number;
  clienteNombre: string; clienteIdentificacion: string; metodoPago: string;
  motivoAnulacion: string | null; anuladaAt: number | null; anuladaPorNombre: string | null;
  turno: number; cajero: string | null;
  subtotalCents: number; descuentoCents: number; baseCents: number; ivaRateBp: number; ivaCents: number; totalCents: number;
  items: { id: number; nombre: string; cantidad: number; precioUnitCents: number; totalCents: number }[];
  pago: { metodo: string; recibidoCents: number | null; vueltoCents: number | null; last4: string | null; referencia: string | null } | null;
};
type Empresa = { razonSocial: string; ruc: string; direccion: string; telefono: string };

export function InvoiceView({ data, empresa, qr, canVoid }: { data: Data; empresa: Empresa; qr: string; canVoid: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const anulada = data.estado === "anulada";
  const consumidor = data.clienteIdentificacion === "9999999999999";
  const pct = (data.ivaRateBp / 100).toString().replace(".", ",");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  async function anular() {
    if (motivo.trim().length < 3) { setErr("Indica el motivo (mínimo 3 caracteres)"); return; }
    setBusy(true); setErr(null);
    try {
      const res = await fetch(`/api/invoices/${data.id}/void`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ motivo: motivo.trim() }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "No se pudo anular la factura");
      setOpen(false); setMotivo("");
      setToast("Factura anulada y stock devuelto al inventario");
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="no-print flex flex-wrap gap-2">
        <button type="button" onClick={() => router.push("/panel/facturas")} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-4 font-semibold"><ArrowLeft className="size-4" aria-hidden />Volver a facturas</button>
        <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brown px-4 font-semibold text-white"><Printer className="size-4" aria-hidden />Imprimir factura</button>
        {canVoid && !anulada && (
          <button type="button" onClick={() => { setOpen(true); setErr(null); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-red px-4 font-semibold text-white"><Ban className="size-4" aria-hidden />Anular factura</button>
        )}
      </div>
      <div aria-live="polite" className="no-print">
        {toast && <p role="status" className="rounded-xl bg-sky/30 p-3 font-semibold text-brown">{toast}</p>}
      </div>

      <article className="relative overflow-hidden rounded-[20px] border border-border bg-white p-6 text-brown shadow-sm sm:p-8 print:border-0 print:shadow-none">
        {anulada && (
          <div aria-hidden className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <span className="-rotate-25 select-none rounded-xl border-8 border-red/50 px-6 py-2 text-6xl font-black tracking-widest text-red/40 sm:text-8xl">ANULADA</span>
          </div>
        )}
        <p className="mb-4 rounded-lg bg-surface-2 p-2 text-center text-[13px] font-semibold text-brown-light print:border print:border-black">
          Comprobante interno de demostración — sin validez tributaria (no SRI)
        </p>
        <header className="flex items-start justify-between gap-4">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/rosinelda-logo.svg" alt="La Rosinelda" className="h-16 w-auto" />
            <p className="mt-2 font-bold">{empresa.razonSocial}</p>
            {empresa.ruc && <p className="text-sm">RUC: {empresa.ruc}</p>}
            {empresa.direccion && <p className="text-sm">{empresa.direccion}</p>}
            {empresa.telefono && <p className="text-sm">Tel: {empresa.telefono}</p>}
          </div>
          <div className="text-right">
            <p className="text-[13px] text-brown-light">Factura</p>
            <p className="text-xl font-bold">{formatInvoiceNumber(data.numero)}</p>
            <p className="text-sm">{formatDateTime(data.createdAt)}</p>
          </div>
        </header>

        <section className="mt-5 rounded-lg border border-border p-3 text-sm">
          <p><span className="font-semibold">Cliente:</span> {consumidor ? "Consumidor final" : data.clienteNombre}</p>
          <p><span className="font-semibold">Identificación:</span> {data.clienteIdentificacion}</p>
        </section>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b-2 border-brown">
              <th className="py-2 pr-2">Cant.</th><th className="py-2 pr-2">Descripción</th><th className="py-2 pr-2 text-right">P. unit.</th><th className="py-2 text-right">Total</th>
            </tr></thead>
            <tbody>
              {data.items.map((i) => (
                <tr key={i.id} className="border-b border-border">
                  <td className="py-2 pr-2">{i.cantidad}</td><td className="py-2 pr-2">{i.nombre}</td>
                  <td className="py-2 pr-2 text-right">{formatMoney(i.precioUnitCents)}</td><td className="py-2 text-right">{formatMoney(i.totalCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 ml-auto w-full max-w-xs space-y-1 text-sm">
          <Row k="Subtotal" v={formatMoney(data.subtotalCents)} />
          <Row k="Descuento" v={`-${formatMoney(data.descuentoCents)}`} />
          <Row k="Base imponible" v={formatMoney(data.baseCents)} />
          <Row k={`IVA ${pct}%`} v={formatMoney(data.ivaCents)} />
          <div className="flex justify-between border-t-2 border-brown pt-1 text-lg font-bold"><span>Total</span><span>{formatMoney(data.totalCents)}</span></div>
        </div>

        <footer className="mt-6 flex items-end justify-between gap-4 border-t border-border pt-4 text-sm">
          <div className="space-y-0.5">
            <p><span className="font-semibold">Forma de pago:</span> <span className="capitalize">{data.metodoPago}</span></p>
            {data.pago?.recibidoCents != null && <p>Recibido: {formatMoney(data.pago.recibidoCents)} · Vuelto: {formatMoney(data.pago.vueltoCents ?? 0)}</p>}
            {data.pago?.last4 && <p>Tarjeta: ****{data.pago.last4}</p>}
            {data.pago?.referencia && <p>Referencia: {data.pago.referencia}</p>}
            <p><span className="font-semibold">Turno:</span> #{data.turno}{data.cajero ? ` · Atendido por ${data.cajero}` : ""}</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="Código QR de la factura" width={96} height={96} className="size-24 shrink-0" />
        </footer>

        {anulada && (
          <section className="mt-4 rounded-lg border border-red/40 bg-red/5 p-3 text-sm text-red">
            <p className="font-bold">Factura anulada</p>
            <p>Motivo: {data.motivoAnulacion}</p>
            <p>Por {data.anuladaPorNombre ?? "—"}{data.anuladaAt ? ` · ${formatDateTime(data.anuladaAt)}` : ""}</p>
          </section>
        )}
      </article>

      {open && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="anular-t">
          <div className="w-full max-w-md space-y-3 rounded-[20px] bg-surface p-5">
            <h2 id="anular-t" className="text-xl font-bold">Anular factura {formatInvoiceNumber(data.numero)}</h2>
            <p className="text-sm text-fg-muted">Al anular, el stock de los insumos consumidos por esta venta volverá al inventario. Esta acción no se puede deshacer.</p>
            <div>
              <label htmlFor="motivo" className="mb-1 block text-sm font-semibold">Motivo (obligatorio)</label>
              <textarea id="motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={3} maxLength={300} autoFocus
                className="w-full rounded-xl border border-border bg-bg p-3" />
            </div>
            <div aria-live="polite">{err && <p role="alert" className="text-sm font-semibold text-red">{err}</p>}</div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} disabled={busy} className="min-h-11 rounded-xl border border-border px-4 font-semibold">Cancelar</button>
              <button type="button" onClick={anular} disabled={busy} className="min-h-11 rounded-xl bg-red px-4 font-semibold text-white disabled:opacity-60">{busy ? "Anulando…" : `Anular factura ${formatInvoiceNumber(data.numero)}`}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between"><span>{k}</span><span>{v}</span></div>;
}
