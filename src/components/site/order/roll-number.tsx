"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { formatMoney } from "@/domain/pricing";

/** Monto en centavos que "rueda" hasta el nuevo valor (tabular-nums). Sin animación con reducir movimiento. */
export function RollNumber({ cents, className }: { cents: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(cents);

  useEffect(() => {
    const el = ref.current;
    const from = prev.current;
    prev.current = cents;
    if (!el || from === cents || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const o = { v: from };
    const tw = gsap.to(o, {
      v: cents,
      duration: 0.6,
      ease: "power3.out",
      onUpdate: () => { el.textContent = formatMoney(Math.round(o.v)); },
      onComplete: () => { el.textContent = formatMoney(cents); },
    });
    return () => { tw.kill(); el.textContent = formatMoney(cents); };
  }, [cents]);

  return <span ref={ref} className={`tabular-nums ${className ?? ""}`}>{formatMoney(cents)}</span>;
}
