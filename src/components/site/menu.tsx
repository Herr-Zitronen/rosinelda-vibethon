"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { PublicCategory, PublicProduct } from "@/server/public";
import { ButtonLink } from "./button";
import { cutoutOf } from "./cutout";
import { useIsReducedMotion } from "./motion/hooks";
import { priceLabel } from "./price";
import { ProductTile } from "./product-tile";
import { ProductVisual } from "./product-visual";
import { productColor } from "./routes";
import { slugify } from "@/lib/slug";
import { DUR, EASE, GSAP_EASE } from "./motion/tokens";

type Open = { p: PublicProduct; color: string };

/** Delta (traslación y escala) que lleva el cuadro final de la tarjeta al cuadro de la baldosa. */
function fromTile(tile: HTMLElement, card: HTMLElement) {
  const t = tile.getBoundingClientRect();
  const f = card.getBoundingClientRect();
  return { x: t.left - f.left, y: t.top - f.top, scaleX: t.width / f.width, scaleY: t.height / f.height, transformOrigin: "0 0" };
}

export function Menu({ categories, ivaRateBp }: { categories: PublicCategory[]; ivaRateBp: number }) {
  const [active, setActive] = useState(categories[0]?.id);
  const [sel, setSel] = useState<Open | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const tileRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const closing = useRef(false);
  const reduce = useIsReducedMotion();
  const cat = categories.find((c) => c.id === active) ?? categories[0];

  /** Cierra sin animar (también devuelve el foco al botón del tile). */
  const finish = useCallback(() => {
    const d = dialog.current;
    if (d?.open) d.close();
    if (d) gsap.set([d, body.current], { clearProps: "all" });
    closing.current = false;
    setSel(null);
    triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const requestClose = useCallback(() => {
    const d = dialog.current;
    if (!d || closing.current) return;
    closing.current = true;
    if (reduce || !tileRef.current?.isConnected) return finish();
    gsap.to(body.current, { opacity: 0, duration: DUR.micro });
    gsap.to(d, { ...fromTile(tileRef.current, d), duration: DUR.move, ease: GSAP_EASE.expo, onComplete: finish });
  }, [finish, reduce]);

  // Al elegir un producto se abre el dialog modal y la tarjeta crece desde el tile (FLIP).
  useEffect(() => {
    const d = dialog.current;
    if (!sel || !d || d.open) return;
    d.showModal();
    if (reduce || !tileRef.current) return;
    gsap.fromTo(d, fromTile(tileRef.current, d), { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: DUR.enter, ease: GSAP_EASE.expo });
    gsap.fromTo(body.current, { opacity: 0 }, { opacity: 1, duration: DUR.hover, delay: DUR.hover });
  }, [sel, reduce]);

  // Bloquea el scroll de la página mientras la tarjeta está abierta.
  useEffect(() => {
    if (!sel) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sel]);

  if (!cat)
    return (
      <section id="menu" aria-label="Carta" className="bg-surface-2 py-16 text-center">
        <p className="mx-auto max-w-[40ch] text-body">Estamos preparando la carta. Vuelve en un momento o pregunta en el mostrador.</p>
      </section>
    );

  return (
    <section id="menu" aria-label="Carta" className="scroll-mt-24 bg-surface-2 pb-16 pt-4 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="mb-4 text-label font-bold uppercase tracking-wide text-fg-muted">Precios con IVA</p>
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
                  "relative min-h-11 shrink-0 border-2 px-5 font-display text-base font-bold uppercase tracking-wide transition-colors",
                  on ? "border-brown text-white" : "border-border bg-surface text-brown hover:border-brown-light dark:text-fg",
                )}
              >
                {on && <motion.span layoutId="menu-pill" className="absolute inset-0 -z-0 bg-red" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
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
              {cat.products.length === 0 && <li className="text-body text-fg-muted sm:col-span-2 lg:col-span-3">Por ahora no hay productos en esta categoría. Prueba con otra.</li>}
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
                    onOpen={(tile, trigger) => {
                      tileRef.current = tile;
                      triggerRef.current = trigger;
                      setSel({ p, color: productColor(p, cat) });
                    }}
                  />
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="menu-card-title"
        data-lenis-prevent
        onCancel={(e) => {
          e.preventDefault();
          requestClose();
        }}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) requestClose();
        }}
        className="m-auto w-[min(92vw,56rem)] max-h-[90dvh] overflow-y-auto overscroll-contain rounded-none bg-surface p-0 text-brown backdrop:bg-blk/70 dark:text-fg"
      >
        {sel && (
          <div ref={body} className="grid gap-6 p-6 sm:grid-cols-2 sm:p-10">
            <div className="relative aspect-square">
              {cutoutOf(sel.p) ? (
                <Image src={cutoutOf(sel.p) as string} alt="" fill sizes="(min-width:640px) 400px, 80vw" className="object-contain drop-shadow-[0_14px_14px_rgba(61,32,8,.25)]" />
              ) : (
                <ProductVisual src={sel.p.imagenUrl} alt="" seed={sel.p.id} sizes="(min-width:640px) 400px, 80vw" />
              )}
            </div>
            <div className="flex flex-col justify-center gap-4">
              <h2 id="menu-card-title" className="font-display text-h2">
                {sel.p.nombre}
              </h2>
              {sel.p.descripcion && <p className="max-w-[48ch] text-body text-fg-muted">{sel.p.descripcion}</p>}
              <p className="font-display text-h3 tabular-nums text-red">{priceLabel(sel.p.precioCents, ivaRateBp)}</p>
              <div>
                <ButtonLink href={`/menu/${slugify(sel.p.nombre)}`} color={sel.color} label={sel.p.nombre} onClick={finish}>
                  Ver detalle
                </ButtonLink>
              </div>
            </div>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Cerrar"
              className="absolute right-3 top-3 grid size-11 place-items-center bg-brown text-white hover:bg-brown-light focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-red"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
}
