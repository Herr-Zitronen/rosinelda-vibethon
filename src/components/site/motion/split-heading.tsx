"use client";
import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/cn";
import { useIsDesktop, useIsReducedMotion } from "./hooks";
import { DUR, GSAP_EASE } from "./tokens";

gsap.registerPlugin(SplitText, useGSAP);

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
