"use client";
import { useEffect, useRef } from "react";

/** Progreso de lectura: una copa real en gris que se llena de color al bajar. */
export function ScrollCup({ src }: { src: string | null }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const upd = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      el.style.setProperty("--p", String(max > 0 ? Math.min(1, scrollY / max) : 0));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  if (!src) return null;
  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed bottom-24 right-4 z-30 size-16 md:bottom-6 md:right-6 md:size-20">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="absolute inset-0 size-full object-contain opacity-35 grayscale" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="absolute inset-0 size-full object-contain" style={{ clipPath: "inset(calc((1 - var(--p, 0)) * 100%) 0 0 0)" }} />
    </div>
  );
}
