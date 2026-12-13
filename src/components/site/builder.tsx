"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { animate, AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, MessageCircle, RotateCcw } from "lucide-react";
import { formatMoney } from "@/domain/pricing";
import { cn } from "@/lib/cn";
import type { PublicProduct } from "@/server/public";
import { priceLabel, withIva } from "./price";
import { SectionHeading } from "./reveal";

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
    ["maracuy", "#F7C531"], ["coco", "#F3EBDD"], ["ron", "#A8683A"], ["naranjilla", "#F29A3B"],
    ["mango", "#F5A524"], ["limon", "#CFE36A"], ["menta", "#8FD9C0"], ["cafe", "#8A5A36"],
  ];
  return map.find(([k]) => n.includes(k))?.[1] ?? FALLBACK[i % FALLBACK.length];
}
function toppingKind(name: string): "crema" | "grajeas" | "salsa" | "queso" {
  const n = norm(name);
  if (n.includes("chantilly") || n.includes("crema")) return "crema";
  if (n.includes("grajea") || n.includes("confite")) return "grajeas";
  if (n.includes("queso")) return "queso";
  return "salsa";
}

function AnimatedPrice({ cents }: { cents: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(cents);
  const prev = useRef(cents);
  useEffect(() => {
    if (reduce) { setShown(cents); prev.current = cents; return; }
    const c = animate(prev.current, cents, { duration: 0.45, ease: "easeOut", onUpdate: (v) => setShown(Math.round(v)) });
    prev.current = cents;
    return () => c.stop();
  }, [cents, reduce]);
  return <span aria-hidden>{formatMoney(shown)}</span>;
}

function Stack({ colors, toppings, cup }: { colors: string[]; toppings: ReturnType<typeof toppingKind>[]; cup: boolean }) {
  const topY = 150 - (Math.max(colors.length, 1) - 1) * 50;
  return (
    <svg viewBox="0 0 200 320" className="mx-auto h-full max-h-[22rem] w-full" role="img" aria-label={`Vista de tu helado con ${colors.length} ${colors.length === 1 ? "bola" : "bolas"}`}>
      {cup ? (
        <g>
          <path d="M45 175 H155 L140 300 Q138 310 128 310 H72 Q62 310 60 300 Z" fill="#ffffff" stroke="#61340E" strokeWidth="5" strokeLinejoin="round" />
          <path d="M52 215 H148" stroke="#BB1F34" strokeWidth="14" />
        </g>
      ) : (
        <g>
          <path d="M55 170 H145 L100 310 Z" fill="#E7C98A" stroke="#61340E" strokeWidth="5" strokeLinejoin="round" />
          <path d="M70 200 L112 252 M95 185 L122 222 M130 190 L90 245 M112 178 L82 222" stroke="#875C38" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        </g>
      )}
      <AnimatePresence>
        {colors.map((c, i) => (
          <motion.g
            key={`${i}-${c}`}
            initial={{ y: -90, opacity: 0, scale: 0.6 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -60, opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            style={{ transformOrigin: "100px 150px" }}
          >
            <path
              d={`M58 ${150 - i * 50} a42 42 0 0 1 84 0 q0 12 -9 16 q-6 14 -14 4 q-8 14 -16 2 q-8 12 -14 0 q-8 10 -14 -2 q-8 6 -13 -4 q-4 -1 -4 -16 Z`}
              fill={c}
              stroke="#61340E"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <ellipse cx="82" cy={128 - i * 50} rx="9" ry="5" fill="#fff" opacity=".55" transform={`rotate(-30 82 ${128 - i * 50})`} />
          </motion.g>
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {toppings.map((k, i) => (
          <motion.g key={`${k}-${i}`} initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ type: "spring", stiffness: 300, damping: 16 }}>
            {k === "crema" && <path d={`M80 ${topY - 36} q20 -34 40 0 q-5 -16 -20 -14 q-15 -2 -20 14 Z`} fill="#fff" stroke="#61340E" strokeWidth="3" />}
            {k === "grajeas" && ["#BB1F34", "#FBD356", "#7DCBE3", "#fff", "#BB1F34", "#FBD356"].map((col, j) => (
              <rect key={j} x={72 + j * 11} y={topY - 34 + (j % 2) * 9} width="9" height="4" rx="2" fill={col} stroke="#61340E" strokeWidth="1" transform={`rotate(${j * 40} ${76 + j * 11} ${topY - 30})`} />
            ))}
            {k === "salsa" && <path d={`M62 ${topY - 20} q38 -14 76 0 q4 14 -4 22 q-4 -12 -10 0 q-6 -10 -12 2 q-8 -12 -14 0 q-8 -8 -14 2 q-8 -4 -22 -26 Z`} fill="#4a240a" opacity=".92" />}
            {k === "queso" && [0, 1, 2, 3, 4, 5].map((j) => (
              <rect key={j} x={74 + j * 9} y={topY - 36 + (j % 3) * 7} width="10" height="3" rx="1.5" fill="#FBD356" stroke="#61340E" strokeWidth="1" transform={`rotate(${j * 25} ${79 + j * 9} ${topY - 34})`} />
            ))}
          </motion.g>
        ))}
      </AnimatePresence>
    </svg>
  );
}

export function Builder({
  bases, flavors, toppings, ivaRateBp, whatsapp, nombre,
}: { bases: PublicProduct[]; flavors: PublicProduct[]; toppings: PublicProduct[]; ivaRateBp: number; whatsapp?: string; nombre: string }) {
  const [baseId, setBaseId] = useState<number | null>(bases[0]?.id ?? null);
  const [fl, setFl] = useState<number[]>([]);
  const [tp, setTp] = useState<number[]>([]);

  const base = bases.find((b) => b.id === baseId);
  const chosenFl = fl.map((id) => flavors.find((f) => f.id === id)!).filter(Boolean);
  const chosenTp = tp.map((id) => toppings.find((t) => t.id === id)!).filter(Boolean);
  const subtotal = [base, ...chosenFl, ...chosenTp].reduce((s, p) => s + (p?.precioCents ?? 0), 0);
  const total = withIva(subtotal, ivaRateBp);
  const ready = chosenFl.length > 0;

  const colors = chosenFl.map((f) => flavorColor(f.nombre, flavors.indexOf(f)));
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

  const toggle = (list: number[], set: (v: number[]) => void, id: number, max?: number) => {
    if (list.includes(id)) set(list.filter((x) => x !== id));
    else if (!max || list.length < max) set([...list, id]);
  };

  return (
    <section id="arma" aria-label="Arma tu helado" className="relative scroll-mt-24 overflow-hidden bg-sky/25 py-16 dark:bg-surface sm:py-24">
      <div aria-hidden className="absolute -left-24 top-10 size-72 rounded-full bg-yellow/60 dark:bg-yellow/10" />
      <div aria-hidden className="absolute -right-20 bottom-10 size-80 rounded-full bg-red/15" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading kicker="Hazlo a tu gusto" title="Arma tu helado">
          Elige base, hasta {MAX_FLAVORS} sabores y toppings. El precio se actualiza al instante.
        </SectionHeading>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            {bases.length > 0 && (
              <fieldset className="rounded-card bg-surface p-5 shadow-sm">
                <legend className="flex items-center gap-3 font-display text-xl text-brown dark:text-fg">
                  <span className="grid size-9 place-items-center rounded-full bg-red text-white">1</span> Elige tu base
                </legend>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {bases.map((b) => (
                    <label key={b.id} className={cn("flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 transition has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-red", baseId === b.id ? "border-red bg-red/10" : "border-border hover:border-brown-light")}>
                      <input type="radio" name="base" className="sr-only" checked={baseId === b.id} onChange={() => setBaseId(b.id)} />
                      <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2", baseId === b.id ? "border-red bg-red text-white" : "border-brown-light")}>
                        {baseId === b.id && <Check className="size-4" aria-hidden />}
                      </span>
                      <span className="flex-1">
                        <span className="block font-display text-brown dark:text-fg">{b.nombre}</span>
                        <span className="block text-sm text-fg-muted">{b.descripcion}</span>
                      </span>
                      <span className="font-display text-brown dark:text-fg">{priceLabel(b.precioCents, ivaRateBp)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset className="rounded-card bg-surface p-5 shadow-sm">
              <legend className="flex items-center gap-3 font-display text-xl text-brown dark:text-fg">
                <span className="grid size-9 place-items-center rounded-full bg-red text-white">2</span> Elige tus sabores
                <span className="text-sm text-fg-muted">({chosenFl.length}/{MAX_FLAVORS})</span>
              </legend>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {flavors.map((f, i) => {
                  const on = fl.includes(f.id);
                  const blocked = !on && fl.length >= MAX_FLAVORS;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={on}
                      aria-disabled={blocked}
                      onClick={() => !blocked && toggle(fl, setFl, f.id, MAX_FLAVORS)}
                      className={cn("flex min-h-11 items-center gap-2 rounded-full border-2 py-1.5 pl-2 pr-4 text-sm transition", on ? "border-red bg-red/10 text-brown dark:text-fg" : "border-border text-brown hover:border-brown-light dark:text-fg", blocked && "opacity-45")}
                    >
                      <span className="size-6 rounded-full border-2 border-brown" style={{ background: flavorColor(f.nombre, i) }} aria-hidden />
                      {f.nombre.replace(/^Bola de /i, "")}
                      <span className="text-fg-muted">{priceLabel(f.precioCents, ivaRateBp)}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {toppings.length > 0 && (
              <fieldset className="rounded-card bg-surface p-5 shadow-sm">
                <legend className="flex items-center gap-3 font-display text-xl text-brown dark:text-fg">
                  <span className="grid size-9 place-items-center rounded-full bg-red text-white">3</span> Agrega toppings
                </legend>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {toppings.map((t) => {
                    const on = tp.includes(t.id);
                    return (
                      <button key={t.id} type="button" aria-pressed={on} onClick={() => toggle(tp, setTp, t.id)} className={cn("flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-sm transition", on ? "border-red bg-yellow text-brown" : "border-border text-brown hover:border-brown-light dark:text-fg")}>
                        {on && <Check className="size-4" aria-hidden />}
                        {t.nombre.replace(/^Topping /i, "")}
                        <span className={on ? "text-brown" : "text-fg-muted"}>+{priceLabel(t.precioCents, ivaRateBp)}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </div>

          <aside aria-label="Resumen de tu helado" className="lg:sticky lg:top-28 lg:self-start">
            <div className="overflow-hidden rounded-[2rem] border-2 border-brown bg-surface shadow-xl dark:border-beige">
              <div className="relative grid h-72 place-items-center bg-yellow/40 p-4 dark:bg-yellow/10">
                <div aria-hidden className="absolute size-52 rounded-full bg-sky/60" />
                <div className="relative h-full w-full">
                  <Stack colors={colors} toppings={kinds} cup={norm(base?.nombre ?? "").includes("vas")} />
                </div>
              </div>
              <div className="p-5">
                <p className="text-sm text-fg-muted">Tu helado</p>
                <ul className="mt-1 min-h-14 text-brown dark:text-fg">
                  {base && <li>{base.nombre}</li>}
                  {chosenFl.map((f) => <li key={f.id}>{f.nombre}</li>)}
                  {chosenTp.map((t) => <li key={t.id} className="text-fg-muted">+ {t.nombre}</li>)}
                  {!ready && <li className="text-fg-muted">Elige al menos un sabor para empezar.</li>}
                </ul>
                <div className="mt-3 flex items-end justify-between border-t border-border pt-3">
                  <span className="text-sm text-fg-muted">Total con IVA</span>
                  <span className="font-display text-4xl text-brown dark:text-yellow" aria-live="polite">
                    <AnimatedPrice cents={total} />
                    <span className="sr-only">{formatMoney(total)}</span>
                  </span>
                </div>
                <p className="mt-4 rounded-2xl bg-surface-2 p-3 text-sm text-brown dark:text-fg">
                  <strong className="font-display">Pídelo en caja:</strong> muestra este resumen en el mostrador y te lo preparamos al momento.
                </p>
                {wa ? (
                  <a
                    href={ready ? wa : undefined}
                    aria-disabled={!ready}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn("mt-3 flex min-h-12 items-center justify-center gap-2 rounded-full bg-red px-6 font-display text-lg text-white transition", ready ? "hover:brightness-110" : "pointer-events-none opacity-50")}
                  >
                    <MessageCircle className="size-5" aria-hidden /> Enviar por WhatsApp
                  </a>
                ) : null}
                {(fl.length > 0 || tp.length > 0) && (
                  <button type="button" onClick={() => { setFl([]); setTp([]); }} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 text-sm text-fg-muted hover:text-fg">
                    <RotateCcw className="size-4" aria-hidden /> Empezar de nuevo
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
