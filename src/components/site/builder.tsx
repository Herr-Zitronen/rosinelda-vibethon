"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { animate, AnimatePresence, motion } from "framer-motion";
import { Check, MessageCircle, RotateCcw } from "lucide-react";
import { formatMoney } from "@/domain/pricing";
import { cn } from "@/lib/cn";
import type { PublicProduct } from "@/server/public";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle } from "./kit";
import { useIsReducedMotion } from "./motion/hooks";
import { priceLabel, withIva } from "./price";

const MAX_FLAVORS = 3;
const FALLBACK = ["#F2788A", "#F7C531", "#7DCBE3", "#D9C090", "#F29A3B", "#BB1F34"];

function norm(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
/** Color decorativo de la bola según el nombre del sabor. */
function flavorColor(name: string, i: number): string {
  const n = norm(name);
  const map: [string, string][] = [
    ["vainilla", "#F6E3A8"], ["chocolate", "#6B3A1B"], ["mora", "#8E2F66"], ["fresa", "#F2788A"],
    ["maracuy", "#F7C531"], ["coco", "#F3EBDD"], ["ron", "#B98A5A"], ["naranjilla", "#F29A3B"],
    ["mango", "#F5A524"], ["limon", "#CFE36A"], ["menta", "#8FD9C0"], ["cafe", "#8A5A36"],
  ];
  return map.find(([k]) => n.includes(k))?.[1] ?? FALLBACK[i % FALLBACK.length];
}
type Kind = "crema" | "grajeas" | "salsa" | "queso";
function toppingKind(name: string): Kind {
  const n = norm(name);
  if (n.includes("chantilly") || n.includes("crema")) return "crema";
  if (n.includes("grajea") || n.includes("confite")) return "grajeas";
  if (n.includes("queso")) return "queso";
  return "salsa";
}

function AnimatedPrice({ cents }: { cents: number }) {
  const reduce = useIsReducedMotion();
  const [shown, setShown] = useState(cents);
  const prev = useRef(cents);
  useEffect(() => {
    if (reduce) { setShown(cents); prev.current = cents; return; }
    const c = animate(prev.current, cents, { duration: 0.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setShown(Math.round(v)) });
    prev.current = cents;
    return () => c.stop();
  }, [cents, reduce]);
  return <span aria-hidden className="tabular-nums">{formatMoney(shown)}</span>;
}

const SPRING = { type: "spring", stiffness: 170, damping: 18 } as const;
const SLOT = 50;
const SCOOP = "M56 6 A44 44 0 0 1 144 6" + " a9 9 0 0 1 -17.6 0".repeat(5) + " Z";

function Stack({ colors, kinds, cup }: { colors: { id: number; c: string }[]; kinds: Kind[]; cup: boolean }) {
  const n = colors.length;
  const topY = 168 - Math.max(n - 1, 0) * SLOT - 44; // parte alta de la última bola
  return (
    <svg viewBox="0 -24 200 354" className="h-full w-full" role="img" aria-label={n ? `Tu helado con ${n} ${n === 1 ? "bola" : "bolas"}` : "Un cono vacío listo para armar"}>
      <ellipse cx="100" cy="322" rx="46" ry="5" fill="#61340E" opacity=".15" />
      {cup ? (
        <g>
          <path d="M44 172 H156 L140 316 H60 Z" fill="#fff" stroke="#61340E" strokeWidth="4" strokeLinejoin="round" />
          <path d="M50 214 H150" stroke="#BB1F34" strokeWidth="14" />
        </g>
      ) : (
        <g>
          <clipPath id="cone-clip"><path d="M54 172 H146 L100 318 Z" /></clipPath>
          <path d="M54 172 H146 L100 318 Z" fill="#D9C090" />
          <g clipPath="url(#cone-clip)" stroke="#875C38" strokeWidth="2.5" opacity=".55">
            <path d="M40 190 L160 250 M40 220 L160 280 M40 250 L160 310 M160 190 L40 250 M160 220 L40 280 M160 250 L40 310" />
          </g>
          <path d="M54 172 H146 L100 318 Z" fill="none" stroke="#875C38" strokeWidth="4" strokeLinejoin="round" />
        </g>
      )}
      <AnimatePresence>
        {colors.map(({ id, c }, i) => (
          <motion.g
            key={id}
            initial={{ y: -260, opacity: 0 }}
            animate={{ y: -i * SLOT, opacity: 1 }}
            exit={{ y: -140 - i * SLOT, opacity: 0, transition: { duration: 0.25 } }}
            transition={SPRING}
            style={{ translate: "0 168px" }}
          >
            <path d={SCOOP} fill={c} stroke="#61340E" strokeWidth="4" strokeLinejoin="round" />
            <ellipse cx="80" cy="-22" rx="11" ry="6" fill="#fff" opacity=".5" transform="rotate(-30 80 -22)" />
          </motion.g>
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {n > 0 &&
          kinds.map((k, i) => (
            <motion.g key={`${k}-${i}`} initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={SPRING}>
              {k === "crema" && (
                <g transform={`translate(0 ${topY - 2})`}>
                  <path d="M72 6 Q70 -10 86 -10 Q86 -24 100 -24 Q114 -24 114 -10 Q130 -10 128 6 Q100 14 72 6 Z" fill="#fff" stroke="#61340E" strokeWidth="3" strokeLinejoin="round" />
                  <path d="M80 -2 Q100 6 120 -2" stroke="#E9DCC3" strokeWidth="3" fill="none" strokeLinecap="round" />
                </g>
              )}
              {k === "grajeas" &&
                ["#BB1F34", "#FBD356", "#7DCBE3", "#fff", "#BB1F34", "#FBD356", "#7DCBE3", "#fff"].map((col, j) => (
                  <rect key={j} x={70 + j * 8.5} y={topY + 8 + ((j * 7) % 14)} width="9" height="4" rx="2" fill={col} stroke="#61340E" strokeWidth="1" transform={`rotate(${j * 47} ${74 + j * 8.5} ${topY + 10 + ((j * 7) % 14)})`} />
                ))}
              {k === "salsa" && <path d={`M62 ${topY + 12} q38 -14 76 0 q6 10 -2 24 q-4 -12 -8 0 q-4 -16 -12 0 q-6 -12 -12 2 q-6 -14 -14 0 q-6 -8 -16 4 q-6 -14 -8 -30 Z`} fill="#4a240a" opacity=".92" />}
              {k === "queso" &&
                [0, 1, 2, 3, 4, 5].map((j) => (
                  <rect key={j} x={74 + j * 9} y={topY + 6 + (j % 3) * 7} width="10" height="3" rx="1.5" fill="#FBD356" stroke="#61340E" strokeWidth="1" transform={`rotate(${j * 25} ${79 + j * 9} ${topY + 8})`} />
                ))}
            </motion.g>
          ))}
      </AnimatePresence>
    </svg>
  );
}

const chip = "min-h-14 cursor-pointer select-none rounded-2xl border-2 px-4 text-left transition active:scale-[.97] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-red";

export function Builder({
  bases, flavors, toppings, ivaRateBp, whatsapp, nombre,
}: { bases: PublicProduct[]; flavors: PublicProduct[]; toppings: PublicProduct[]; ivaRateBp: number; whatsapp?: string; nombre: string }) {
  const [baseId, setBaseId] = useState<number | null>(bases[0]?.id ?? null);
  const [fl, setFl] = useState<number[]>([]);
  const [tp, setTp] = useState<number[]>([]);
  const [note, setNote] = useState("");

  const base = bases.find((b) => b.id === baseId);
  const chosenFl = fl.map((id) => flavors.find((f) => f.id === id)!).filter(Boolean);
  const chosenTp = tp.map((id) => toppings.find((t) => t.id === id)!).filter(Boolean);
  const subtotal = [base, ...chosenFl, ...chosenTp].reduce((s, p) => s + (p?.precioCents ?? 0), 0);
  const total = withIva(subtotal, ivaRateBp);
  const ready = chosenFl.length > 0;

  const colors = chosenFl.map((f) => ({ id: f.id, c: flavorColor(f.nombre, flavors.indexOf(f)) }));
  const kinds = chosenTp.map((t) => toppingKind(t.nombre));

  const message = useMemo(() => {
    const lines = [
      `Hola ${nombre}, quiero armar mi helado:`,
      base ? `- Base: ${base.nombre}` : null,
      `- Sabores: ${chosenFl.map((f) => f.nombre).join(", ")}`,
      chosenTp.length ? `- Toppings: ${chosenTp.map((t) => t.nombre).join(", ")}` : null,
      `Total: ${formatMoney(total)} (IVA incluido)`,
    ].filter(Boolean);
    return lines.join("\n");
  }, [base, chosenFl, chosenTp, total, nombre]);
  const wa = whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}` : null;

  const toggleFlavor = (id: number) => {
    if (fl.includes(id)) { setFl(fl.filter((x) => x !== id)); setNote(""); }
    else if (fl.length < MAX_FLAVORS) { setFl([...fl, id]); setNote(""); }
    else setNote(`Máximo ${MAX_FLAVORS} sabores. Quita uno para cambiarlo.`);
  };
  const toggleTopping = (id: number) => setTp(tp.includes(id) ? tp.filter((x) => x !== id) : [...tp, id]);

  const legend = "float-left flex w-full items-center gap-3 font-display text-2xl text-brown dark:text-fg";
  const num = "grid size-9 place-items-center rounded-full bg-red font-display text-lg text-white";

  return (
    <section id="arma-tu-helado" aria-label="Arma tu helado" className={`relative scroll-mt-20 overflow-hidden bg-sky/25 dark:bg-surface ${SECTION_Y}`}>
      <div aria-hidden className="absolute -left-24 top-10 size-72 rounded-full bg-yellow/60 dark:bg-yellow/10" />
      <div className={`${CONTAINER} relative`}>
        <SectionTitle title="Arma tu helado">
          Elige base, hasta {MAX_FLAVORS} sabores y toppings. Mira cómo cae cada bola y el precio se actualiza al instante.
        </SectionTitle>

        {bases.length + flavors.length + toppings.length === 0 && <p className="mt-12 text-body text-fg-muted">Todavía no hay ingredientes para armar tu helado. Pregunta en el mostrador y te lo preparamos.</p>}
        <div className="mt-12 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            {bases.length > 0 && (
              <fieldset className="rounded-[28px] bg-surface p-6 shadow-sm">
                <legend className={legend}><span className={num}>1</span> Elige tu base</legend>
                <div className="clear-both grid pt-5 gap-3 sm:grid-cols-2">
                  {bases.map((b) => {
                    const on = baseId === b.id;
                    return (
                      <label key={b.id} className={cn(chip, "flex items-center gap-3 py-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-red", on ? "border-red bg-red/10" : "border-border hover:border-brown-light")}>
                        <input type="radio" name="base" className="sr-only" checked={on} onChange={() => setBaseId(b.id)} />
                        <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2", on ? "border-red bg-red text-white" : "border-brown-light")}>
                          {on && <Check className="size-4" strokeWidth={2.5} aria-hidden />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-lg text-brown dark:text-fg">{b.nombre}</span>
                          {b.descripcion && <span className="block text-sm text-fg-muted">{b.descripcion}</span>}
                        </span>
                        <span className="font-display tabular-nums text-brown dark:text-fg">{priceLabel(b.precioCents, ivaRateBp)}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <fieldset className="rounded-[28px] bg-surface p-6 shadow-sm">
              <legend className={legend}>
                <span className={num}>{bases.length ? 2 : 1}</span> Elige tus sabores
                <span className="font-sans text-sm text-fg-muted">({chosenFl.length}/{MAX_FLAVORS})</span>
              </legend>
              <div className="clear-both grid pt-5 grid-cols-[repeat(auto-fill,minmax(min(100%,190px),1fr))] gap-3">
                {flavors.map((f, i) => {
                  const on = fl.includes(f.id);
                  const blocked = !on && fl.length >= MAX_FLAVORS;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={on}
                      aria-disabled={blocked}
                      onClick={() => toggleFlavor(f.id)}
                      className={cn(chip, "flex items-center gap-3 py-2", on ? "border-red bg-red/10" : "border-border hover:border-brown-light", blocked && "opacity-50")}
                    >
                      <span className="size-9 shrink-0 rounded-full border-2 border-brown" style={{ background: flavorColor(f.nombre, i) }} aria-hidden />
                      <span className="min-w-0 flex-1 text-brown dark:text-fg">
                        <span className="block leading-tight">{f.nombre.replace(/^Bola de /i, "")}</span>
                        <span className="block text-sm tabular-nums text-fg-muted">{priceLabel(f.precioCents, ivaRateBp)}</span>
                      </span>
                      {on && <Check className="size-5 shrink-0 text-red" strokeWidth={2.25} aria-hidden />}
                    </button>
                  );
                })}
              </div>
              <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-red dark:text-yellow">{note}</p>
            </fieldset>

            {toppings.length > 0 && (
              <fieldset className="rounded-[28px] bg-surface p-6 shadow-sm">
                <legend className={legend}><span className={num}>{bases.length ? 3 : 2}</span> Agrega toppings</legend>
                <div className="clear-both grid pt-5 grid-cols-[repeat(auto-fill,minmax(min(100%,190px),1fr))] gap-3">
                  {toppings.map((t) => {
                    const on = tp.includes(t.id);
                    return (
                      <button key={t.id} type="button" aria-pressed={on} onClick={() => toggleTopping(t.id)} className={cn(chip, "flex items-center gap-2 py-2", on ? "border-brown bg-yellow text-brown" : "border-border text-brown hover:border-brown-light dark:text-fg")}>
                        {on && <Check className="size-5 shrink-0" strokeWidth={2.25} aria-hidden />}
                        <span className="min-w-0 flex-1">
                          <span className="block leading-tight first-letter:uppercase"><span>{t.nombre.replace(/^Topping /i, "")}</span></span>
                          <span className={cn("block text-sm tabular-nums", on ? "text-brown" : "text-fg-muted")}>+{priceLabel(t.precioCents, ivaRateBp)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </div>

          <aside aria-label="Resumen de tu helado" className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-[28px] bg-surface ring-1 ring-border">
              <div className="relative grid h-[22rem] place-items-center bg-yellow/40 p-4 dark:bg-yellow/10">
                <div aria-hidden className="absolute size-60 rounded-full bg-sky/60" />
                <div className="relative h-[20rem] w-full max-w-[16rem]">
                  <Stack colors={colors} kinds={kinds} cup={norm(base?.nombre ?? "").includes("vas")} />
                </div>
              </div>
              <div className="p-6">
                <p className="text-sm text-fg-muted">Tu helado</p>
                <ul className="mt-1 min-h-14 text-brown dark:text-fg">
                  {base && <li>{base.nombre}</li>}
                  {chosenFl.map((f) => <li key={f.id}>{f.nombre}</li>)}
                  {chosenTp.map((t) => <li key={t.id} className="text-fg-muted">+ {t.nombre}</li>)}
                  {!ready && <li className="text-fg-muted">Elige al menos un sabor para empezar.</li>}
                </ul>
                <div className="mt-3 flex items-end justify-between border-t border-border pt-3">
                  <span className="text-sm text-fg-muted">Total con IVA</span>
                  <span className="font-display text-5xl text-brown dark:text-yellow" aria-live="polite">
                    <AnimatedPrice cents={total} />
                    <span className="sr-only">{formatMoney(total)}</span>
                  </span>
                </div>
                <p className="mt-4 rounded-2xl bg-surface-2 p-3 text-sm text-brown dark:text-fg">
                  <strong className="font-display">Pídelo en caja:</strong> muestra este resumen en el mostrador y te lo preparamos al momento.
                </p>
                {wa ? (
                  <a
                    href={wa}
                    aria-disabled={!ready}
                    tabIndex={ready ? undefined : -1}
                    onClick={(e) => { if (!ready) e.preventDefault(); }}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn("plate mt-4 flex min-h-12 items-center justify-center gap-2 border-2 border-brown bg-red px-6 font-display text-cta font-bold uppercase tracking-wide text-white focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-red", !ready && "pointer-events-none opacity-50")}
                  >
                    <MessageCircle className="size-5" strokeWidth={1.75} aria-hidden /> Enviar por WhatsApp
                  </a>
                ) : null}
                {(fl.length > 0 || tp.length > 0) && (
                  <button type="button" onClick={() => { setFl([]); setTp([]); setNote(""); }} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 text-sm text-fg-muted hover:text-fg">
                    <RotateCcw className="size-4" strokeWidth={1.75} aria-hidden /> Empezar de nuevo
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
