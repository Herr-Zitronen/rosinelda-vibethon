"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CSS = `
@keyframes rosi-marquee{to{transform:translateX(-50%)}}
.rosi-marquee-track{animation:rosi-marquee 28s linear infinite;will-change:transform}
@media (prefers-reduced-motion:reduce){.rosi-marquee-track{animation-play-state:paused}}
`;

/** Banda marrón con palabras que alternan contorno y relleno, separadas por ✱; acelera con la velocidad del scroll. */
export function Marquee({ words }: { words: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const base = words.slice(0, 10);
  // Cantidad par: el contorno y el relleno siguen alternando al cerrar el bucle.
  const list = base.length % 2 ? [...base, ...base] : base;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const anim = track.current?.getAnimations()[0];
        if (!anim) return;
        let rate = 1;
        let target = 1;
        const st = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            target = 1 + Math.min(Math.abs(self.getVelocity()) / 500, 5);
          },
        });
        const tick = () => {
          target += (1 - target) * 0.04;
          rate += (target - rate) * 0.1;
          anim.playbackRate = rate;
        };
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          st.kill();
          anim.playbackRate = 1;
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [list.length] },
  );

  if (list.length === 0) return null;
  return (
    <div ref={root} aria-hidden="true" className="overflow-hidden whitespace-nowrap bg-brown py-[22px] text-yellow">
      <style>{CSS}</style>
      <div ref={track} className="rosi-marquee-track flex w-max font-display text-h2 uppercase">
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
  );
}
