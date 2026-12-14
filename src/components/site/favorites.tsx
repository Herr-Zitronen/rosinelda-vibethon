"use client";
import type { PublicProduct } from "@/server/public";
import { slugify } from "@/lib/slug";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle } from "./kit";
import { useStaggerIn } from "./motion/stagger-in";
import { ProductTile } from "./product-tile";

/** `colors`: color de la ficha de cada producto (id -> hex) para la cortina de transición. */
export function Favorites({ items, ivaRateBp, colors = {} }: { items: PublicProduct[]; ivaRateBp: number; colors?: Record<number, string> }) {
  const grid = useStaggerIn<HTMLUListElement>();
  if (items.length === 0) return null;
  const list = items.slice(0, 4);
  return (
    <section id="favoritos" aria-label="Los favoritos de la casa" className={`scroll-mt-20 bg-bg ${SECTION_Y}`}>
      <div className={CONTAINER}>
        <SectionTitle title="Los favoritos de la casa" label="Favoritos" meta={`${list.length} elegidos`} />
        <ul ref={grid} className="mt-[clamp(40px,6vw,72px)] grid grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-4">
          {list.map((p, i) => (
            <li key={p.id} data-stag>
              <ProductTile
                p={p}
                ivaRateBp={ivaRateBp}
                href={`/menu/${slugify(p.nombre)}`}
                color={colors[p.id]}
                index={i}
                sizes="(min-width:1024px) 280px, 60vw"
                affordance="plus"
               
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
