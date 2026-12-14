"use client";
import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { PublicProduct } from "@/server/public";
import { cn } from "@/lib/cn";
import { openStatus, type OpenRange } from "@/lib/open-hours";
import { cutoutOf } from "./cutout";
import { CONTAINER } from "./layout";
import { useOpenStatus } from "./live-strip";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const NO_RANGE: OpenRange = { open: 0, close: 1 };
const show = (name: string) => name.replace(/^bolas?\s+de\s+/i, "");

/** Franja de vitrina: helado del día a la izquierda; estado abierto/cerrado y sabores de hoy a la derecha. */
export function Vitrina({
  heladoDelDia,
  flavors,
  horario,
  fallbackCut,
}: {
  heladoDelDia: PublicProduct | null;
  flavors: (PublicProduct & { agotado?: boolean })[];
  horario: OpenRange | null;
  fallbackCut?: string | null;
}) {
  const range = horario ?? NO_RANGE;
  const st = useOpenStatus(range, openStatus(range, Date.now()));
  const cut = (heladoDelDia ? cutoutOf(heladoDelDia) : null) ?? fallbackCut ?? null;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(el);
      // Bloque de tinta: se abre desde un recorte inset mientras entra, ligado al scroll.
      gsap.fromTo(
        el,
        { clipPath: "inset(8% 4% 8% 4% round 0px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 40%", scrub: 0.6 },
        },
      );
      const chips = q("[data-chip]");
      if (chips.length) {
        gsap.fromTo(
          chips,
          { scale: 0.9, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            ease: "back.out(1.7)",
            stagger: 0.05,
            scrollTrigger: { trigger: el, start: "top 70%", once: true },
          },
        );
      }
      const float = q("[data-float]");
      if (float.length) gsap.fromTo(float, { y: -6 }, { y: 6, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1 });
    },
    { scope: root, dependencies: [flavors.length, !!cut] },
  );

  if (!heladoDelDia && flavors.length === 0 && !horario) return null;
  return (
    <section ref={root} aria-label="Vitrina de hoy" className="relative grain grain-dark bg-ink py-10 text-white">
      <div aria-hidden className="vignette-ink pointer-events-none absolute inset-0 z-[1]" />
      <div aria-hidden className="bg-glow pointer-events-none absolute inset-y-0 left-0 z-[1] w-3/5 [--gx:22%] [--gy:50%] [--glow:rgba(251,211,86,.22)]" />
      <div className={cn(CONTAINER, "relative z-[2] grid items-center gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]")}>
        {heladoDelDia && (
          <div className="flex items-center gap-5">
            <div data-float className="relative size-24 shrink-0 sm:size-32">
              {cut && <Image src={cut} alt="" fill sizes="128px" className="object-contain drop-shadow-[0_14px_14px_rgba(0,0,0,.45)]" />}
            </div>
            <div className="min-w-0">
              <p className="text-label font-semibold uppercase tracking-wide text-white/80">Helado del día</p>
              <p className="font-display text-h3">{show(heladoDelDia.nombre)}</p>
            </div>
          </div>
        )}
        <div className="min-w-0">
          {horario && (
            <p aria-live="polite" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label font-semibold">
              <span className={cn("px-3 py-1 text-brown", st.open ? "bg-sky" : "bg-beige")}>{st.open ? "Abierto ahora" : "Cerrado ahora"}</span>
              <span className="text-white/80">{st.label}</span>
            </p>
          )}
          {flavors.length > 0 && (
            <>
              <p className="mt-4 text-label font-semibold uppercase tracking-wide text-white/80">Hoy en vitrina</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {flavors.map((f) => (
                  <li
                    key={f.id}
                    data-chip
                    className={cn(
                      "border-2 border-white/60 px-3 py-1.5 font-display text-cta",
                      f.agotado ? "text-white/70 line-through decoration-2" : "bg-white text-brown",
                    )}
                  >
                    {show(f.nombre)}
                    {f.agotado && <span className="sr-only"> (agotado)</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
