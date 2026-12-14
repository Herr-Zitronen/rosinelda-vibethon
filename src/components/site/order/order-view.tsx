"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import Image from "next/image";
import { formatMoney, roundHalfUp } from "@/domain/pricing";
import { cn } from "@/lib/cn";
import type { SiteProduct } from "@/lib/site-data";
import { Builder } from "../builder";
import { IconChat, IconX } from "../icons";
import { ProductVisual } from "../product-visual";
import { priceLabel } from "../price";
import { AddToOrder } from "./add-to-order";
import { RollNumber } from "./roll-number";
import { useOrder } from "./use-order";

type Tab = "carta" | "arma";
type Mode = "Retiro en el local" | "Entrega a domicilio";

export function OrderView({
  carta, bases, flavors, toppings, ivaRateBp, whatsapp, nombre,
}: {
  carta: SiteProduct[];
  bases: SiteProduct[];
  flavors: SiteProduct[];
  toppings: SiteProduct[];
  ivaRateBp: number;
  whatsapp?: string;
  nombre: string;
}) {
  const [tab, setTab] = useState<Tab>("carta");
  const [name, setName] = useState("");
  const [mode, setMode] = useState<Mode>("Retiro en el local");
  const [note, setNote] = useState("");
  const { lines, ready, remove: removeNow, inc: incNow, clear } = useOrder();
  const list = useRef<HTMLUListElement>(null);
  const seen = useRef<Set<string> | null>(null);

  // Las líneas nuevas se "imprimen" (clip-path desde arriba + caída de 6px). La carga inicial no anima.
  useEffect(() => {
    if (!ready) return;
    if (seen.current === null) {
      seen.current = new Set(lines.map((l) => l.key));
      return;
    }
    const fresh = lines.filter((l) => !seen.current!.has(l.key));
    seen.current = new Set(lines.map((l) => l.key));
    if (!fresh.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const l of fresh) {
      const el = list.current?.querySelector<HTMLElement>(`[data-line="${CSS.escape(l.key)}"]`);
      if (el) gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)", y: -6 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.55, ease: "expo.out", clearProps: "clipPath,transform" });
    }
  }, [lines, ready]);

  /** Colapsa la altura de la línea y luego aplica el cambio. */
  const collapse = (key: string, then: () => void) => {
    const el = list.current?.querySelector<HTMLElement>(`[data-line="${CSS.escape(key)}"]`);
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return then();
    gsap.to(el, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, duration: 0.3, ease: "power3.inOut", onComplete: then });
  };
  const remove = (key: string) => collapse(key, () => removeNow(key));
  const inc = (key: string, d: number) => {
    const l = lines.find((x) => x.key === key);
    if (l && l.q + d <= 0) collapse(key, () => incNow(key, d));
    else incNow(key, d);
  };

  const subtotal = lines.reduce((s, l) => s + l.priceCents * l.q, 0);
  const iva = roundHalfUp((subtotal * ivaRateBp) / 10000);
  const total = subtotal + iva;
  const hasBuilder = flavors.length > 0;
  const withIva = (c: number) => roundHalfUp(c + (c * ivaRateBp) / 10000);

  const message = useMemo(() => {
    if (!lines.length) return "";
    const out = [`Hola ${nombre}, quiero hacer este pedido:`];
    for (const l of lines) out.push(`• ${l.q}× ${l.nombre}${l.detalle ? ` (${l.detalle})` : ""}: ${formatMoney(withIva(l.priceCents * l.q))}`);
    out.push(`Subtotal sin IVA: ${formatMoney(subtotal)}`, `IVA: ${formatMoney(iva)}`, `Total: ${formatMoney(total)}`, `Modo: ${mode}`);
    if (name.trim()) out.push(`Nombre: ${name.trim()}`);
    if (note.trim()) out.push(`Nota: ${note.trim()}`);
    return out.join("\n");
  }, [lines, subtotal, iva, total, mode, name, note, nombre]);

  const wa = whatsapp && lines.length ? `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}` : null;
  const seg = "min-h-12 cursor-pointer px-5 font-display text-sm font-bold uppercase tracking-wide focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-red";

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
      <div>
        <div role="group" aria-label="Cómo pedir" className="mb-6 inline-flex border-2 border-brown">
          {([["carta", "De la carta"], ["arma", "Arma tu helado"]] as const).map(([k, label]) => (
            <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={cn(seg, tab === k ? "bg-brown text-white" : "bg-white text-brown")}>{label}</button>
          ))}
        </div>

        {tab === "carta" ? (
          carta.length ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,210px),1fr))] gap-4">
              {carta.map((p) => (
                <li key={p.id} className="flex flex-col border-2 border-ink bg-white shadow-[4px_4px_0_#2A1608]">
                  <div className="relative aspect-[5/4] border-b-2 border-ink bg-white">
                    {p.imagenRecorteUrl ? (
                      <Image src={p.imagenRecorteUrl} alt="" fill sizes="(min-width:1024px) 22vw, 50vw" className="object-contain p-3" />
                    ) : (
                      <ProductVisual src={p.imagenUrl} alt="" seed={p.id} sizes="(min-width:1024px) 22vw, 50vw" />
                    )}
                  </div>
                  <div className="flex flex-1 items-end justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="font-display text-lg leading-tight text-brown">{p.nombre}</p>
                      <p className="mt-2 inline-block border-2 border-brown bg-white px-2 py-0.5 font-display tabular-nums text-red shadow-[3px_3px_0_#61340E]">{priceLabel(p.precioCents, ivaRateBp)}</p>
                      {p.agotado && <p className="text-sm text-fg-muted">Agotado por hoy</p>}
                    </div>
                    <AddToOrder id={p.id} nombre={p.nombre} priceCents={p.precioCents} disabled={p.agotado} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-fg-muted">Todavía no hay productos en la carta.</p>
          )
        ) : hasBuilder ? (
          <Builder bases={bases} flavors={flavors} toppings={toppings} ivaRateBp={ivaRateBp} />
        ) : (
          <p className="text-fg-muted">Todavía no hay sabores disponibles para armar tu helado.</p>
        )}
      </div>

      <aside aria-label="Tu ticket" className="relative isolate lg:sticky lg:top-24">
        <div aria-hidden className="absolute inset-0 -z-10 -translate-x-1 -translate-y-1 border-2 border-ink bg-white" />
        <div className="border-2 border-ink bg-[#fffdf8] p-6 shadow-[6px_6px_0_var(--ink)]">
          <p className="text-sm font-semibold text-brown-light">{nombre}</p>
          <h2 className="font-display text-2xl text-brown">Ticket</h2>
          <p role="status" aria-live="polite" className="sr-only">{lines.length ? `${lines.length} líneas, total ${formatMoney(total)}` : "Ticket vacío"}</p>
          {!ready ? (
            <div className="my-4 space-y-2" aria-busy="true"><div className="h-10 animate-pulse bg-beige/50" /><div className="h-10 animate-pulse bg-beige/50" /></div>
          ) : lines.length === 0 ? (
            <p className="my-4 border-y-2 border-dashed border-beige py-6 text-sm text-fg-muted">Tu ticket está vacío. Agrega productos con el botón +.</p>
          ) : (
            <ul ref={list} className="my-4 border-t-2 border-dashed border-beige">
              {lines.map((l) => (
                <li key={l.key} data-line={l.key} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 overflow-hidden border-b border-dashed border-beige py-2">
                  <div className="min-w-0">
                    <p className="text-brown">{l.nombre}</p>
                    {l.detalle && <small className="block text-sm text-brown-light">{l.detalle}</small>}
                    <div className="mt-1 inline-flex items-center border border-brown">
                      <button type="button" aria-label={`Quitar uno de ${l.nombre}`} onClick={() => inc(l.key, -1)} className="size-8 text-brown">−</button>
                      <span className="min-w-6 text-center tabular-nums">{l.q}</span>
                      <button type="button" aria-label={`Sumar uno de ${l.nombre}`} onClick={() => inc(l.key, 1)} className="size-8 text-brown">+</button>
                    </div>
                  </div>
                  <RollNumber cents={withIva(l.priceCents * l.q)} className="text-brown" />
                  <button type="button" aria-label={`Quitar ${l.nombre} del ticket`} onClick={() => remove(l.key)} className="grid size-11 place-items-center text-brown-light hover:text-red"><IconX className="size-4" /></button>
                </li>
              ))}
            </ul>
          )}
          <dl className="grid grid-cols-[1fr_auto] gap-1 tabular-nums">
            <dt>Subtotal sin IVA</dt><dd><RollNumber cents={subtotal} /></dd>
            <dt>IVA</dt><dd><RollNumber cents={iva} /></dd>
            <dt className="mt-1 font-display text-3xl text-red">Total</dt><dd className="mt-1 font-display text-3xl text-red"><RollNumber cents={total} /></dd>
          </dl>

          <div className="mt-5 grid gap-1">
            <label htmlFor="ped-nombre" className="text-sm font-bold text-brown">Tu nombre</label>
            <input id="ped-nombre" className="field-line" autoComplete="name" placeholder="Ej. Ana" value={name} onChange={(e) => setName(e.target.value)} />
            <small className="text-sm text-brown-light">Para llamarte cuando esté listo.</small>
          </div>
          <div className="mt-4 grid gap-1">
            <label htmlFor="ped-modo" className="text-sm font-bold text-brown">¿Cómo lo recibes?</label>
            <select id="ped-modo" className="field-line" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option>Retiro en el local</option>
              <option>Entrega a domicilio</option>
            </select>
          </div>
          <div className="mt-4 grid gap-1">
            <label htmlFor="ped-nota" className="text-sm font-bold text-brown">Nota</label>
            <input id="ped-nota" className="field-line" placeholder="Sin chantilly, por favor" value={note} onChange={(e) => setNote(e.target.value)} />
            <small className="text-sm text-brown-light">Opcional.</small>
          </div>

          {message && <pre className="mt-4 max-h-44 overflow-auto whitespace-pre-wrap border border-beige bg-[#f6f1e6] p-3 font-mono text-[13px] leading-relaxed text-brown">{message}</pre>}

          <a
            href={wa ?? undefined}
            aria-disabled={!wa}
            tabIndex={wa ? undefined : -1}
            onClick={(e) => { if (!wa) e.preventDefault(); }}
            target="_blank"
            rel="noopener noreferrer"
            className={cn("plate mt-4 flex min-h-12 items-center justify-center gap-2 px-6 font-display text-cta font-bold uppercase tracking-wide", !wa && "pointer-events-none opacity-50")}
          >
            <IconChat className="size-5" /> Enviar por WhatsApp
          </a>
          {lines.length > 0 && (
            <button type="button" onClick={clear} className="mt-2 min-h-11 w-full text-sm text-fg-muted hover:text-fg">Vaciar ticket</button>
          )}
        </div>
      </aside>
    </div>
  );
}
