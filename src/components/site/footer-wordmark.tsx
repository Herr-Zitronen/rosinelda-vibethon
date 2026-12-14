"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Nombre gigante al pie del pie de página: blanco al 8 %, recortado, sube con parallax al entrar. */
export function FooterWordmark({ text = "Rosinelda" }: { text?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      if (!box.current || !svg.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        svg.current,
        { yPercent: 55 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: box.current, start: "top bottom", end: "bottom bottom", scrub: 0.6 },
        },
      );
    },
    { scope: box },
  );
  return (
    <div ref={box} aria-hidden className="overflow-hidden px-[clamp(8px,2vw,24px)] pt-6 select-none">
      <svg ref={svg} viewBox="0 0 1000 152" className="block h-auto w-full text-white/[.12]" focusable="false">
        <text
          x="500"
          y="148"
          textAnchor="middle"
          textLength="1000"
          lengthAdjust="spacingAndGlyphs"
          fontSize="212"
          fill="currentColor"
          style={{ fontFamily: "var(--font-display), 'Myriad Pro', sans-serif", fontWeight: 700 }}
        >
          {text.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}
