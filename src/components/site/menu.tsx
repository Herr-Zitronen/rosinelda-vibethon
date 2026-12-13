"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";
import type { PublicCategory } from "@/server/public";
import { priceLabel } from "./price";
import Image from "next/image";
import { cutoutOf } from "./kit";
import { ProductVisual } from "./product-visual";
import { productColor } from "./routes";
import { TransitionLink } from "./transition";
import { slugify } from "@/lib/slug";

export function Menu({ categories, ivaRateBp }: { categories: PublicCategory[]; ivaRateBp: number }) {
  const [active, setActive] = useState(categories[0]?.id);
  const cat = categories.find((c) => c.id === active) ?? categories[0];
  if (!cat) return null;

  return (
    <section id="menu" aria-label="Carta" className="scroll-mt-24 bg-surface-2 pb-16 pt-4 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div role="tablist" aria-label="Categorías del menú" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
          {categories.map((c) => {
            const on = c.id === cat.id;
            return (
              <button
                key={c.id}
                role="tab"
                id={`tab-${c.id}`}
                aria-selected={on}
                aria-controls="menu-panel"
                onClick={() => setActive(c.id)}
                className={cn(
                  "relative min-h-11 shrink-0 rounded-full border-2 px-5 text-base transition",
                  on ? "border-red text-white" : "border-border bg-surface text-brown hover:border-brown-light dark:text-fg",
                )}
              >
                {on && <motion.span layoutId="menu-pill" className="absolute inset-0 -z-0 rounded-full bg-red" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                <span className="relative">{c.nombre}</span>
              </button>
            );
          })}
        </div>

        <div id="menu-panel" role="tabpanel" aria-labelledby={`tab-${cat.id}`}>
          <AnimatePresence mode="wait">
            <motion.ul
              key={cat.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {cat.products.map((p) => (
                <li key={p.id} className="group relative flex flex-col overflow-hidden rounded-[28px] border border-border bg-surface shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {cutoutOf(p) ? (
                      <div className="absolute inset-0 bg-beige/40 p-4 dark:bg-yellow/10">
                        <Image src={cutoutOf(p)!} alt={p.nombre} fill sizes="(min-width:1024px) 360px, (min-width:640px) 45vw, 100vw" className="object-contain p-3 drop-shadow-[0_12px_12px_rgba(61,32,8,.25)]" />
                      </div>
                    ) : (
                      <ProductVisual src={p.imagenUrl} alt={p.nombre} seed={p.id} sizes="(min-width:1024px) 360px, (min-width:640px) 45vw, 100vw" />
                    )}
                    <span className="absolute bottom-3 right-3 rounded-full bg-yellow px-3 py-1 font-display text-lg tabular-nums text-brown shadow">
                      {priceLabel(p.precioCents, ivaRateBp)}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-xl text-brown dark:text-fg">
                      <TransitionLink
                        href={`/menu/${slugify(p.nombre)}`}
                        color={productColor(p, cat)}
                        label={p.nombre}
                        className="after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-[28px] focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-red"
                      >
                        {p.nombre}
                      </TransitionLink>
                    </h3>
                    {p.descripcion && <p className="mt-1 text-sm leading-relaxed text-fg-muted">{p.descripcion}</p>}
                  </div>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
        <p className="mt-8 text-center text-sm text-fg-muted">Precios incluyen IVA.</p>
      </div>
    </section>
  );
}
