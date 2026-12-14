"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/domain/pricing";
import type { PublicProduct } from "@/server/public";
import { priceLabel, withIva } from "./price";
import { addToOrder } from "./order/use-order";
import { RollNumber } from "./order/roll-number";

const MAX_FLAVORS = 3;
const chip =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 border-2 border-brown px-4 text-left font-display text-base font-bold transition-colors duration-200 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-red";
const on = "text-white shadow-[3px_3px_0_var(--ink)]";
const off = "text-brown hover:bg-beige/40";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Chip con sello: al elegirlo escala .94→1 y la tinta barre de izquierda a derecha. */
function Chip({ selected, dimmed, onClick, children }: { selected: boolean; dimmed?: boolean; onClick: () => void; children: React.ReactNode }) {
  const btn = useRef<HTMLButtonElement>(null);
  const ink = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const b = btn.current;
    const i = ink.current;
    if (!b || !i) return;
    if (first.current) {
      first.current = false;
      gsap.set(i, { scaleX: selected ? 1 : 0 });
      return;
    }
    if (reduced()) {
      gsap.set(i, { scaleX: selected ? 1 : 0 });
      return;
    }
    if (selected) {
      gsap.set(i, { transformOrigin: "0% 50%" });
      gsap.to(i, { scaleX: 1, duration: 0.4, ease: "expo.out" });
      gsap.fromTo(b, { scale: 0.94 }, { scale: 1, duration: 0.45, ease: "back.out(2)" });
    } else {
      gsap.set(i, { transformOrigin: "100% 50%" });
      gsap.to(i, { scaleX: 0, duration: 0.25, ease: "power3.out" });
    }
  }, [selected]);

  const press = () => {
    if (dimmed) {
      if (btn.current && !reduced()) gsap.fromTo(btn.current, { x: -5 }, { x: 0, duration: 0.45, ease: "elastic.out(1.2,0.3)" });
      return;
    }
    onClick();
  };

  return (
    <button
      ref={btn}
      type="button"
      aria-pressed={selected}
      aria-disabled={dimmed || undefined}
      onClick={press}
      className={cn(chip, "relative overflow-hidden bg-white", selected ? on : off, dimmed && "cursor-not-allowed opacity-45 hover:bg-white")}
    >
      <span ref={ink} aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-brown" />
      <span className="relative z-[1] inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

function Group({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="mb-7">
      <h3 className="mb-3 font-display text-xl text-brown">
        {title} <small className="ml-1 font-sans text-sm font-semibold text-brown-light">{hint}</small>
      </h3>
      <div className="flex flex-wrap gap-3">{children}</div>
    </div>
  );
}

/** Arma tu helado: base, hasta 3 sabores y toppings; agrega una línea al ticket. */
export function Builder({
  bases, flavors, toppings, ivaRateBp,
}: { bases: PublicProduct[]; flavors: PublicProduct[]; toppings: PublicProduct[]; ivaRateBp: number }) {
  const [baseId, setBaseId] = useState<number | null>(bases[0]?.id ?? null);
  const [fl, setFl] = useState<number[]>([]);
  const [tp, setTp] = useState<number[]>([]);
  const [msg, setMsg] = useState("");

  const base = bases.find((b) => b.id === baseId);
  const chosenFl = fl.flatMap((id) => flavors.find((f) => f.id === id) ?? []);
  const chosenTp = tp.flatMap((id) => toppings.find((t) => t.id === id) ?? []);
  const subtotal = [base, ...chosenFl, ...chosenTp].reduce((s, p) => s + (p?.precioCents ?? 0), 0);
  const ready = chosenFl.length > 0;

  const clean = (s: string, re: RegExp) => s.replace(re, "");
  const toggleFlavor = (id: number) => {
    setMsg("");
    setFl(fl.includes(id) ? fl.filter((x) => x !== id) : fl.length < MAX_FLAVORS ? [...fl, id] : fl);
  };

  const submit = () => {
    if (!ready) return;
    const detalle = [
      base?.nombre,
      chosenFl.map((f) => clean(f.nombre, /^Bola de /i)).join(", "),
      chosenTp.length ? `+ ${chosenTp.map((t) => clean(t.nombre, /^Topping /i)).join(", ")}` : null,
    ].filter(Boolean).join(" · ");
    addToOrder({ key: `custom-${Date.now()}`, nombre: "Helado armado", detalle, priceCents: subtotal });
    setFl([]);
    setTp([]);
    setMsg("Agregado al ticket.");
  };

  return (
    <div>
      {bases.length > 0 && (
        <Group title="Base" hint="elige una">
          {bases.map((b) => (
            <Chip key={b.id} selected={baseId === b.id} onClick={() => setBaseId(b.id)}>
              {b.nombre} <small className="font-sans text-[13px] font-semibold opacity-80">{priceLabel(b.precioCents, ivaRateBp)}</small>
            </Chip>
          ))}
        </Group>
      )}
      <Group title="Sabores" hint={`${chosenFl.length} de ${MAX_FLAVORS}`}>
        {flavors.map((f) => {
          const sel = fl.includes(f.id);
          return (
            <Chip key={f.id} selected={sel} dimmed={!sel && fl.length >= MAX_FLAVORS} onClick={() => toggleFlavor(f.id)}>
              {clean(f.nombre, /^Bola de /i)} <small className="font-sans text-[13px] font-semibold opacity-80">{priceLabel(f.precioCents, ivaRateBp)}</small>
            </Chip>
          );
        })}
      </Group>
      {toppings.length > 0 && (
        <Group title="Toppings" hint="opcional">
          {toppings.map((t) => {
            const sel = tp.includes(t.id);
            return (
              <Chip key={t.id} selected={sel} onClick={() => setTp(sel ? tp.filter((x) => x !== t.id) : [...tp, t.id])}>
                {clean(t.nombre, /^Topping /i)} <small className="font-sans text-[13px] font-semibold opacity-80">+{priceLabel(t.precioCents, ivaRateBp)}</small>
              </Chip>
            );
          })}
        </Group>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" disabled={!ready} onClick={submit} className="plate min-h-12 px-6 font-display text-cta font-bold uppercase tracking-wide disabled:cursor-not-allowed disabled:opacity-50">
          <span>Agregar al ticket</span>
        </button>
        <span className="price-plate text-2xl" aria-label={`Precio con IVA ${formatMoney(withIva(subtotal, ivaRateBp))}`}>
          <RollNumber cents={withIva(subtotal, ivaRateBp)} />
        </span>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm font-semibold text-brown">
        {msg || (ready ? (fl.length >= MAX_FLAVORS ? "Máximo 3 sabores. Quita uno para cambiar." : "") : "Elige al menos un sabor para agregar.")}
      </p>
    </div>
  );
}
