"use client";
import { motion } from "framer-motion";
import type { PublicPromotion } from "@/server/public";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle } from "./kit";
import { useIsReducedMotion } from "./motion/hooks";
import { ProductVisual } from "./product-visual";

export function Promos({ items }: { items: PublicPromotion[] }) {
  const reduce = useIsReducedMotion();
  if (items.length === 0) return null;
  return (
    <section id="promos" aria-label="Promociones" className={`scroll-mt-20 bg-bg ${SECTION_Y}`}>
      <div className={CONTAINER}>
        <SectionTitle kicker="Aprovecha" title="Promociones" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map((p, i) => (
            <motion.div
              key={p.id}
              initial={reduce ? false : "hidden"}
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
            >
            <motion.article
              variants={{ hidden: { clipPath: "circle(0% at 50% 40%)" }, show: { clipPath: "circle(100% at 50% 40%)" } }}
              transition={{ duration: 1.1, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden rounded-[28px] bg-surface shadow-[0_24px_48px_-28px_rgba(61,32,8,.45)] ring-1 ring-border"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <motion.div
                  className="absolute inset-0"
                  variants={{ hidden: { scale: 1.18 }, show: { scale: 1 } }}
                  transition={{ duration: 1.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ProductVisual src={p.imagenUrl} alt={p.titulo} seed={p.id + 1} sizes="(min-width:768px) 380px, 100vw" />
                </motion.div>
                {p.etiqueta && (
                  <span className="absolute left-4 top-4 rounded-full bg-yellow px-4 py-1.5 font-display text-base text-brown shadow-md">{p.etiqueta}</span>
                )}
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl leading-tight text-brown dark:text-fg">{p.titulo}</h3>
                <p className="mt-2 text-[17px] leading-[1.6] text-fg-muted">{p.descripcion}</p>
              </div>
            </motion.article>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
