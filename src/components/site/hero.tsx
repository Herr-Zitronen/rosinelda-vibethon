"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import type { PublicProduct } from "@/server/public";
import { priceLabel } from "./price";
import { TransitionLink } from "./transition";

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

/** Escenas de color (C2): fondo, tinta del nombre y del texto. */
const SCENES = [
  { bg: "#BB1F34", ink: "#FFF4E3" },
  { bg: "#FBD356", ink: "#61340E" },
  { bg: "#7DCBE3", ink: "#61340E" },
  { bg: "#61340E", ink: "#FFF4E3" },
] as const;

import { INTRO_KEY } from "./hero-intro-gate";

/** El nombre como SVG: ocupa exactamente el ancho de su caja, sin medir en JS. */
function Name({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 152" className={className} aria-hidden focusable="false">
      <text
        x="500"
        y="148"
        textAnchor="middle"
        textLength="1000"
        lengthAdjust="spacingAndGlyphs"
        fontSize="212"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display), 'Myriad Pro', sans-serif", fontWeight: 700 }}
      >
        ROSINELDA
      </text>
    </svg>
  );
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function Hero({
  slogan,
  products,
  ivaRateBp,
}: {
  slogan: string;
  /** Productos candidatos (destacados primero); se usan los que tengan recorte. */
  products: PublicProduct[];
  ivaRateBp: number;
  /** Compatibilidad: ya no se usa textura. */
  texture?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const withCut = products.filter((p) => p.imagenRecorteUrl);
  const pool = (withCut.length ? withCut : products.filter((p) => p.imagenUrl)).slice(0, 4);
  const [idx, setIdx] = useState(0);
  const scene = SCENES[idx % SCENES.length];
  const current = pool[idx % Math.max(pool.length, 1)];

  // Ciclo automático de sabor/color
  useEffect(() => {
    if (pool.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      if (!document.hidden && document.documentElement.dataset.intro === "done") setIdx((i) => (i + 1) % pool.length);
    }, 3600);
    return () => window.clearInterval(t);
  }, [pool.length]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const html = document.documentElement;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // ---- Entrada: la bola se llena, el nombre crece y se queda detrás de la copa ----
      const intro = introRef.current ?? undefined;
      const iq = gsap.utils.selector(introRef);
      const block = (e: Event) => e.preventDefault();
      const blockKeys = (e: KeyboardEvent) => {
        if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) e.preventDefault();
      };
      const finish = () => {
        html.dataset.intro = "done";
        html.style.overflow = "";
        window.removeEventListener("wheel", block);
        window.removeEventListener("touchmove", block);
        window.removeEventListener("keydown", blockKeys);
        try {
          sessionStorage.setItem(INTRO_KEY, "1");
        } catch {}
      };
      if (intro && html.dataset.intro !== "done" && !reduce) {
        const target = q("[data-name]")[0] as HTMLElement;
        const flyer = iq("[data-flyer]")[0] as HTMLElement;
        html.style.overflow = "hidden";
        window.addEventListener("wheel", block, { passive: false });
        window.addEventListener("touchmove", block, { passive: false });
        window.addEventListener("keydown", blockKeys);
        window.scrollTo(0, 0);
        gsap.set(q("[data-cup]"), { yPercent: 40, opacity: 0 });
        gsap.set(q("[data-ui]"), { y: 16, opacity: 0 });
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(flyer, { y: 16, opacity: 0, duration: 0.6 }, 0.1)
          .fromTo(iq("[data-liquid]"), { scaleY: 0 }, { scaleY: 1, duration: 1.15, ease: "power2.inOut" }, 0.15)
          .to(iq("[data-cone]"), { scale: 0.6, opacity: 0, y: -24, duration: 0.45, ease: "power2.in" }, 1.3)
          .add(() => {
            // FLIP: del nombre pequeño al nombre final
            const a = flyer.getBoundingClientRect();
            const b = target.getBoundingClientRect();
            gsap.to(flyer, {
              x: b.left - a.left,
              y: b.top - a.top,
              scale: b.width / a.width,
              color: SCENES[0].ink,
              duration: 1.05,
              ease: "power4.inOut",
              transformOrigin: "0 0",
            });
            gsap.to(intro, { backgroundColor: SCENES[0].bg, duration: 0.8, ease: "power2.inOut" });
          }, 1.35)
          .add(() => {
            finish();
            gsap.to(q("[data-cup]"), { yPercent: 0, opacity: 1, duration: 1.2, ease: "back.out(1.4)" });
            gsap.to(q("[data-ui]"), { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, delay: 0.25 });
          }, 2.45);
      } else {
        finish();
      }

      if (reduce) return;
      // ---- Inclinación 3D con el mouse ----
      const tilt = q("[data-tilt]")[0] as HTMLElement | undefined;
      const section = root.current;
      let onMove: ((e: PointerEvent) => void) | undefined;
      if (tilt && section && window.matchMedia("(pointer: fine)").matches) {
        const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.8, ease: "power3.out" });
        const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.8, ease: "power3.out" });
        onMove = (e) => {
          const r = section.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 22);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
        };
        section.addEventListener("pointermove", onMove);
      }
      gsap.to(q("[data-bob]"), { y: -10, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });

      // ---- Scroll: la copa se acerca y gira; el nombre crece y se desvanece ----
      const mm = gsap.matchMedia();
      mm.add("(min-width: 861px)", () => {
        const lazy = { ease: "none", immediateRender: false } as const;
        gsap
          .timeline({ scrollTrigger: { trigger: section, start: "top top", end: "+=90%", scrub: 0.6, pin: true } })
          .fromTo(q("[data-cupwrap]"), { scale: 1, rotate: 0, yPercent: 0 }, { scale: 1.45, rotate: -8, yPercent: -4, ...lazy }, 0)
          .fromTo(q("[data-namewrap]"), { scale: 1, opacity: 1 }, { scale: 1.25, opacity: 0.25, ...lazy }, 0)
          .fromTo(q("[data-hud]"), { opacity: 1, y: 0 }, { opacity: 0, y: 30, ...lazy }, 0);
      });
      return () => {
        if (onMove && section) section.removeEventListener("pointermove", onMove);
      };
    },
    { scope: root },
  );

  const lines = splitSlogan(slogan);

  return (
    <>
      {/* Entrada (primera visita de la sesión) */}
      <div
        ref={introRef}
        data-intro
        aria-hidden
        className="rs-intro fixed inset-0 z-[90] grid place-items-center bg-[#FFF4E3] text-brown"
      >
        <svg data-cone viewBox="0 0 110 130" className="w-[min(120px,28vw)]" aria-hidden focusable="false">
          <path d="M22 60 55 128 88 60z" fill="#D9C090" stroke="#875C38" strokeWidth="3" />
          <defs>
            <clipPath id="rs-scoop">
              <circle cx="55" cy="44" r="38" />
            </clipPath>
          </defs>
          <circle cx="55" cy="44" r="38" fill="#F3E4C6" />
          <g clipPath="url(#rs-scoop)">
            <rect data-liquid x="15" y="6" width="80" height="76" fill={SCENES[0].bg} style={{ transformOrigin: "50% 100%", transformBox: "fill-box" }} />
          </g>
        </svg>
        <div data-flyer className="absolute bottom-[8vh] left-1/2 w-[min(46vw,420px)] -translate-x-1/2 text-brown">
          <Name className="block h-auto w-full" />
        </div>
      </div>
    <section
      ref={root}
      id="inicio"
      aria-labelledby="hero-titulo"
      className="relative h-svh min-h-[620px] overflow-hidden transition-colors duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)]"
      style={{ backgroundColor: scene.bg, color: scene.ink }}
    >
      {/* Luz: foco arriba y viñeta en los bordes */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 38%, rgba(255,255,255,.32) 0, rgba(255,255,255,.09) 38%, transparent 70%), radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(0,0,0,.3) 100%)",
        }}
      />

      <h1 id="hero-titulo" className="sr-only">
        La Rosinelda{lines.length ? `: ${lines.join(" ")}` : ""}
      </h1>

      {/* Nombre detrás de la copa */}
      <div data-namewrap className="absolute inset-x-[4vw] top-1/2 z-[1] -translate-y-[58%]">
        <div data-name>
          <Name className="block h-auto w-full" />
        </div>
      </div>

      {/* Sombra de piso */}
      <div
        aria-hidden
        className="absolute bottom-[9%] left-1/2 z-[1] h-[6%] w-[34%] -translate-x-1/2 rounded-[50%]"
        style={{ background: "radial-gradient(closest-side, rgba(0,0,0,.35), transparent)" }}
      />

      {/* Copa */}
      <div data-cupwrap className="absolute inset-x-0 bottom-[6%] top-[12%] z-[2] [perspective:900px]">
        <div data-cup className="relative h-full w-full">
          <div data-bob className="relative h-full w-full">
            <div data-tilt className="relative h-full w-full [transform-style:preserve-3d]">
              {pool.map((p, i) => {
                const src = p.imagenRecorteUrl ?? p.imagenUrl;
                if (!src) return null;
                const on = i === idx % pool.length;
                return (
                  <Image
                    key={p.id}
                    src={src}
                    alt={on ? p.nombre : ""}
                    aria-hidden={!on}
                    fill
                    sizes="(max-width: 860px) 90vw, 50vw"
                    priority={i === 0}
                    fetchPriority={i === 0 ? "high" : undefined}
                    className={`object-contain drop-shadow-[0_34px_28px_rgba(0,0,0,.3)] transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(.34,1.45,.64,1)] ${
                      on ? "translate-y-0 rotate-0 opacity-100" : "pointer-events-none translate-y-[10%] -rotate-[5deg] opacity-0"
                    } ${p.imagenRecorteUrl ? "" : "scale-75 rounded-full object-cover"}`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Grano */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] opacity-[.32] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />

      {/* Datos del producto + acciones */}
      <div
        data-hud
        className="absolute inset-x-0 bottom-0 z-[4] flex flex-wrap items-end justify-between gap-x-8 gap-y-5 px-[max(4vw,16px)] pb-[max(28px,env(safe-area-inset-bottom))] max-md:pb-28"
      >
        <div data-ui className="min-w-0">
          {lines.length > 0 && <p className="mb-2 font-sans text-[15px] font-semibold opacity-85">{lines.join(" ")}</p>}
          {current && (
            <p className="font-display text-[clamp(1.5rem,2.6vw,2.25rem)] leading-none">
              {current.nombre}
              <span className="ml-4 align-baseline font-display tabular-nums opacity-90">{priceLabel(current.precioCents, ivaRateBp)}</span>
            </p>
          )}
        </div>
        <div data-ui className="flex flex-wrap gap-3">
          <TransitionLink
            href="/menu"
            color="#FBD356"
            label="Menú"
            className="group inline-flex min-h-[52px] items-center gap-3 rounded-full py-2 pl-6 pr-2 font-display text-[17px] transition-[transform,background-color,color] duration-[900ms] active:scale-[.97]"
            style={{ backgroundColor: scene.ink, color: scene.bg }}
          >
            Ver el menú
            <span className="grid size-9 place-items-center rounded-full" style={{ backgroundColor: scene.bg, color: scene.ink }}>
              <ArrowRight className="size-5 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-rotate-45" strokeWidth={1.75} aria-hidden />
            </span>
          </TransitionLink>
        </div>
      </div>

    </section>
    </>
  );
}
