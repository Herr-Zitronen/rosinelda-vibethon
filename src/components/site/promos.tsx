"use client";
import { motion } from "framer-motion";
import type { PublicPromotion } from "@/server/public";
import { ProductVisual } from "./product-visual";
import { Reveal, SectionHeading } from "./reveal";

export function Promos({ items }: { items: PublicPromotion[] }) {
  if (items.length === 0) return null;
  return (
    <section id="promos" aria-label="Promociones" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading kicker="Aprovecha" title="Promociones" />
      <div className="grid gap-6 md:grid-cols-3">
        {items.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.08}>
            <motion.article whileHover={{ y: -6, rotate: i % 2 ? 0.6 : -0.6 }} className="group h-full overflow-hidden rounded-card border-2 border-brown bg-surface shadow-[6px_6px_0_var(--brand-brown)] dark:border-beige dark:shadow-[6px_6px_0_var(--brand-red)]">
              <div className="relative aspect-[16/10] overflow-hidden">
                <ProductVisual src={p.imagenUrl} alt={p.titulo} seed={p.id + 1} sizes="(min-width:768px) 380px, 100vw" />
                {p.etiqueta && (
                  <span className="absolute left-3 top-3 -rotate-3 rounded-full bg-yellow px-4 py-1 font-display text-lg text-brown shadow-md">{p.etiqueta}</span>
                )}
              </div>
              <div className="p-5">
                <h3 className="font-display text-2xl text-brown dark:text-fg">{p.titulo}</h3>
                <p className="mt-2 text-fg-muted">{p.descripcion}</p>
              </div>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
