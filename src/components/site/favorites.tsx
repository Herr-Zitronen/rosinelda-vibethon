"use client";
import { useRef, type PointerEvent } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { Plus } from "lucide-react";
import type { PublicProduct } from "@/server/public";
import { CONTAINER, SECTION_Y } from "./layout";
import { SectionTitle, cutoutOf } from "./kit";
import { useFinePointer, useIsReducedMotion } from "./motion/hooks";
import { priceLabel } from "./price";
import { ProductVisual } from "./product-visual";

export function Favorites({ items, ivaRateBp }: { items: PublicProduct[]; ivaRateBp: number }) {
  if (items.length === 0) return null;
  const list = items.slice(0, 4);
  return (
    <section id="favoritos" aria-label="Los favoritos de la casa" className={`scroll-mt-20 bg-bg ${SECTION_Y}`}>
      <div className={CONTAINER}>
        <SectionTitle kicker="Lo más pedido" title="Los favoritos de la casa" />
        <ul className="mt-[clamp(72px,9vw,110px)] grid grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-x-6 gap-y-[clamp(72px,9vw,100px)]">
          {list.map((p, i) => (
            <FavCard key={p.id} p={p} ivaRateBp={ivaRateBp} index={i} />
          ))}
        </ul>
        <p className="mt-10 text-sm text-fg-muted">Precios con IVA incluido.</p>
      </div>
    </section>
  );
}

function FavCard({ p, ivaRateBp, index }: { p: PublicProduct; ivaRateBp: number; index: number }) {
  const reduce = useIsReducedMotion();
  const fine = useFinePointer();
  const card = useRef<HTMLDivElement>(null);
  const cut = cutoutOf(p);
  const tilt = fine && !reduce;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = card.current;
    if (!el || !tilt) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 24}deg) rotateX(${-y * 24}deg) translateY(-6px)`;
    el.style.boxShadow = "0 40px 60px -30px rgba(61,32,8,.55)";
  };
  const onLeave = () => {
    const el = card.current;
    if (!el) return;
    el.style.transform = "";
    el.style.boxShadow = "";
  };

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        ref={card}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="relative h-full rounded-[28px] bg-surface p-6 shadow-[0_24px_48px_-28px_rgba(61,32,8,.45)] ring-1 ring-border [transform-style:preserve-3d] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
      >
        <div className="relative mx-auto -mt-16 mb-3 aspect-square w-[78%] [transform:translateZ(60px)]">
          {cut ? (
            <>
              <span aria-hidden className="absolute inset-x-[18%] bottom-[2%] h-[9%] rounded-[50%] bg-[rgba(61,32,8,.28)] blur-[10px]" />
              <Image src={cut} alt={p.nombre} fill sizes="(min-width:1024px) 250px, 60vw" className="relative object-contain drop-shadow-[0_14px_14px_rgba(61,32,8,.25)]" />
            </>
          ) : (
            <div className="absolute inset-0 overflow-hidden rounded-full shadow-[0_18px_30px_-12px_rgba(61,32,8,.5)] ring-4 ring-surface">
              <ProductVisual src={p.imagenUrl} alt={p.nombre} seed={p.id} sizes="(min-width:1024px) 250px, 60vw" />
            </div>
          )}
        </div>
        <h3 className="font-display text-[26px] leading-tight text-brown dark:text-fg">{p.nombre}</h3>
        {p.descripcion && <p className="mt-1 line-clamp-2 text-[15px] leading-relaxed text-fg-muted">{p.descripcion}</p>}
        <div className="mt-4 flex items-center justify-between">
          <span className="font-display text-[28px] tabular-nums text-red dark:text-yellow">{priceLabel(p.precioCents, ivaRateBp)}</span>
          <MagneticAdd label={p.nombre} enabled={tilt} />
        </div>
      </div>
    </motion.li>
  );
}

function MagneticAdd({ label, enabled }: { label: string; enabled: boolean }) {
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 14, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 14, mass: 0.4 });
  const ref = useRef<HTMLAnchorElement>(null);
  return (
    <motion.a
      ref={ref}
      href="#arma-tu-helado"
      aria-label={`Armar un helado como ${label}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (!enabled || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.45);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.45);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.92 }}
      className="grid size-12 shrink-0 place-items-center rounded-full bg-yellow text-brown shadow-[0_8px_18px_-8px_rgba(97,52,14,.5)]"
    >
      <Plus className="size-6" strokeWidth={2} aria-hidden />
    </motion.a>
  );
}
