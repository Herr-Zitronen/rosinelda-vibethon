"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

const HEADER_OFFSET = 72;

/** Scroll suave (Lenis) sincronizado con ScrollTrigger; se desactiva con "reducir movimiento". */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let instance: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;

    if (!reduce) {
      instance = new Lenis({ lerp: 0.1, syncTouch: false });
      instance.on("scroll", ScrollTrigger.update);
      tick = (t: number) => instance?.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(instance);
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      const target = id ? document.getElementById(id) : document.body;
      if (!target) return;
      e.preventDefault();
      if (instance) instance.scrollTo(id ? target : 0, { offset: id ? -HEADER_OFFSET : 0, duration: 1.4 });
      else target.scrollIntoView({ behavior: "auto", block: "start" });
      if (id) history.replaceState(null, "", `#${id}`);
      if (id && target.tabIndex < 0 && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      (target as HTMLElement).focus?.({ preventScroll: true });
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      if (tick) gsap.ticker.remove(tick);
      instance?.destroy();
      setLenis(null);
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
