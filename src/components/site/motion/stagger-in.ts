"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { DUR } from "./tokens";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Entrada escalonada de los hijos `[data-stag]` del contenedor (y 32px, 80ms de desfase, una sola vez).
 * Sin efecto con "reducir movimiento".
 */
export function useStaggerIn<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useGSAP(
    () => {
      const root = ref.current;
      if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const items = root.querySelectorAll("[data-stag]");
      if (!items.length) return;
      gsap.fromTo(
        items,
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: DUR.enter,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: root, start: "top 85%", once: true },
        },
      );
    },
    { scope: ref },
  );
  return ref;
}
