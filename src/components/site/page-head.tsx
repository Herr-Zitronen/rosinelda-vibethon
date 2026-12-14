"use client";
import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useIsReducedMotion } from "./motion/hooks";
import { SplitHeading } from "./motion/split-heading";
import { DUR } from "./motion/tokens";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Cabecera de página en dos columnas (1.2fr / .8fr; apiladas en celular): bloque de tinta con grano,
 * migas, título y una línea de introducción, y a la derecha un recorte a sangre sobre el color de la página.
 * Bordes rectos, sin goteo, 2px de tinta abajo.
 */
export function PageHead({
  crumbs,
  title,
  intro,
  image,
  color,
  children,
}: {
  /** Migas intermedias; "Inicio" se antepone y el último elemento es la página actual (sin enlace). */
  crumbs: { label: string; href?: string }[];
  title: string;
  intro?: ReactNode;
  /** Recorte del producto (URL). Si falta, queda solo el color. */
  image?: string | null;
  color: string;
  children?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const reduce = useIsReducedMotion();

  // Recorte: entra desde abajo con un leve rebote y luego se desplaza con el scroll (profundidad). Regla amarilla bajo las migas.
  useGSAP(
    () => {
      if (reduce) return;
      gsap.from(".ph-rule", { scaleX: 0, transformOrigin: "0% 50%", duration: DUR.enter, ease: "expo.out", delay: 0.4 });
      gsap.to(".ph-echo", { xPercent: -6, y: 36, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.fromTo(".ph-sticker", { y: 12 }, { y: -12, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      if (!image) return;
      gsap.from(".ph-cut", { yPercent: 30, opacity: 0, duration: 1.1, ease: "back.out(1.15)", delay: 0.25 });
      gsap.to(".ph-par", {
        y: -40,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root, dependencies: [reduce, image] },
  );

  return (
    <section ref={root} className="grid border-b-2 border-ink md:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)]" aria-labelledby="page-title">
      <div className="grain grain-dark relative overflow-hidden bg-ink text-white">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{ background: "radial-gradient(60% 70% at 78% 30%, rgba(135,92,56,.45), transparent 70%)" }}
        />
        <span
          aria-hidden
          className="ph-echo pointer-events-none absolute -right-[4%] bottom-[-6%] z-[1] select-none whitespace-nowrap font-display text-[clamp(7rem,22vw,20rem)] font-bold leading-none will-change-transform"
          style={{ color: "transparent", WebkitTextStroke: "1.5px rgba(255,255,255,.12)" }}
        >
          {title}
        </span>
        <div className="relative z-[2] flex flex-col gap-[18px] px-[18px] pb-10 pt-28 sm:px-12 sm:pb-14 sm:pt-36">
          <nav aria-label="Ruta de navegación">
            <ol className="flex flex-wrap gap-x-2 font-display text-sm uppercase tracking-wide text-white/80">
              <li>
                <Link href="/" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Inicio</Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  <span aria-hidden>/</span>
                  {c.href && i < crumbs.length - 1 ? (
                    <Link href={c.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{c.label}</Link>
                  ) : (
                    <span aria-current="page">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <span aria-hidden className="ph-rule block h-[3px] w-24 bg-yellow" />
          <SplitHeading id="page-title" text={title} className="font-display text-display" />
          {intro && <p className="m-0 max-w-[52ch] text-body text-white/85">{intro}</p>}
          {children}
        </div>
      </div>
      <div className="relative min-h-[300px] overflow-hidden" style={{ background: color }}>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: "radial-gradient(rgba(97,52,14,.1) 1.4px, transparent 1.6px)", backgroundSize: "10px 10px" }}
        />
        {image && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-[3%] left-1/2 h-[9%] w-[62%] -translate-x-1/2 rounded-[50%] bg-ink/40 blur-2xl"
          />
        )}
        <span className="ph-sticker absolute right-4 top-24 z-[3] bg-yellow px-3 py-1.5 font-display text-sm font-bold uppercase tracking-wide text-brown will-change-transform sm:top-32">
          {crumbs[crumbs.length - 1]?.label ?? title}
        </span>
        {image && (
          <div className="ph-par absolute inset-x-0 top-0 -bottom-10 will-change-transform">
            <div className="ph-cut absolute inset-0">
              <Image
                src={image}
                alt=""
                fill
                priority
                sizes="(min-width:768px) 40vw, 100vw"
                className="object-contain object-bottom p-[4%_14%_0] drop-shadow-[0_24px_24px_rgba(0,0,0,.25)]"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
