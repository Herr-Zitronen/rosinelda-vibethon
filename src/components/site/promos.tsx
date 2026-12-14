"use client";
import { motion } from "framer-motion";
import type { PublicPromotion } from "@/server/public";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle } from "./kit";
import { useIsReducedMotion } from "./motion/hooks";
import { DUR, EASE } from "./motion/tokens";
import { ProductVisual } from "./product-visual";
import { Sticker } from "./sticker";

export function Promos({ items }: { items: PublicPromotion[] }) {
  const reduce = useIsReducedMotion();
  if (items.length === 0) return null;
  return (
    <section id="promos" aria-label="Promociones" className={`scroll-mt-20 bg-bg ${SECTION_Y}`}>
      <div className={CONTAINER}>
        <SectionTitle title="Promociones" label="Vigentes" meta={`${items.length} ${items.length === 1 ? "promoción" : "promociones"}`} />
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
              transition={{ duration: DUR.slow, delay: i * 0.1, ease: EASE.expo }}
              className="overflow-hidden border-2 border-brown bg-white"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <motion.div
                  className="absolute inset-0"
                  variants={{ hidden: { scale: 1.18 }, show: { scale: 1 } }}
                  transition={{ duration: DUR.slow + 0.5, delay: i * 0.1, ease: EASE.expo }}
                >
                  <ProductVisual src={p.imagenUrl} alt={p.titulo} seed={p.id + 1} sizes="(min-width:768px) 380px, 100vw" />
                </motion.div>
                {p.etiqueta && (
                  <Sticker className="absolute left-4 top-4">{p.etiqueta}</Sticker>
                )}
              </div>
              <div className="p-6">
                <h3 className="font-display text-h3 text-brown dark:text-fg">{p.titulo}</h3>
                <p className="mt-2 text-body text-fg-muted">{p.descripcion}</p>
              </div>
            </motion.article>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
