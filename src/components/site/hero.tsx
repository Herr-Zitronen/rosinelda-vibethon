"use client";
import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { PublicProduct } from "@/server/public";
import { priceLabel } from "./price";
import { ButtonLink } from "./button";
import { COLORS } from "./routes";
import { LiveStrip } from "./live-strip";
import { openStatus, type OpenRange } from "@/lib/open-hours";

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

export function Hero({
  slogan,
  products,
  ivaRateBp,
  horario,
  heladoDelDia,
}: {
  slogan: string;
  /** Productos candidatos (destacados primero); se usan los que tengan recorte. */
  products: PublicProduct[];
  ivaRateBp: number;
  /** Rango parseado del horario; si es null la franja se oculta. */
  horario?: OpenRange | null;
  heladoDelDia?: string | null;
  /** Compatibilidad: ya no se usa textura. */
  texture?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const withCut = products.filter((p) => p.imagenRecorteUrl);
  const pool = (withCut.length ? withCut : products.filter((p) => p.imagenUrl)).slice(0, 1);
  const current = pool[0];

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
        const wide = window.matchMedia("(min-width: 768px)").matches;
        gsap.set(q("[data-block]"), wide ? { xPercent: 100 } : { yPercent: 100 });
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
              color: getComputedStyle(target).color,
              duration: 1.05,
              ease: "power4.inOut",
              transformOrigin: "0 0",
            });
          }, 1.35)
          .add(() => {
            finish();
            gsap.to(q("[data-block]"), { xPercent: 0, yPercent: 0, duration: 1.1, ease: "expo.out" });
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
        className="rs-intro fixed inset-0 z-[90] grid place-items-center bg-bg text-fg"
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
            <rect data-liquid x="15" y="6" width="80" height="76" fill={COLORS.red} style={{ transformOrigin: "50% 100%", transformBox: "fill-box" }} />
          </g>
        </svg>
        <div data-flyer className="absolute bottom-[8vh] left-1/2 w-[min(46vw,420px)] -translate-x-1/2 text-fg">
          <Name className="block h-auto w-full" />
        </div>
      </div>
    <section ref={root} id="inicio" aria-labelledby="hero-titulo" className="relative h-svh min-h-[620px] overflow-hidden bg-bg text-fg">
      <h1 id="hero-titulo" className="sr-only">
        La Rosinelda{lines.length ? `: ${lines.join(" ")}` : ""}
      </h1>

      {/* Bloque oscuro a sangre, esquinas rectas */}
      <div
        data-block
        aria-hidden
        className="grain grain-dark absolute z-0 bg-blk max-md:inset-x-0 max-md:bottom-0 max-md:h-[50%] md:inset-y-0 md:right-0 md:w-[58%]"
      />

      {/* Nombre gigante detrás de la copa: marrón sobre crema y crema sobre el bloque */}
      <div data-namewrap className="absolute inset-x-[4vw] top-[24%] z-[1] md:top-1/2 md:-translate-y-[58%]">
        <div data-name className="relative">
          <Name className="block h-auto w-full text-fg md:[clip-path:inset(0_58.7%_0_0)]" />
          <Name className="absolute inset-0 block h-auto w-full text-[#FFFFFF] [clip-path:inset(0_0_0_41.3%)] max-md:hidden" />
        </div>
      </div>

      {/* Copa */}
      <div data-cupwrap className="absolute inset-x-0 bottom-[34%] top-[14%] z-[2] [perspective:900px] md:inset-x-auto md:bottom-[8%] md:left-[26%] md:top-[10%] md:w-[48%]">
        <div data-cup className="relative h-full w-full">
          <div data-bob className="relative h-full w-full">
            <div data-tilt className="relative h-full w-full [transform-style:preserve-3d]">
              {current && (current.imagenRecorteUrl ?? current.imagenUrl) && (
                <Image
                  src={(current.imagenRecorteUrl ?? current.imagenUrl)!}
                  alt={current.nombre}
                  fill
                  sizes="(max-width: 860px) 90vw, 48vw"
                  priority
                  fetchPriority="high"
                  className={`object-contain drop-shadow-[0_34px_28px_rgba(0,0,0,.35)] ${current.imagenRecorteUrl ? "" : "scale-75 rounded-full object-cover"}`}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {horario && (
        <div className="absolute left-[max(4vw,16px)] top-[88px] z-[4] md:top-24">
          <LiveStrip range={horario} initial={openStatus(horario, Date.now())} helado={heladoDelDia} />
        </div>
      )}

      {/* Datos del producto + acción */}
      <div
        data-hud
        className="absolute inset-x-0 bottom-0 z-[4] flex flex-wrap items-end justify-between gap-x-8 gap-y-5 px-[max(4vw,16px)] pb-[max(28px,env(safe-area-inset-bottom))] max-md:pb-28"
      >
        <div data-ui className="min-w-0 max-md:text-[#FFFFFF] md:max-w-[34vw]">
          {lines.length > 0 && <p className="mb-2 text-body font-semibold">{lines.join(" ")}</p>}
          {current && (
            <p className="font-display text-h3 leading-none">
              {current.nombre}
              <span className="ml-4 align-baseline font-display tabular-nums">{priceLabel(current.precioCents, ivaRateBp)}</span>
            </p>
          )}
        </div>
        <div data-ui className="md:pr-[1vw]">
          <ButtonLink href="/menu" color={COLORS.yellow} label="Menú">
            Ver el menú
          </ButtonLink>
        </div>
      </div>

    </section>
    </>
  );
}
