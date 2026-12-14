"use client";
import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Velocidad base en % del ancho de una mitad de la pista por segundo. */
const BASE = 1.4;
const MAX_SKEW = 4;

/**
 * Banda marrón con dos filas de sabores en sentidos opuestos. La velocidad y la inclinación
 * (máx. ±8°) siguen la velocidad del scroll y vuelven suavemente a cero. Con reducir movimiento queda quieta.
 */
export function Marquee({ words, cutouts = [] }: { words: string[]; cutouts?: string[] }) {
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
          latest *= 0.94;
          boost += (latest - boost) * 0.06;
          const factor = 1 + Math.min(Math.abs(boost) / 900, 2.5);
          trackEls.forEach((el, i) => {
            pos[i] = wrap(pos[i] + (i % 2 ? 1 : -1) * BASE * dt * factor);
            gsap.set(el, { xPercent: pos[i] });
          });
          gsap.set(rowEls, { skewX: gsap.utils.clamp(-MAX_SKEW, MAX_SKEW, -boost / 600) });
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
  const cut = (i: number) => (cutouts.length ? cutouts[i % cutouts.length] : null);
  return (
    <section aria-label="Nuestros sabores" className="relative overflow-hidden border-y-2 border-ink bg-sky py-[clamp(48px,9vw,120px)] text-ink">
      <h2 className="sr-only">Nuestros sabores: {base.join(", ")}</h2>
      <div ref={root} aria-hidden="true" className="flex flex-col gap-[clamp(8px,1.5vw,20px)] whitespace-nowrap">
        {rows.map((list, r) => (
          <div key={r} data-row className="will-change-transform">
            <div data-track className="flex w-max items-center font-display text-[clamp(56px,9vw,140px)] uppercase leading-[.95]">
              {[0, 1].map((half) =>
                list.map((w, i) => {
                  const src = cut(i + r * 3);
                  return (
                    <span key={`${half}-${i}`} className="flex items-center gap-[clamp(20px,3vw,44px)] pr-[clamp(20px,3vw,44px)]">
                      <span className={(i + r) % 2 ? "text-transparent [-webkit-text-stroke:2px_#36271E]" : undefined}>{w}</span>
                      {src ? (
                        <span className="relative inline-block h-[1.05em] w-[1.3em] shrink-0">
                          <Image src={src} alt="" fill sizes="180px" className="object-contain drop-shadow-[0_10px_10px_rgba(54,39,30,.25)]" />
                        </span>
                      ) : (
                        <span className="text-[.5em] text-red">✱</span>
                      )}
                    </span>
                  );
                }),
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
