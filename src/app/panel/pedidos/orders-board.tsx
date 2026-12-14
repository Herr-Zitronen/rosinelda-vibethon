"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";

type Estado = "preparando" | "listo" | "entregado";
type Order = { id: string; turno: number; estadoPedido: Estado; createdAt: number; items: { nombre: string; cantidad: number }[] };

const COLS: { key: Estado; label: string; head: string }[] = [
  { key: "preparando", label: "Preparando", head: "bg-yellow text-brown" },
  { key: "listo", label: "Listo", head: "bg-sky text-brown" },
  { key: "entregado", label: "Entregado", head: "bg-beige text-brown" },
];
const NEXT: Record<Estado, { to: Estado; label: string } | null> = {
  preparando: { to: "listo", label: "Marcar listo" },
  listo: { to: "entregado", label: "Marcar entregado" },
  entregado: null,
};

export function OrdersBoard() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [tab, setTab] = useState<Estado>("preparando");
  const pending = useRef(new Set<string>());

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "No se pudieron cargar los pedidos");
      // No pisar con datos del servidor los pedidos con cambios en vuelo.
      setOrders((prev) => {
        const incoming = j.orders as Order[];
        if (!prev || pending.current.size === 0) return incoming;
        return incoming.map((o) => (pending.current.has(o.id) ? prev.find((p) => p.id === o.id) ?? o : o));
      });
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => { load(); setNow(Date.now()); }, 5000);
    const c = setInterval(() => setNow(Date.now()), 30000);
    return () => { clearInterval(t); clearInterval(c); };
  }, [load]);

  async function move(o: Order, to: Estado) {
    const from = o.estadoPedido;
    pending.current.add(o.id);
    setOrders((prev) => prev?.map((x) => (x.id === o.id ? { ...x, estadoPedido: to } : x)) ?? prev);
    try {
      const res = await fetch(`/api/orders/${o.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ estadoPedido: to }) });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "No se pudo actualizar el pedido");
      }
      setError(null);
    } catch (e) {
      setOrders((prev) => prev?.map((x) => (x.id === o.id ? { ...x, estadoPedido: from } : x)) ?? prev);
      setError((e as Error).message);
    } finally {
      pending.current.delete(o.id);
    }
  }

  const mins = (t: number) => Math.max(0, Math.floor((now - t) / 60000));

  return (
    <section>
      <div aria-live="polite">
        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-red/40 bg-red/10 p-3 font-semibold text-red">
            {error} <button type="button" onClick={load} className="ml-2 min-h-11 underline">Reintentar carga</button>
          </div>
        )}
      </div>

      {!orders ? (
        <div className="grid gap-4 md:grid-cols-3" aria-busy="true">{COLS.map((c) => <div key={c.key} className="skeleton h-72" />)}</div>
      ) : (
        <>
          <div role="tablist" aria-label="Estado del pedido" className="mb-4 grid grid-cols-3 gap-2 md:hidden">
            {COLS.map((c) => (
              <button key={c.key} type="button" role="tab" aria-selected={tab === c.key} onClick={() => setTab(c.key)}
                className={cn("min-h-11 rounded-xl px-2 text-sm font-bold", tab === c.key ? c.head : "border border-border bg-surface")}>
                {c.label} ({orders.filter((o) => o.estadoPedido === c.key).length})
              </button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {COLS.map((c) => {
              const list = orders.filter((o) => o.estadoPedido === c.key);
              return (
                <div key={c.key} className={cn("rounded-[20px] border border-border bg-surface-2 p-3", tab !== c.key && "hidden md:block")}>
                  <h2 className={cn("mb-3 flex items-center justify-between rounded-xl px-3 py-2 text-lg font-bold", c.head)}>
                    {c.label}<span>{list.length}</span>
                  </h2>
                  <ul className="space-y-3">
                    <AnimatePresence initial={false}>
                      {list.map((o) => {
                        const next = NEXT[o.estadoPedido];
                        return (
                          <motion.li key={o.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 350, damping: 30 }}
                            className="rounded-[20px] border border-border bg-surface p-4 shadow-sm">
                            <div className="flex items-baseline justify-between">
                              <span className="text-3xl font-black">Turno #{o.turno}</span>
                              <span className={cn("text-sm font-semibold", c.key === "preparando" && mins(o.createdAt) >= 10 ? "text-red" : "text-fg-muted")}>{mins(o.createdAt)} min</span>
                            </div>
                            <ul className="mt-2 space-y-0.5 text-sm">
                              {o.items.map((i, k) => <li key={k}><span className="font-bold">{i.cantidad}×</span> {i.nombre}</li>)}
                            </ul>
                            {next && (
                              <button type="button" onClick={() => move(o, next.to)} className="mt-3 min-h-11 w-full rounded-xl bg-brown px-4 font-semibold text-white">{next.label}</button>
                            )}
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                  </ul>
                  {list.length === 0 && <p className="py-6 text-center text-[15px] text-fg-muted">Sin pedidos por ahora</p>}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
