"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/**
 * Palabra que cambia con máscara hacia arriba cada 2.2 s. Todas las palabras comparten celda
 * (el ancho lo fija la más larga), así que no hay salto de layout. Decorativa: aria-hidden.
 */
export function RotatingWord({ words, interval = 2.2 }: { words: string[]; interval?: number }) {
  const root = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      const els = gsap.utils.toArray<HTMLElement>("[data-word]", root.current);
      if (els.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.set(els, { y: 0, yPercent: 110 });
      gsap.set(els[0], { yPercent: 0 });
      let i = 0;
      const call = gsap.delayedCall(interval, function step() {
        const out = els[i];
        i = (i + 1) % els.length;
        const inn = els[i];
        gsap.set(inn, { yPercent: 110 });
        gsap.to(out, { yPercent: -110, duration: 0.6, ease: "expo.inOut" });
        gsap.to(inn, { yPercent: 0, duration: 0.6, ease: "expo.inOut" });
        call.restart(true);
      });
    },
    { scope: root },
  );
  return (
    <span ref={root} aria-hidden className="inline-grid overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] text-yellow">
      {words.map((w, i) => (
        <span key={w} data-word className="col-start-1 row-start-1" style={i ? { transform: "translateY(110%)" } : undefined}>
          {w}
        </span>
      ))}
    </span>
  );
}
