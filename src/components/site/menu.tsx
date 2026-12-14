"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { IconX } from "./icons";
import { cn } from "@/lib/cn";
import type { SiteData, SiteProduct } from "@/lib/site-data";
import { ButtonLink } from "./button";
import { AddToOrder } from "./order/add-to-order";
import { cutoutOf } from "./cutout";
import { useIsReducedMotion } from "./motion/hooks";
import { priceLabel } from "./price";
import { ProductTile } from "./product-tile";
import { ProductVisual } from "./product-visual";
import { productColor } from "./routes";
import { slugify } from "@/lib/slug";
import { DUR, GSAP_EASE } from "./motion/tokens";

gsap.registerPlugin(Flip);

type PublicCategory = SiteData["categories"][number];
type Open = { p: SiteProduct; color: string };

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
  const grid = useRef<HTMLUListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const switching = useRef(false);
  const reduce = useIsReducedMotion();
  const cat = categories.find((c) => c.id === active) ?? categories[0];

  /** Cambia de categoría: salen los items actuales (fade + escala .96) y los nuevos se acomodan con Flip. */
  const selectCategory = (id: typeof active) => {
    if (id === active || switching.current) return;
    const items = grid.current ? Array.from(grid.current.querySelectorAll<HTMLElement>("[data-flip-id]")) : [];
    if (reduce || items.length === 0) return setActive(id);
    switching.current = true;
    flipState.current = Flip.getState(items);
    gsap.to(items, {
      opacity: 0,
      scale: 0.96,
      duration: DUR.micro,
      ease: GSAP_EASE.soft,
      stagger: 0.015,
      onComplete: () => setActive(id),
    });
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    const items = grid.current?.querySelectorAll<HTMLElement>("[data-flip-id]");
    if (!state || !items) {
      switching.current = false;
      return;
    }
    Flip.from(state, {
      targets: items,
      duration: DUR.move,
      ease: GSAP_EASE.expo,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: DUR.move, ease: GSAP_EASE.expo, stagger: 0.04 }),
      onComplete: () => {
        switching.current = false;
      },
    });
    // Seguro: si Flip no llama onComplete (sin items), libera el bloqueo.
    if (!items.length) switching.current = false;
  }, [active]);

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
      <section id="menu" aria-label="Carta" className="bg-bg py-16 text-center">
        <p className="mx-auto max-w-[40ch] text-body">Estamos preparando la carta. Vuelve en un momento o pregunta en el mostrador.</p>
      </section>
    );

  return (
    <section id="menu" aria-label="Carta" className="scroll-mt-24 bg-bg pb-16 pt-4 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div role="group" aria-label="Categorías del menú" className="sticky top-[78px] z-10 -mx-4 mb-8 flex flex-wrap gap-2 bg-bg px-4 py-3 sm:mx-0 sm:px-0">
          {categories.map((c) => {
            const on = c.id === cat.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                aria-controls="menu-panel"
                onClick={() => selectCategory(c.id)}
                className={cn(
                  "min-h-11 border-2 border-brown px-4 font-display text-[15px] font-bold uppercase tracking-wide transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-red",
                  on ? "bg-brown text-white" : "bg-white text-brown hover:bg-beige/40",
                )}
              >
                {c.nombre}
              </button>
            );
          })}
        </div>

        <div id="menu-panel" role="region" aria-label={cat.nombre}>
          <ul ref={grid} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cat.products.length === 0 && <li className="text-body text-fg-muted sm:col-span-2 lg:col-span-3">Por ahora no hay productos en esta categoría. Prueba con otra.</li>}
            {cat.products.map((p, i) => (
              <li key={p.id} data-flip-id={p.id}>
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
          </ul>
        </div>
        <p className="mt-10 text-center text-label text-fg-muted">Precios incluyen IVA.</p>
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
        className="m-auto w-[min(92vw,56rem)] max-h-[90dvh] overflow-y-auto overscroll-contain rounded-none bg-surface p-0 text-brown backdrop:bg-blk/70"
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
              <div className="flex flex-wrap items-center gap-3">
                <span className="price-plate text-h3">{priceLabel(sel.p.precioCents, ivaRateBp)}</span>
                <AddToOrder id={sel.p.id} nombre={sel.p.nombre} priceCents={sel.p.precioCents} disabled={!!sel.p.agotado} />
              </div>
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
              <IconX className="size-5" />
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
}
