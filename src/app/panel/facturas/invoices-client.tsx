"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Search, ReceiptText } from "lucide-react";
import { EmptyState } from "../empty-state";
import { formatMoney } from "@/domain/pricing";
import { formatDateTime } from "@/domain/dates";
import { formatInvoiceNumber } from "@/domain/invoice-number";
import { cn } from "@/lib/cn";
import type { InvoiceRow } from "./data";

type Resp = { items: InvoiceRow[]; total: number; page: number; pageSize: number };

export function EstadoBadge({ estado }: { estado: "emitida" | "anulada" }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-[13px] font-semibold", estado === "emitida" ? "bg-sky/30 text-brown" : "bg-red/15 text-red")}>
      {estado === "emitida" ? "Emitida" : "Anulada"}
    </span>
  );
}
export function MetodoBadge({ metodo }: { metodo: string }) {
  return <span className="inline-block rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-[13px] font-semibold capitalize">{metodo}</span>;
}

export function InvoicesClient() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [estado, setEstado] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Resp | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => { setDebounced(q); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const p = new URLSearchParams({ q: debounced, estado, page: String(page) });
      const res = await fetch(`/api/invoices?${p}`, { signal });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "No se pudieron cargar las facturas");
      setData(j);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [debounced, estado, page]);

  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal);
    return () => ac.abort();
  }, [load]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="q" className="sr-only">Buscar facturas</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-fg-muted" aria-hidden />
          <input id="q" type="search" autoComplete="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Número, cliente o identificación"
            className="min-h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3" />
        </div>
        <div>
          <label htmlFor="estado" className="sr-only">Estado</label>
          <select id="estado" value={estado} onChange={(e) => { setEstado(e.target.value); setPage(1); }}
            className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 sm:w-48">
            <option value="">Todos los estados</option>
            <option value="emitida">Emitidas</option>
            <option value="anulada">Anuladas</option>
          </select>
        </div>
      </div>

      <div aria-live="polite">
        {error && (
          <div role="alert" className="rounded-xl border border-red/40 bg-red/10 p-4 text-red">
            {error}{" "}
            <button type="button" onClick={() => load()} className="min-h-11 font-semibold underline">Reintentar carga</button>
          </div>
        )}
      </div>

      {loading && !data ? (
        <div className="space-y-2" aria-busy="true">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-14" />)}</div>
      ) : data && data.items.length === 0 ? (
        <EmptyState icon={ReceiptText} title="No hay facturas que coincidan" hint="Revisa el número, la cédula o el nombre del cliente e intenta otra vez." />
      ) : data ? (
        <div className={cn(loading && "opacity-60 transition-opacity")}>
          <div className="hidden overflow-hidden rounded-[20px] border border-border bg-surface md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-2 text-fg-muted">
                <tr>
                  <th className="px-4 py-3">Número</th><th className="px-4 py-3">Fecha</th><th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Pago</th><th className="px-4 py-3 text-right">Total</th><th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((r) => (
                  <tr key={r.id} className="border-t border-border hover:bg-surface-2">
                    <td className="px-4 py-3 font-semibold">
                      <Link href={`/panel/facturas/${r.id}`} className="inline-flex min-h-11 items-center underline-offset-2 hover:underline">{formatInvoiceNumber(r.numero)}</Link>
                    </td>
                    <td className="px-4 py-3">{formatDateTime(r.createdAt)}</td>
                    <td className="px-4 py-3">{r.clienteNombre}<div className="text-[13px] text-fg-muted">{r.clienteIdentificacion}</div></td>
                    <td className="px-4 py-3"><MetodoBadge metodo={r.metodoPago} /></td>
                    <td className="px-4 py-3 text-right font-semibold">{formatMoney(r.totalCents)}</td>
                    <td className="px-4 py-3"><EstadoBadge estado={r.estado} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden">
            {data.items.map((r) => (
              <li key={r.id}>
                <Link href={`/panel/facturas/${r.id}`} className="block rounded-[20px] border border-border bg-surface p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{formatInvoiceNumber(r.numero)}</span>
                    <EstadoBadge estado={r.estado} />
                  </div>
                  <div className="mt-1 text-sm">{r.clienteNombre}</div>
                  <div className="text-[13px] text-fg-muted">{formatDateTime(r.createdAt)}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <MetodoBadge metodo={r.metodoPago} />
                    <span className="text-lg font-bold">{formatMoney(r.totalCents)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <nav className="mt-4 flex items-center justify-between" aria-label="Paginación">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="min-h-11 rounded-xl border border-border bg-surface px-4 disabled:opacity-40">Página anterior</button>
            <span className="text-sm text-fg-muted">Página {data.page} de {pages} · {data.total} facturas</span>
            <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="min-h-11 rounded-xl border border-border bg-surface px-4 disabled:opacity-40">Página siguiente</button>
          </nav>
        </div>
      ) : null}
    </section>
  );
}
