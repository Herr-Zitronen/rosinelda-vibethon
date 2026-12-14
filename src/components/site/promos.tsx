"use client";
import { motion } from "framer-motion";
import type { PublicPromotion } from "@/server/public";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle } from "./kit";
import { useIsReducedMotion } from "./motion/hooks";
import { ProductVisual } from "./product-visual";
import { Ficha } from "./ficha";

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
              initial={reduce ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
            <Ficha
              title={p.titulo}
              description={p.descripcion}
              tag={p.etiqueta}
              fallback={<ProductVisual src={p.imagenUrl} alt={p.titulo} seed={p.id + 1} sizes="(min-width:768px) 380px, 100vw" />}
              href="/pedido"
              aspect="aspect-[16/10]"
              sizes="(min-width:768px) 380px, 100vw"
            />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
