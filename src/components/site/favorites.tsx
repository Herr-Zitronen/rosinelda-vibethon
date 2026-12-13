"use client";
import { motion } from "framer-motion";
import type { PublicProduct } from "@/server/public";
import { priceLabel } from "./price";
import { ProductVisual } from "./product-visual";
import { Reveal, SectionHeading } from "./reveal";

export function Favorites({ items, ivaRateBp }: { items: PublicProduct[]; ivaRateBp: number }) {
  if (items.length === 0) return null;
  const [first, ...rest] = items.slice(0, 5);
  return (
    <section id="favoritos" aria-label="Los favoritos de la casa" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading kicker="Lo más pedido" title="Los favoritos de la casa" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
        <FavCard p={first} ivaRateBp={ivaRateBp} idx={0} className="sm:col-span-2 lg:row-span-2 min-h-[22rem] lg:min-h-0" big />
        {rest.map((p, i) => (
          <FavCard key={p.id} p={p} ivaRateBp={ivaRateBp} idx={i + 1} className="min-h-64" />
        ))}
      </div>
    </section>
  );
}

function FavCard({ p, ivaRateBp, idx, className, big }: { p: PublicProduct; ivaRateBp: number; idx: number; className?: string; big?: boolean }) {
  return (
    <Reveal delay={idx * 0.07} className={`h-full ${className ?? ""}`}>
      <motion.article
        whileHover={{ y: -6 }}
        className="group relative h-full overflow-hidden rounded-[1.75rem] bg-brown shadow-lg"
      >
        <ProductVisual src={p.imagenUrl} alt={p.nombre} seed={p.id} sizes={big ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2a1409]/90 via-[#2a1409]/20 to-transparent" aria-hidden />
        <span className="absolute right-3 top-3 rounded-full bg-yellow px-3 py-1 font-display text-lg text-brown shadow">{priceLabel(p.precioCents, ivaRateBp)}</span>
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <h3 className={`font-display ${big ? "text-3xl sm:text-4xl" : "text-xl"}`}>{p.nombre}</h3>
          <p className={`mt-1 text-white/90 ${big ? "max-w-md" : "line-clamp-2 text-sm"}`}>{p.descripcion}</p>
        </div>
      </motion.article>
    </Reveal>
  );
}
