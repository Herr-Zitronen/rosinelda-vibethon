"use client";
import type { PublicPromotion } from "@/server/public";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle } from "./kit";
import { useStaggerIn } from "./motion/stagger-in";
import { ProductVisual } from "./product-visual";
import { Ficha } from "./ficha";

export function Promos({ items }: { items: PublicPromotion[] }) {
  const grid = useStaggerIn<HTMLDivElement>();
  if (items.length === 0) return null;
  return (
    <section id="promos" aria-label="Promociones" className={`relative isolate scroll-mt-20 overflow-hidden bg-bg ${SECTION_Y}`}>
      <p aria-hidden className="stroke-type absolute -top-2 left-0 -z-10 whitespace-nowrap font-display font-bold leading-none text-[clamp(7rem,22vw,20rem)] [--stroke:rgba(97,52,14,.14)]">PROMOS</p>
      <div className={CONTAINER}>
        <SectionTitle title="Promociones" label="Vigentes" meta={`${items.length} ${items.length === 1 ? "promoción" : "promociones"}`} />
        <div ref={grid} className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map((p, i) => (
            <div key={p.id} data-stag>
            <Ficha
              title={p.titulo}
              description={p.descripcion}
              tag={p.etiqueta}
              fallback={<ProductVisual src={p.imagenUrl} alt={p.titulo} seed={p.id + 1} sizes="(min-width:768px) 380px, 100vw" />}
              href="/pedido"
              aspect="aspect-[16/10]"
              sizes="(min-width:768px) 380px, 100vw"
            />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
