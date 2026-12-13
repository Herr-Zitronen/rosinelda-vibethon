"use client";
import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, MapPin } from "lucide-react";
import type { PublicProduct } from "@/server/public";
import { priceLabel } from "./price";
import { SplitReveal } from "./motion/split-reveal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Divide el eslogan en dos líneas: en la primera puntuación, o en el espacio más centrado. */
export function splitSlogan(s: string): string[] {
  const text = s.trim().replace(/\s+/g, " ");
  if (!text) return [];
  const punct = text.search(/[,.;:!?]\s/);
  if (punct > 0) return [text.slice(0, punct + 1), text.slice(punct + 2)];
  const words = text.split(" ");
  if (words.length < 2) return [text];
  let best = 1;
  let diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (d < diff) {
      diff = d;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

type Orbit = { x: number; y: number; rot: number };
const ORBITS: Orbit[] = [
  { x: -240, y: -160, rot: -25 },
  { x: 180, y: -60, rot: 20 },
  { x: -120, y: 120, rot: 15 },
];
const ORBIT_POS = [
  "left-[-6%] top-[2%] z-[3] w-[30%] aspect-[3/4]",
  "right-[-6%] top-[8%] z-[1] w-[28%] aspect-[3/4]",
  "right-[-4%] bottom-[2%] z-[3] w-[34%] aspect-[4/3]",
];

function Cut({ p, sizes, priority, rounded }: { p: PublicProduct; sizes: string; priority?: boolean; rounded?: boolean }) {
  const src = p.imagenRecorteUrl ?? p.imagenUrl;
  if (!src) return null;
  const circle = !p.imagenRecorteUrl || rounded;
  return (
    <Image
      src={src}
      alt={p.nombre}
      fill
      sizes={sizes}
      priority={priority}
      fetchPriority={priority ? "high" : undefined}
      className={circle ? "rounded-full object-cover" : "object-contain"}
    />
  );
}

export function Hero({
  slogan,
  products,
  ivaRateBp,
  texture,
}: {
  slogan: string;
  /** Productos candidatos (destacados primero); se usan los que tengan recorte. */
  products: PublicProduct[];
  ivaRateBp: number;
  /** Textura sutil de fondo (frutas). */
  texture?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const withCut = products.filter((p) => p.imagenRecorteUrl);
  const pool = (withCut.length ? withCut : products.filter((p) => p.imagenUrl)).slice(0, 4);
  const [main, ...orbiters] = pool;
  const lines = splitSlogan(slogan);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 861px)" },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
          if (!motion) return;
          const q = gsap.utils.selector(root);

          // Entrada
          gsap.from(q("#hero-titulo .split-line > span"), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.12, delay: 0.15 });
          gsap.from(q("[data-in]"), { y: 24, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08, delay: 0.45 });
          gsap.from(q("[data-pop]"), { scale: 0.6, opacity: 0, duration: 1.2, ease: "back.out(1.6)", stagger: 0.08, delay: 0.3 });
          // Flotación en un contenedor interno (no choca con el scrub del externo)
          q("[data-bob]").forEach((el, i) => {
            gsap.to(el, { y: i % 2 ? 12 : -14, duration: 2.6 + i * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.2 });
          });

          const dots = q("[data-speed]") as HTMLElement[];
          const orbit = q("[data-orbit]");
          if (desktop) {
            const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "+=110%", scrub: 0.6, pin: true } });
            const lazy = { immediateRender: false, ease: "none" } as const;
            tl.fromTo(q("[data-main]"), { scale: 1, rotate: 0 }, { scale: 1.35, rotate: -14, ...lazy }, 0)
              .fromTo(
                orbit,
                { x: 0, y: 0, rotate: 0, opacity: 1 },
                { x: (i: number) => ORBITS[i % 3].x, y: (i: number) => ORBITS[i % 3].y, rotate: (i: number) => ORBITS[i % 3].rot, opacity: 0, ...lazy },
                0,
              )
              .fromTo(q("#hero-titulo .split-line"), { yPercent: 0, opacity: 1 }, { yPercent: -40, opacity: 0, stagger: 0.05, ...lazy }, 0)
              .fromTo(q("[data-fade]"), { opacity: 1, y: 0 }, { opacity: 0, y: -30, ...lazy }, 0);
            dots.forEach((el) => tl.fromTo(el, { yPercent: 0 }, { yPercent: Number(el.dataset.speed) * 200, ...lazy }, 0));
          } else {
            // Móvil: sin pin, parallax ligero
            const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
            tl.fromTo(q("[data-main]"), { y: 0, scale: 1 }, { y: -40, scale: 1.08, ease: "none", immediateRender: false }, 0)
              .fromTo(orbit, { y: 0 }, { y: (i: number) => (i % 2 ? 50 : -50), ease: "none", immediateRender: false }, 0)
              .fromTo(q("[data-copy]"), { y: 0 }, { y: -30, ease: "none", immediateRender: false }, 0);
            dots.forEach((el) => tl.fromTo(el, { yPercent: 0 }, { yPercent: Number(el.dataset.speed) * 120, ease: "none", immediateRender: false }, 0));
          }
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="inicio"
      aria-labelledby="hero-titulo"
      className="relative isolate min-h-[640px] overflow-hidden bg-sky text-brown min-[861px]:h-svh"
    >
      {texture && (
        <Image src={texture} alt="" aria-hidden fill sizes="100vw" className="-z-10 object-cover opacity-[0.12] mix-blend-multiply" />
      )}
      <div
        aria-hidden
        data-speed="-0.25"
        className="absolute -right-[14vw] -top-[18vw] -z-10 aspect-square w-[46vw] rounded-full bg-yellow opacity-90"
      />
      <div
        aria-hidden
        data-speed="0.3"
        className="absolute -bottom-[6vw] -left-[6vw] -z-10 aspect-square w-[22vw] rounded-full bg-white opacity-35"
      />

      <div className="mx-auto grid h-full max-w-[1240px] items-center gap-[2vw] px-[max(5vw,16px)] pb-20 pt-24 min-[861px]:grid-cols-[1.2fr_1fr] min-[861px]:py-0">
        <div data-copy>
          <span data-in data-fade className="mb-5 inline-block rounded-full bg-yellow px-3.5 py-1.5 font-sans text-sm font-semibold text-brown">
            Desde 1988 · Ibarra, Ecuador
          </span>
          <SplitReveal
            as="h1"
            id="hero-titulo"
            lines={lines}
            trigger={false}
            className="whitespace-nowrap text-[clamp(2.75rem,7.2vw,7rem)] leading-[.95] tracking-[-0.02em] text-brown"
          />
          <p data-in data-fade className="mb-7 mt-5 max-w-[30ch] text-[clamp(17px,1.5vw,20px)] leading-relaxed text-brown">
            Heladería, frutería y cafetería. Copas que se arman frente a ti con fruta fresca de la sierra.
          </p>
          <div data-in data-fade className="flex flex-wrap gap-3">
            <a
              href="#menu"
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-red px-6 font-display text-lg text-white shadow-[0_10px_24px_-8px_rgba(187,31,52,.6)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[.97]"
            >
              Ver el menú <ArrowRight className="size-5" aria-hidden />
            </a>
            <a
              href="#visitanos"
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full px-6 font-display text-lg text-brown shadow-[inset_0_0_0_2px_var(--color-brown)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white/30 active:scale-[.97]"
            >
              <MapPin className="size-5" aria-hidden /> Cómo llegar
            </a>
          </div>
        </div>

        {main && (
          <div className="relative mx-auto aspect-square w-[min(86vw,440px)] justify-self-center min-[861px]:h-[min(72vh,660px)] min-[861px]:w-auto">
            <div aria-hidden className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff_0,#fff8ec_55%,#f1e2c2_100%)]" />
            <div data-pop className="absolute inset-x-[12%] bottom-[2%] top-[4%] z-[2]">
              <div data-main className="size-full">
                <div data-bob className="relative size-full">
                  <ShadowCut />
                  <Cut p={main} priority sizes="(min-width: 861px) 40vw, 80vw" />
                </div>
              </div>
            </div>
            {orbiters.slice(0, 3).map((p, i) => (
              <div key={p.id} data-pop className={`absolute ${ORBIT_POS[i]}`}>
                <div data-orbit className="size-full">
                  <div data-bob className="relative size-full">
                    {p.imagenRecorteUrl && <ShadowCut />}
                    <Cut p={p} sizes="(min-width: 861px) 14vw, 30vw" />
                  </div>
                </div>
              </div>
            ))}
            <div data-fade className="absolute bottom-[10%] left-[6%] z-[4]">
              <div data-pop className="rounded-[18px] bg-white px-4 py-2.5 text-sm shadow-[0_14px_30px_-12px_rgba(61,32,8,.35)]">
                <span className="block text-brown">{main.nombre}</span>
                <b className="block font-display text-2xl tabular-nums text-red">{priceLabel(main.precioCents, ivaRateBp)}</b>
                <span className="block text-xs text-brown-light">IVA incluido</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div aria-hidden className="absolute inset-x-0 bottom-5 z-[5] flex justify-center max-[860px]:hidden">
        <div data-fade className="flex flex-col items-center gap-1.5 text-[13px] text-brown">
          Desliza
          <i className="hero-hint block h-[34px] w-0.5 origin-top rounded-sm bg-brown" />
        </div>
      </div>

      <style>{`
        .hero-hint{animation:hero-hint 1.6s cubic-bezier(.22,1,.36,1) infinite}
        @keyframes hero-hint{0%{transform:scaleY(0)}50%{transform:scaleY(1)}100%{transform:scaleY(1);opacity:0}}
      `}</style>
    </section>
  );
}

function ShadowCut() {
  return (
    <span
      aria-hidden
      className="absolute inset-x-[18%] -bottom-[2%] h-[9%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(61,32,8,.32)_0,rgba(61,32,8,0)_70%)]"
    />
  );
}
