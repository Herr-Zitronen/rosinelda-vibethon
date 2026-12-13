"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useIsReducedMotion } from "./motion/hooks";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const D_MAIN =
  "M0 0h1440v38c-40 0-52 22-60 52-6 22-34 22-38 0-6-34-18-52-62-52-60 0-70 10-120 10-40 0-46 44-52 66-4 16-30 16-32 0-4-40-14-76-70-76H760c-30 0-40 12-46 34-5 18-28 18-32 0-6-30-20-34-60-34-70 0-80 22-150 22-36 0-44 30-50 62-3 14-26 14-28 0-6-44-18-84-74-84H200c-34 0-44 16-50 40-4 16-26 16-30 0-6-26-20-40-60-40H0z";
const D_FOOT =
  "M0 0h1440v30c-50 0-60 16-66 40-4 12-24 12-26 0-6-30-16-40-70-40H900c-40 0-50 10-56 30-4 14-24 14-26 0-6-22-18-30-60-30H420c-40 0-50 14-56 36-4 14-26 14-28 0-6-26-18-36-64-36H0z";

/**
 * Divisor de helado derretido. `from` pinta el goteo (color de la sección de arriba)
 * sobre el fondo `to` (sección de abajo). `flip` lo invierte (para el pie de página).
 */
export function Drip({
  from,
  to,
  flip = false,
  variant = "main",
  className = "",
}: {
  from: string;
  to: string;
  flip?: boolean;
  variant?: "main" | "footer";
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const reduce = useIsReducedMotion();
  const h = variant === "main" ? 120 : 80;

  useGSAP(
    () => {
      if (reduce || !ref.current) return;
      gsap.from(ref.current.querySelector("path"), {
        scaleY: 0.2,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top 40%", scrub: true },
      });
    },
    { scope: ref, dependencies: [reduce] },
  );

  return (
    <svg
      ref={ref}
      viewBox={`0 0 1440 ${h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none block h-auto w-full -mt-px ${className}`}
      style={{ background: to, transform: flip ? "scaleY(-1)" : undefined, aspectRatio: `1440 / ${h}` }}
    >
      <path d={variant === "main" ? D_MAIN : D_FOOT} fill={from} style={{ transformBox: "fill-box", transformOrigin: "top" }} />
    </svg>
  );
}
