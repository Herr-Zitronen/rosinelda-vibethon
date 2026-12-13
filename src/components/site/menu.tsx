"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";
import type { PublicCategory } from "@/server/public";
import { ProductTile } from "./product-tile";
import { productColor } from "./routes";
import { slugify } from "@/lib/slug";
import { DUR, EASE } from "./motion/tokens";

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
                  "relative min-h-11 shrink-0 rounded-full border-2 px-5 text-base transition-colors",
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
              transition={{ duration: DUR.micro + 0.05, ease: EASE.soft }}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {cat.products.map((p, i) => (
                <li key={p.id}>
                  <ProductTile
                    p={p}
                    ivaRateBp={ivaRateBp}
                    href={`/menu/${slugify(p.nombre)}`}
                    color={productColor(p, cat)}
                    index={i}
                    sizes="(min-width:1024px) 360px, (min-width:640px) 45vw, 100vw"
                    sticker={p.destacado ? "Favorito" : undefined}
                    className="bg-surface"
                  />
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
        <p className="mt-8 text-body text-fg-muted">Precios con IVA incluido.</p>
      </div>
    </section>
  );
}
