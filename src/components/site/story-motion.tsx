"use client";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useIsReducedMotion } from "./motion/hooks";
import { DUR, GSAP_EASE } from "./motion/tokens";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/** Envoltorio de la historia: las figuras entran escalonadas con giro de ±2° y el texto se revela por líneas. */
export function StoryMotion({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const reduce = useIsReducedMotion();

  useGSAP(
    () => {
      if (reduce || !root.current) return;
      const figs = gsap.utils.toArray<HTMLElement>("[data-story-fig]");
      if (figs.length) {
        gsap.from(figs, {
          opacity: 0,
          y: 48,
          rotate: (i: number) => (i % 2 === 0 ? -2 : 2),
          duration: DUR.slow,
          ease: GSAP_EASE.expo,
          stagger: 0.14,
          scrollTrigger: { trigger: figs[0].parentElement, start: "top 85%", once: true },
        });
      }
      const hist = root.current.querySelector<HTMLElement>("[data-story-history]");
      if (!hist) return;
      const paras = Array.from(hist.querySelectorAll<HTMLElement>("p"));
      const split = SplitText.create(paras, {
        type: "lines",
        aria: "none",
        mask: "lines",
        linesClass: "sh-line",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 115,
            duration: DUR.enter,
            ease: GSAP_EASE.expo,
            stagger: 0.07,
            scrollTrigger: { trigger: hist, start: "top 85%", once: true },
          }),
      });
      return () => split.revert();
    },
    { scope: root, dependencies: [reduce] },
  );

  return <div ref={root} className={className}>{children}</div>;
}
