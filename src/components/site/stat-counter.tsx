"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/cn";
import { CONTAINER, SECTION_Y } from "./layout";
import { useIsReducedMotion } from "./motion/hooks";
import { DUR, GSAP_EASE } from "./motion/tokens";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type Stat = { value: number; label: string };

/** Cifras sobre bloque oscuro: cuentan de 0 al valor una sola vez al entrar en pantalla. */
export function StatCounter({ stats, label = "La Rosinelda en cifras" }: { stats: Stat[]; label?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const reduce = useIsReducedMotion();

  useGSAP(
    () => {
      if (reduce) return;
      const nums = gsap.utils.toArray<HTMLElement>("[data-count]", root.current);
      nums.forEach((el) => {
        const to = Number(el.dataset.count);
        const state = { v: 0 };
        el.textContent = "0";
        gsap.to(state, {
          v: to,
          duration: DUR.slow * 1.6,
          ease: GSAP_EASE.expo,
          onUpdate: () => {
            el.textContent = String(Math.round(state.v));
          },
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
    },
    { scope: root, dependencies: [reduce] },
  );

  if (stats.length === 0) return null;
  return (
    <section aria-label={label} className={cn("relative grain grain-dark bg-blk text-cream", SECTION_Y)}>
      <div ref={root} className={cn(CONTAINER, "relative z-[2]")}>
        <dl className="grid gap-10 sm:grid-cols-3 sm:gap-0">
          {stats.map((s, i) => (
            <div key={s.label} className={cn("flex flex-col-reverse justify-end sm:px-8", i > 0 && "sm:border-l sm:border-cream/20", i === 0 && "sm:pl-0")}>
              <dt className="mt-2 text-body text-cream/80">{s.label}</dt>
              <dd data-count={s.value} className="font-display text-display tabular-nums">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
