"use client";
import { useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { PublicProduct } from "@/server/public";
import { cn } from "@/lib/cn";
import { slugify } from "@/lib/slug";
import { CONTAINER, SECTION_Y } from "./layout";
import { flavorTheme } from "./flavor-theme";
import { SectionHeading } from "./motion/split-heading";
import { priceLabel } from "./price";
import { TransitionLink } from "./transition";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const show = (name: string) => name.replace(/^bolas?\s+de\s+/i, "");

/**
 * Índice gigante de sabores sobre café casi negro. Hover, foco o toque: el fondo del color del sabor
 * barre la fila desde la izquierda, el nombre se corre 16px y aparece la placa de precio.
 */
export function FlavorIndex({
  flavors,
  ivaRateBp,
  title,
  id = "indice-sabores",
}: {
  flavors: (PublicProduct & { agotado?: boolean })[];
  ivaRateBp: number;
  title: string;
  id?: string;
}) {
  const list = useRef<HTMLUListElement>(null);
  // Entrada por máscara de línea: cada fila sube desde abajo de su propio recorte, en cascada.
  useGSAP(
    () => {
      const ul = list.current;
      if (!ul || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rows = ul.querySelectorAll("[data-row]");
      if (!rows.length) return;
      gsap.fromTo(
        rows,
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.8,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: { trigger: ul, start: "top 85%", once: true },
        },
      );
    },
    { scope: list, dependencies: [flavors.length] },
  );
  if (flavors.length === 0) return null;
  return (
    <section id={id === "indice-sabores" ? undefined : id} aria-labelledby={`${id}-t`} className={cn("relative grain grain-dark bg-ink text-white", SECTION_Y)}>
      <div className={cn(CONTAINER, "relative z-[2]")}>
        <SectionHeading id={`${id}-t`} text={title} className="font-display text-h2 text-white" />
        <ul ref={list} className="mt-10">
          {flavors.map((f, i) => {
            const theme = flavorTheme(f.nombre, i);
            return (
              <li key={f.id} className="overflow-hidden border-t border-white/20 last:border-b">
                <TransitionLink
                  data-row
                  href={`/menu/${slugify(f.nombre)}`}
                  color={theme.bg}
                  label={show(f.nombre)}
                  style={{ "--wipe": theme.bg, "--wipe-ink": theme.ink } as CSSProperties}
                  className="group/row relative flex min-h-14 items-center gap-4 overflow-hidden px-2 py-3 transition-colors duration-300 hover:text-[color:var(--wipe-ink)] focus-visible:text-[color:var(--wipe-ink)] focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-4 focus-visible:outline-sky active:text-[color:var(--wipe-ink)] motion-reduce:transition-none sm:gap-8 sm:px-4"
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 z-0 bg-[color:var(--wipe)] transition-[clip-path] duration-500 ease-out-expo [clip-path:inset(0_100%_0_0)] group-hover/row:[clip-path:inset(0)] group-focus-visible/row:[clip-path:inset(0)] group-active/row:[clip-path:inset(0)] motion-reduce:transition-none"
                  />
                  <span aria-hidden className="relative z-[1] w-8 shrink-0 text-label tabular-nums opacity-70 sm:w-12">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "relative z-[1] min-w-0 flex-1 font-display text-display text-white/80 transition-[transform,color] duration-500 ease-out-expo group-hover/row:translate-x-4 group-hover/row:text-[color:var(--wipe-ink)] group-focus-visible/row:translate-x-4 group-focus-visible/row:text-[color:var(--wipe-ink)] group-active/row:translate-x-4 group-active/row:text-[color:var(--wipe-ink)] motion-reduce:transition-none",
                      f.agotado && "line-through decoration-2",
                    )}
                  >
                    {show(f.nombre)}
                  </span>
                  <span className="price-plate relative z-[1] shrink-0 text-cta transition-opacity duration-300 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/row:opacity-100 [@media(hover:hover)]:group-focus-visible/row:opacity-100 motion-reduce:transition-none">
                    {f.agotado ? "Agotado" : priceLabel(f.precioCents, ivaRateBp)}
                  </span>
                </TransitionLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
