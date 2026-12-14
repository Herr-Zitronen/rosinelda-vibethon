"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/cn";
import { useIsReducedMotion } from "./motion/hooks";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Etiqueta plana amarilla con texto marrón. Solo para estados reales (favorito de la casa, promoción vigente); una por tarjeta.
 *  Se sella una vez al entrar en pantalla; con reducir movimiento queda estática. */
export function Sticker({ children, className }: { children: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useIsReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || reduce) return;
      gsap.from(el, {
        scale: 0.8,
        opacity: 0,
        duration: 0.45,
        ease: "back.out(1.7)",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    },
    { scope: ref, dependencies: [reduce] },
  );

  // Parallax: desplazamiento vertical según la posición en pantalla (propiedad `translate`, no choca con el sellado de GSAP).
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const t = ((r.top + r.height / 2) / window.innerHeight - 0.5) * 2;
      el.style.translate = `0 ${(Math.max(-1, Math.min(1, t)) * -12).toFixed(1)}px`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      el.style.translate = "";
    };
  }, [reduce]);

  return (
    <span ref={ref} className={cn("inline-block origin-center bg-yellow px-3 py-1.5 font-display text-label font-bold uppercase leading-none tracking-wide text-brown", className)}>
      {children}
    </span>
  );
}
