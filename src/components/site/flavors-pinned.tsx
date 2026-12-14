"use client";
import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { PublicProduct } from "@/server/public";
import { flavorTheme } from "./flavor-theme";
import { priceLabel } from "./price";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function Cone({ scoop, className = "" }: { scoop: string; className?: string }) {
  const id = `cc${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 200 260" aria-hidden="true" focusable="false" className={className}>
      <path d="M58 118 100 250 142 118z" fill="#D9C090" />
      <path d="M58 118 100 250 142 118z" fill="none" stroke="#875C38" strokeWidth="3" />
      <clipPath id={id}>
        <path d="M58 118 100 250 142 118z" />
      </clipPath>
      <path
        clipPath={`url(#${id})`}
        d="M50 132l100 40M50 160l100 40M50 188l100 40M150 132l-100 40M150 160l-100 40M150 188l-100 40"
        stroke="#875C38"
        strokeWidth="2.5"
        opacity=".55"
      />
      <circle className="scoop" cx="100" cy="86" r="62" fill={scoop} style={{ transformBox: "fill-box", transformOrigin: "50% 50%", transition: "fill .6s cubic-bezier(.22,1,.36,1)" }} />
      <circle cx="78" cy="66" r="14" fill="#fff" opacity=".25" />
      <path
        className="scoop"
        d="M40 104c10 12 22 4 30 16 8-10 20-2 28 10 10-12 22-6 30-14 10 8 22 0 32-12"
        fill="none"
        stroke={scoop}
        strokeWidth="14"
        strokeLinecap="round"
        style={{ transition: "stroke .6s cubic-bezier(.22,1,.36,1)" }}
      />
    </svg>
  );
}

export function FlavorsPinned({ flavors, ivaRateBp }: { flavors: PublicProduct[]; ivaRateBp: number }) {
  const root = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);
  const first = useRef(true);
  const n = flavors.length;
  const show = (name: string) => name.replace(/^bolas?\s+de\s+/i, "");
  const sizeFor = (name: string) => (name.length <= 6 ? "text-[clamp(3.5rem,13vw,12rem)]" : name.length <= 9 ? "text-[clamp(3.25rem,8vw,9rem)]" : "text-[clamp(2.75rem,6vw,7rem)]");

  useGSAP(
    () => {
      if (n < 2) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: `+=${n * 70}%`,
          pin: true,
          onUpdate: (s) => setIdx(Math.min(n - 1, Math.floor(s.progress * n))),
        });
        gsap.to("[data-cone]", { rotate: 6, yoyo: true, repeat: -1, duration: 2.4, ease: "sine.inOut", transformOrigin: "50% 90%" });
      });
    },
    { scope: root, dependencies: [n] },
  );

  // Cambio de sabor: el nombre sube y la bola rebota
  useGSAP(
    () => {
      if (first.current) {
        first.current = false;
        return;
      }
      if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
      gsap.fromTo("[data-fname]", { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "expo.out" });
      gsap.fromTo("[data-cone] .scoop:first-of-type", { scale: 0.85 }, { scale: 1, duration: 0.6, ease: "back.out(2.4)" });
    },
    { scope: root, dependencies: [idx] },
  );

  // Con el pin, las alturas cambian al cargar imágenes/fuentes
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => window.clearTimeout(t);
  }, []);

  if (n === 0) return null;
  const f = flavors[idx];
  const t = flavorTheme(f.nombre, idx);

  return (
    <section ref={root} id="sabores" aria-label="Nuestros sabores">
      {/* Escritorio: escena fijada */}
      <div
        className="relative hidden h-svh overflow-hidden transition-[background-color,color] duration-[600ms] ease-[cubic-bezier(.22,1,.36,1)] min-[861px]:motion-safe:block"
        style={{ backgroundColor: t.bg, color: t.ink }}
      >
        <div className="mx-auto grid h-full max-w-[1240px] grid-cols-2 items-center px-[max(5vw,16px)]">
          <div>
            <p aria-live="polite" className="mb-1 flex items-center gap-3 font-sans text-sm font-semibold">
              <span className="opacity-90">Sabor {idx + 1} de {n}</span>
              <span className="price-plate text-base">{priceLabel(f.precioCents, ivaRateBp)}</span>
              <span className="opacity-90">por bola</span>
            </p>
            <div className="overflow-hidden pb-[0.08em]">
              <h2 data-fname className={`mb-[18px] mt-2.5 leading-[.85] tracking-[-0.02em] ${sizeFor(show(f.nombre))}`}>
                {show(f.nombre)}
              </h2>
            </div>
            {f.descripcion && <p className="max-w-[34ch] text-lg">{f.descripcion}</p>}
            <div aria-hidden className="mt-7 flex gap-2">
              {flavors.map((_, i) => (
                <span key={i} className="h-1 w-[34px] rounded bg-current transition-opacity duration-500" style={{ opacity: i === idx ? 1 : 0.3 }} />
              ))}
            </div>
          </div>
          <div className="flex justify-center">
            <Cone scoop={t.scoop} className="w-[min(42vw,420px)]" />
          </div>
        </div>
      </div>

      {/* Móvil y "reducir movimiento": carrusel horizontal con snap */}
      <div className="flex min-[861px]:motion-safe:hidden flex-col bg-brown py-10">
        <h2 className="sr-only">Nuestros sabores</h2>
        <ul
          tabIndex={0}
          aria-label="Sabores, desliza para ver más"
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[max(5vw,16px)] pb-2 [scrollbar-width:none]"
        >
          {flavors.map((p, i) => {
            const th = flavorTheme(p.nombre, i);
            return (
              <li
                key={p.id}
                className="flex w-[78vw] max-w-[360px] shrink-0 snap-center flex-col items-center rounded-[28px] px-6 pb-8 pt-6 text-center"
                style={{ backgroundColor: th.bg, color: th.ink }}
              >
                <Cone scoop={th.scoop} className="w-[46%] max-w-[150px]" />
                <p className="mt-3 text-sm font-semibold opacity-90">
                  Sabor {i + 1} de {n}
                </p>
                <h3 className="mt-1 text-[clamp(2.5rem,12vw,3.5rem)] leading-[.9] tracking-[-0.02em]">{show(p.nombre)}</h3>
                {p.descripcion && <p className="mt-3 text-base">{p.descripcion}</p>}
                <p className="mt-4 flex items-center gap-2 font-display text-lg">
                  <span className="price-plate">{priceLabel(p.precioCents, ivaRateBp)}</span> por bola
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
