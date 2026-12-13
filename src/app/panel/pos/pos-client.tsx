"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { IceCream, Minus, Plus, Search, ShoppingBag, Trash2, X } from "lucide-react";
import { computeTotals, formatMoney } from "@/domain/pricing";
import { cn } from "@/lib/cn";
import { PaySheet, type CustomerPayload, type DiscountPayload, type SaleOk } from "./pay-sheet";
import { Ticket } from "./ticket";

export type PosCategory = { id: number; nombre: string };
export type PosProduct = {
  id: number;
  nombre: string;
  precioCents: number;
  imagenUrl: string | null;
  categoryId: number;
  maxQty: number;
};

type Customer = { enabled: boolean; identificacion: string; nombre: string; email: string };

function dollarsToCents(text: string): number | null {
  const t = text.trim().replace(",", ".");
  if (!/^\d+(\.\d{0,2})?$/.test(t)) return null;
  return Math.round(parseFloat(t) * 100);
}

function ProductImage({ src, alt }: { src: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-surface-2 text-fg-muted" aria-hidden>
        <IceCream className="h-10 w-10" />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 45vw, (max-width: 1280px) 22vw, 15vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

export function PosClient({
  products,
  categories,
  ivaRateBp,
}: {
  products: PosProduct[];
  categories: PosCategory[];
  ivaRateBp: number;
}) {
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [catId, setCatId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [discMode, setDiscMode] = useState<"percent" | "fixed">("percent");
  const [discText, setDiscText] = useState("");
  const [customer, setCustomer] = useState<Customer>({ enabled: false, identificacion: "", nombre: "", email: "" });
  const [cartOpen, setCartOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [sale, setSale] = useState<SaleOk | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) => (catId === null || p.categoryId === catId) && (!q || p.nombre.toLowerCase().includes(q)),
    );
  }, [products, catId, query]);

  const flash = useCallback((m: string) => {
    setNotice(m);
    window.setTimeout(() => setNotice(null), 2500);
  }, []);

  const setQty = useCallback(
    (id: number, qty: number) => {
      const p = byId.get(id);
      if (!p) return;
      const cap = Math.min(99, p.maxQty);
      if (qty > cap) {
        flash(cap === 0 ? `${p.nombre}: agotado` : `${p.nombre}: solo alcanza para ${cap}`);
        qty = cap;
      }
      setCart((c) => {
        const n = { ...c };
        if (qty <= 0) delete n[id];
        else n[id] = qty;
        return n;
      });
    },
    [byId, flash],
  );

  const add = useCallback((id: number) => setQty(id, (cart[id] ?? 0) + 1), [cart, setQty]);

  // Atajo "/" para enfocar la búsqueda
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (e.key === "/" && !typing && !payOpen && !sale) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [payOpen, sale]);

  const cartLines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, quantity]) => ({ product: byId.get(Number(id))!, quantity }))
        .filter((l) => l.product),
    [cart, byId],
  );
  const itemCount = cartLines.reduce((s, l) => s + l.quantity, 0);

  // Descuento
  let discount: DiscountPayload | null = null;
  let discError: string | null = null;
  if (discText.trim() !== "") {
    if (discMode === "percent") {
      const t = discText.trim();
      const n = Number(t);
      if (/^\d{1,3}$/.test(t) && n >= 0 && n <= 100) discount = n > 0 ? { type: "percent", value: n } : null;
      else discError = "Ingresa un % entero entre 0 y 100";
    } else {
      const c = dollarsToCents(discText);
      if (c === null) discError = "Monto inválido (ej. 1.50)";
      else discount = c > 0 ? { type: "fixed", value: c } : null;
    }
  }

  const totals = useMemo(
    () =>
      computeTotals(
        cartLines.map((l) => ({ unitPriceCents: l.product.precioCents, quantity: l.quantity })),
        { ivaRateBp, discount },
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cartLines, ivaRateBp, discMode, discText],
  );

  // Cliente
  let customerPayload: CustomerPayload | null = null;
  let customerError: string | null = null;
  if (customer.enabled) {
    const idOk = /^\d{10}(\d{3})?$/.test(customer.identificacion.trim());
    const nameOk = customer.nombre.trim().length >= 2;
    const mail = customer.email.trim();
    const mailOk = mail === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
    if (!idOk) customerError = "Cédula (10) o RUC (13) dígitos";
    else if (!nameOk) customerError = "Ingresa el nombre del cliente";
    else if (!mailOk) customerError = "Correo inválido";
    else customerPayload = { identificacion: customer.identificacion.trim(), nombre: customer.nombre.trim(), email: mail || undefined };
  }

  const canCharge = cartLines.length > 0 && !discError && !(customer.enabled && !customerPayload);

  function newSale() {
    setCart({});
    setDiscText("");
    setCustomer({ enabled: false, identificacion: "", nombre: "", email: "" });
    setSale(null);
    setPayOpen(false);
    setCartOpen(false);
    setQuery("");
    setTimeout(() => searchRef.current?.focus(), 50);
  }

  const cartPanel = (idp: string) => (
    <CartPanel
      idp={idp}
      lines={cartLines}
      totals={totals}
      ivaRateBp={ivaRateBp}
      setQty={setQty}
      discMode={discMode}
      setDiscMode={setDiscMode}
      discText={discText}
      setDiscText={setDiscText}
      discError={discError}
      customer={customer}
      setCustomer={setCustomer}
      customerError={customerError}
      canCharge={canCharge}
      onCharge={() => setPayOpen(true)}
      onClear={() => setCart({})}
    />
  );

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_400px]">
      <section aria-label="Productos" className="min-w-0 pb-24 md:pb-0">
        <div className="sticky top-0 z-20 -mx-4 -mt-4 space-y-2 bg-surface-2/95 px-4 pb-3 pt-4 backdrop-blur sm:-mx-6 sm:-mt-6 sm:px-6 sm:pt-6 lg:-mx-8 lg:-mt-8 lg:px-8 lg:pt-8">
          <h1 className="font-display text-2xl font-bold">Punto de venta</h1>
          <div className="relative">
            <label htmlFor="pos-search" className="sr-only">
              Buscar producto
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-fg-muted" aria-hidden />
            <input
              id="pos-search"
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const first = visible.find((p) => p.maxQty > 0);
                  if (first) {
                    e.preventDefault();
                    add(first.id);
                  }
                }
              }}
              placeholder='Buscar producto… (atajo "/", Enter agrega el primero)'
              className="h-12 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-base text-fg placeholder:text-fg-muted"
              autoComplete="off"
            />
          </div>
          <div role="tablist" aria-label="Categorías" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {[{ id: null as number | null, nombre: "Todos" }, ...categories].map((c) => {
              const active = catId === c.id;
              return (
                <button
                  key={c.id ?? "all"}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCatId(c.id)}
                  className={cn(
                    "h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors",
                    active ? "border-red bg-red text-white" : "border-border bg-surface text-fg hover:bg-surface-2",
                  )}
                >
                  {c.nombre}
                </button>
              );
            })}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="mt-8 text-center text-fg-muted" role="status">
            No hay productos que coincidan.
          </p>
        ) : (
          <ul className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
            {visible.map((p) => {
              const qty = cart[p.id] ?? 0;
              const out = p.maxQty <= 0;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    disabled={out}
                    onClick={() => add(p.id)}
                    aria-label={`${p.nombre}, ${formatMoney(p.precioCents)}${out ? ", agotado" : qty ? `, ${qty} en el pedido` : ""}`}
                    className={cn(
                      "relative flex w-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface text-left shadow-sm transition active:scale-[0.97]",
                      out ? "opacity-60" : "hover:shadow-md",
                      qty > 0 && "ring-2 ring-red",
                    )}
                  >
                    <div className="relative aspect-[4/3] w-full">
                      <ProductImage src={p.imagenUrl} alt="" />
                      {out && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/55 font-display text-lg font-bold text-white">
                          Agotado
                        </span>
                      )}
                      {qty > 0 && (
                        <motion.span
                          key={qty}
                          initial={{ scale: 0.5 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 500, damping: 18 }}
                          className="absolute right-2 top-2 flex h-8 min-w-8 items-center justify-center rounded-full bg-red px-2 font-display text-base font-bold text-white shadow"
                        >
                          {qty}
                        </motion.span>
                      )}
                    </div>
                    <div className="flex min-h-[4.5rem] flex-col justify-between gap-1 p-3">
                      <span className="line-clamp-2 text-sm font-semibold leading-tight">{p.nombre}</span>
                      <span className="font-display text-lg font-bold">{formatMoney(p.precioCents)}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <aside aria-label="Pedido" className="hidden md:block">
        <div className="sticky top-6 max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-[var(--radius-card)] border border-border bg-surface p-4 shadow-sm">
          {cartPanel("d")}
        </div>
      </aside>

      {/* Barra inferior móvil */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface p-3 md:hidden">
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex h-14 w-full items-center justify-between rounded-xl bg-red px-5 font-display text-lg font-bold text-white"
        >
          <span className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" aria-hidden /> Ver pedido ({itemCount})
          </span>
          <span>{formatMoney(totals.totalCents)}</span>
        </button>
      </div>

      <AnimatePresence>
        {cartOpen && (
          <motion.div
            className="fixed inset-0 z-40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/50" onClick={() => setCartOpen(false)} aria-hidden />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Pedido"
              className="absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-3xl bg-surface p-4 text-fg shadow-2xl"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
            >
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Cerrar pedido"
                className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-2"
              >
                <X className="h-5 w-5" />
              </button>
              {cartPanel("m")}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center md:bottom-6">
        <AnimatePresence>
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-full bg-brown px-4 py-2 text-sm font-semibold text-white shadow-lg"
            >
              {notice}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {payOpen && !sale && (
          <PaySheet
            totals={totals}
            lines={cartLines.map((l) => ({ productId: l.product.id, quantity: l.quantity }))}
            discount={discount}
            customer={customerPayload}
            onClose={() => setPayOpen(false)}
            onSuccess={(r) => {
              setSale(r);
              setPayOpen(false);
              router.refresh();
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>{sale && <Ticket sale={sale} onNew={newSale} />}</AnimatePresence>
    </div>
  );
}

function CartPanel(props: {
  idp: string;
  lines: { product: PosProduct; quantity: number }[];
  totals: ReturnType<typeof computeTotals>;
  ivaRateBp: number;
  setQty: (id: number, q: number) => void;
  discMode: "percent" | "fixed";
  setDiscMode: (m: "percent" | "fixed") => void;
  discText: string;
  setDiscText: (t: string) => void;
  discError: string | null;
  customer: Customer;
  setCustomer: (c: Customer) => void;
  customerError: string | null;
  canCharge: boolean;
  onCharge: () => void;
  onClear: () => void;
}) {
  const { idp, lines, totals, customer, setCustomer } = props;
  const inputCls = "h-11 w-full rounded-lg border border-border bg-surface px-3 text-base text-fg";
  const iva = `${(props.ivaRateBp / 100).toString().replace(/\.0+$/, "")}%`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pr-12 md:pr-0">
        <h2 className="font-display text-xl font-bold">Pedido</h2>
        {lines.length > 0 && (
          <button type="button" onClick={props.onClear} className="h-11 px-2 text-sm font-semibold text-fg-muted underline">
            Vaciar
          </button>
        )}
      </div>

      {lines.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-fg-muted">
          Toca un producto para agregarlo.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {lines.map(({ product: p, quantity }) => (
            <li key={p.id} className="py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{p.nombre}</p>
                  <p className="text-sm text-fg-muted">{formatMoney(p.precioCents)} c/u</p>
                </div>
                <p className="font-display font-bold">{formatMoney(p.precioCents * quantity)}</p>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => props.setQty(p.id, quantity - 1)}
                  aria-label={`Quitar una unidad de ${p.nombre}`}
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-border hover:bg-surface-2"
                >
                  <Minus className="h-5 w-5" />
                </button>
                <span className="w-8 text-center font-display text-lg font-bold" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => props.setQty(p.id, quantity + 1)}
                  aria-label={`Agregar una unidad de ${p.nombre}`}
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-border hover:bg-surface-2"
                >
                  <Plus className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => props.setQty(p.id, 0)}
                  aria-label={`Eliminar ${p.nombre} del pedido`}
                  className="ml-auto flex h-11 w-11 items-center justify-center rounded-lg text-red hover:bg-surface-2"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Descuento</legend>
        <div className="flex gap-2">
          <div role="group" aria-label="Tipo de descuento" className="flex overflow-hidden rounded-lg border border-border">
            {(["percent", "fixed"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={props.discMode === m}
                onClick={() => {
                  props.setDiscMode(m);
                  props.setDiscText("");
                }}
                className={cn("h-11 w-12 text-base font-bold", props.discMode === m ? "bg-brown text-white dark:bg-beige dark:text-brown" : "bg-surface")}
              >
                {m === "percent" ? "%" : "$"}
              </button>
            ))}
          </div>
          <label htmlFor={`${idp}-disc`} className="sr-only">
            Valor del descuento
          </label>
          <input
            id={`${idp}-disc`}
            inputMode="decimal"
            value={props.discText}
            onChange={(e) => props.setDiscText(e.target.value)}
            placeholder={props.discMode === "percent" ? "0 a 100" : "0.00"}
            aria-invalid={!!props.discError}
            className={inputCls}
          />
        </div>
        {props.discError && (
          <p role="alert" className="text-sm text-red">
            {props.discError}
          </p>
        )}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Cliente</legend>
        <div role="group" aria-label="Tipo de cliente" className="grid grid-cols-2 overflow-hidden rounded-lg border border-border">
          {[false, true].map((en) => (
            <button
              key={String(en)}
              type="button"
              aria-pressed={customer.enabled === en}
              onClick={() => setCustomer({ ...customer, enabled: en })}
              className={cn("h-11 text-sm font-semibold", customer.enabled === en ? "bg-brown text-white dark:bg-beige dark:text-brown" : "bg-surface")}
            >
              {en ? "Con datos" : "Consumidor final"}
            </button>
          ))}
        </div>
        {customer.enabled && (
          <div className="space-y-2">
            <div>
              <label htmlFor={`${idp}-ced`} className="text-sm">Cédula / RUC</label>
              <input
                id={`${idp}-ced`}
                inputMode="numeric"
                maxLength={13}
                value={customer.identificacion}
                onChange={(e) => setCustomer({ ...customer, identificacion: e.target.value.replace(/\D/g, "") })}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor={`${idp}-nom`} className="text-sm">Nombre</label>
              <input
                id={`${idp}-nom`}
                value={customer.nombre}
                maxLength={120}
                onChange={(e) => setCustomer({ ...customer, nombre: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor={`${idp}-mail`} className="text-sm">Correo (opcional)</label>
              <input
                id={`${idp}-mail`}
                type="email"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                className={inputCls}
              />
            </div>
            {props.customerError && (
              <p role="alert" className="text-sm text-red">
                {props.customerError}
              </p>
            )}
          </div>
        )}
      </fieldset>

      <div className="sticky bottom-0 -mx-4 -mb-4 space-y-3 border-t border-border bg-surface px-4 pb-4 pt-3">
      <dl className="space-y-1 text-sm">
        <Row k="Subtotal" v={formatMoney(totals.subtotalCents)} />
        <Row k="Descuento" v={totals.discountCents ? `− ${formatMoney(totals.discountCents)}` : formatMoney(0)} />
        <Row k="Base" v={formatMoney(totals.baseCents)} />
        <Row k={`IVA (${iva})`} v={formatMoney(totals.ivaCents)} />
        <div className="flex items-baseline justify-between pt-2">
          <dt className="font-display text-lg font-bold">Total</dt>
          <dd className="font-display text-4xl font-bold">{formatMoney(totals.totalCents)}</dd>
        </div>
      </dl>

      <button
        type="button"
        disabled={!props.canCharge}
        onClick={props.onCharge}
        className="h-14 w-full rounded-xl bg-red font-display text-xl font-bold text-white shadow transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Cobrar {formatMoney(totals.totalCents)}
      </button>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-fg-muted">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}
