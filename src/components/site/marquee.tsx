"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Velocidad base en % del ancho de una mitad de la pista por segundo. */
const BASE = 3;
const MAX_SKEW = 8;

/**
 * Banda marrón con dos filas de sabores en sentidos opuestos. La velocidad y la inclinación
 * (máx. ±8°) siguen la velocidad del scroll y vuelven suavemente a cero. Con reducir movimiento queda quieta.
 */
export function Marquee({ words }: { words: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const base = words.slice(0, 10);
  // Cantidad par: el contorno y el relleno siguen alternando al cerrar el bucle.
  const even = base.length % 2 ? [...base, ...base] : base;
  const reps = even.length ? Math.max(1, Math.ceil(8 / even.length)) : 0;
  const unit = Array.from({ length: reps }).flatMap(() => even);
  const rows = [unit, [...unit].reverse()];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rowEls = gsap.utils.toArray<HTMLElement>("[data-row]", root.current);
        const trackEls = gsap.utils.toArray<HTMLElement>("[data-track]", root.current);
        if (!rowEls.length) return;
        const wrap = gsap.utils.wrap(-50, 0);
        const pos = [0, -50];
        let latest = 0;
        let boost = 0;
        const st = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            latest = self.getVelocity();
          },
        });
        const tick = (_t: number, deltaMs: number) => {
          const dt = Math.min(deltaMs, 50) / 1000;
          latest *= 0.92;
          boost += (latest - boost) * 0.12;
          const factor = 1 + Math.min(Math.abs(boost) / 400, 6);
          trackEls.forEach((el, i) => {
            pos[i] = wrap(pos[i] + (i % 2 ? 1 : -1) * BASE * dt * factor);
            gsap.set(el, { xPercent: pos[i] });
          });
          gsap.set(rowEls, { skewX: gsap.utils.clamp(-MAX_SKEW, MAX_SKEW, -boost / 250) });
        };
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          st.kill();
          gsap.set([...rowEls, ...trackEls], { clearProps: "transform" });
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [unit.length] },
  );

  if (unit.length === 0) return null;
  return (
    <div ref={root} aria-hidden="true" className="overflow-hidden whitespace-nowrap bg-brown py-4 text-yellow">
      {rows.map((list, r) => (
        <div key={r} data-row className="will-change-transform">
          <div data-track className="flex w-max font-display text-h2 uppercase">
            {[0, 1].map((half) =>
              list.map((w, i) => (
                <span key={`${half}-${i}`} className="flex items-center pr-[clamp(24px,3vw,40px)]">
                  <span className={i % 2 ? "text-transparent [-webkit-text-stroke:2px_currentColor]" : undefined}>{w}</span>
                  <span className="ml-[clamp(24px,3vw,40px)] text-[.6em] text-sky">✱</span>
                </span>
              )),
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
