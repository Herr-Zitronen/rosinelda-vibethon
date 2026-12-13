"use client";
import { motion } from "framer-motion";
import type { PublicProduct } from "@/server/public";
import { slugify } from "@/lib/slug";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle } from "./kit";
import { useIsReducedMotion } from "./motion/hooks";
import { DUR, EASE } from "./motion/tokens";
import { ProductTile } from "./product-tile";

/** `colors`: color de la ficha de cada producto (id -> hex) para la cortina de transición. */
export function Favorites({ items, ivaRateBp, colors = {} }: { items: PublicProduct[]; ivaRateBp: number; colors?: Record<number, string> }) {
  const reduce = useIsReducedMotion();
  if (items.length === 0) return null;
  const list = items.slice(0, 4);
  return (
    <section id="favoritos" aria-label="Los favoritos de la casa" className={`scroll-mt-20 bg-bg ${SECTION_Y}`}>
      <div className={CONTAINER}>
        <SectionTitle title="Los favoritos de la casa" />
        <ul className="mt-[clamp(40px,6vw,72px)] grid grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-4">
          {list.map((p, i) => (
            <motion.li
              key={p.id}
              initial={reduce ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: DUR.enter, delay: i * 0.08, ease: EASE.expo }}
            >
              <ProductTile
                p={p}
                ivaRateBp={ivaRateBp}
                href={`/menu/${slugify(p.nombre)}`}
                color={colors[p.id]}
                index={i}
                sizes="(min-width:1024px) 280px, 60vw"
                affordance="plus"
                className="bg-surface-2"
              />
            </motion.li>
          ))}
        </ul>
        <p className="mt-8 text-body text-fg-muted">Precios con IVA incluido.</p>
      </div>
    </section>
  );
}
