"use client";
import { useRef, type ElementType } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/cn";
import { useIsDesktop, useIsReducedMotion } from "./hooks";
import { DUR, GSAP_EASE } from "./tokens";

gsap.registerPlugin(SplitText, ScrollTrigger, useGSAP);

/**
 * H1 con entrada por letra (escritorio) o por palabra (celular), con máscara.
 * El texto real queda en el DOM; SplitText añade aria-label y oculta los fragmentos.
 * Si el JS no llega, `.split-pending` lo muestra solo a los 1.6 s. Con reducir movimiento no anima.
 */
export function SplitHeading({ id, text, className, delay = 0.3 }: { id?: string; text: string; className?: string; delay?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useIsReducedMotion();
  const desktop = useIsDesktop();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (reduce) {
        el.classList.remove("split-pending");
        return;
      }
      const split = SplitText.create(el, {
        type: desktop ? "chars,words" : "words",
        mask: desktop ? "chars" : "words",
        charsClass: "sh-char",
        wordsClass: "sh-word",
        autoSplit: true,
        onSplit: (self) => {
          el.classList.remove("split-pending");
          return gsap.from(desktop ? self.chars : self.words, {
            yPercent: 115,
            duration: DUR.enter,
            ease: GSAP_EASE.expo,
            stagger: desktop ? 0.025 : 0.08,
            delay,
          });
        },
      });
      return () => split.revert();
    },
    { scope: ref, dependencies: [reduce, desktop] },
  );

  return (
    <h1 ref={ref} id={id} className={cn("split-pending", className)}>
      {text}
    </h1>
  );
}

/**
 * Título de sección (H2) que sube línea por línea detrás de una máscara al entrar en pantalla.
 * Líneas también en celular. El texto real queda en el DOM; con reducir movimiento se ve final.
 * Si el JS no llega, `.split-pending` lo muestra solo a los 1.6 s.
 */
export function SectionHeading({ id, text, as: Tag = "h2", className }: { id?: string; text: string; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useIsReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (reduce) {
        el.classList.remove("split-pending");
        return;
      }
      const split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "sh-line",
        autoSplit: true,
        onSplit: (self) => {
          el.classList.remove("split-pending");
          return gsap.from(self.lines, {
            yPercent: 115,
            duration: DUR.slow,
            ease: GSAP_EASE.expo,
            stagger: 0.12,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        },
      });
      return () => split.revert();
    },
    { scope: ref, dependencies: [reduce] },
  );

  return (
    <Tag ref={ref} id={id} className={cn("split-pending", className)}>
      {text}
    </Tag>
  );
}
