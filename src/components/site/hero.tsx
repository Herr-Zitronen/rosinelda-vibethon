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
import { TransitionLink } from "./transition";
import { slugify } from "@/lib/slug";
import { GSAP_EASE } from "./motion/tokens";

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

const cutOf = (p: PublicProduct) => (p.imagenRecorteUrl ?? p.imagenUrl)!;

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
  const pool = withCut.length ? withCut : products.filter((p) => p.imagenUrl);
  const current = pool[0];
  const favorites = (pool.filter((p) => p.destacado).length >= 3 ? pool.filter((p) => p.destacado) : pool).slice(0, 3);
  const sides = (pool.length >= 7 ? pool.slice(4, 7) : pool.slice(1, 4)).filter((p) => p.id !== current?.id);
  // Posición y velocidad de cada capa lateral (profundidad distinta).
  const SIDE_POS = [
    "left-[6vw] top-[34%] w-[17vw] h-[26%]",
    "right-[7vw] top-[24%] w-[15vw] h-[24%]",
    "left-[21vw] bottom-[16%] w-[12vw] h-[20%]",
  ];
  const SIDE_RISE = ["-55vh", "-95vh", "-28vh"];
  // Amplitud máxima del parallax de puntero por capa (px): copa al frente, laterales más lejos = menos.
  const SIDE_PAR = [8, 6, 4];

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const html = document.documentElement;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // ---- Entrada "Telón con nombre": telón café, el nombre sube, el telón se levanta y la copa cae ----
      const intro = introRef.current ?? undefined;
      const iq = gsap.utils.selector(introRef);
      const block = (e: Event) => e.preventDefault();
      const blockKeys = (e: KeyboardEvent) => {
        if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) e.preventDefault();
      };
      let safety: number | undefined;
      const finish = () => {
        html.dataset.intro = "done";
        html.style.overflow = "";
        window.removeEventListener("wheel", block);
        window.removeEventListener("touchmove", block);
        window.removeEventListener("keydown", blockKeys);
        if (safety) window.clearTimeout(safety);
        try {
          sessionStorage.setItem(INTRO_KEY, "1");
        } catch {}
      };
      if (intro && html.dataset.intro !== "done" && !reduce) {
        html.style.overflow = "hidden";
        window.addEventListener("wheel", block, { passive: false });
        window.addEventListener("touchmove", block, { passive: false });
        window.addEventListener("keydown", blockKeys);
        window.scrollTo(0, 0);
        safety = window.setTimeout(finish, 3000);
        gsap.set(q("[data-cup]"), { yPercent: -70, opacity: 0 });
        gsap.set(q("[data-ui]"), { y: 16, opacity: 0 });
        gsap.set(q("[data-side]"), { opacity: 0 });
        gsap.set(q("[data-shadow]"), { opacity: 0 });
        const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.expo } });
        tl.fromTo(iq("[data-line]"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, 0.1)
          .to(intro, { yPercent: -100, duration: 0.75, ease: "power3.inOut" }, 0.6)
          .to(q("[data-cup]"), { yPercent: 0, opacity: 1, duration: 0.9, ease: GSAP_EASE.pop }, 0.85)
          .to(q("[data-side]"), { opacity: 1, duration: 0.6, ease: GSAP_EASE.soft }, 1.1)
          .to(q("[data-shadow]"), { opacity: 1, duration: 0.6, ease: GSAP_EASE.soft }, 1.1)
          .to(q("[data-ui]"), { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 }, 1.1)
          .add(finish, 1.5);
      } else {
        finish();
      }

      if (reduce) return;

      // ---- Scroll "Capas que suben": la copa solo sube suave; las capas laterales suben a distinta velocidad ----
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const lazy = { ease: "none", immediateRender: false } as const;
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
        });
        tl.fromTo(q("[data-cupwrap]"), { yPercent: 0 }, { yPercent: -22, ...lazy }, 0).fromTo(
          q("[data-namewrap]"),
          { yPercent: 0 },
          { yPercent: 14, ...lazy },
          0,
        );
        // Sombra de suelo: se encoge y se aclara conforme la copa se eleva.
        tl.fromTo(q("[data-shadow]"), { scaleX: 1, opacity: 1 }, { scaleX: 0.55, opacity: 0.15, ...lazy }, 0);
        q("[data-layer]").forEach((el: Element) => {
          tl.fromTo(el, { y: 0 }, { y: (el as HTMLElement).dataset.rise ?? "-40vh", ...lazy }, 0);
        });
      });
      // Parallax de puntero por capas (solo escritorio con mouse), sobre el ascenso por scroll.
      mm.add("(min-width: 768px) and (pointer: fine)", () => {
        const root_ = root.current;
        if (!root_) return;
        const layers = q("[data-par]").map((el: Element) => {
          const amp = Number((el as HTMLElement).dataset.par ?? 0);
          const opt = { duration: 0.8, ease: "power3.out" };
          return { amp, x: gsap.quickTo(el, "x", opt), y: gsap.quickTo(el, "y", opt) };
        });
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const r = root_.getBoundingClientRect();
          const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
          const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
          for (const l of layers) {
            l.x(-nx * l.amp);
            l.y(-ny * l.amp);
          }
        };
        const leave = () => {
          for (const l of layers) {
            l.x(0);
            l.y(0);
          }
        };
        root_.addEventListener("pointermove", move);
        root_.addEventListener("pointerleave", leave);
        return () => {
          root_.removeEventListener("pointermove", move);
          root_.removeEventListener("pointerleave", leave);
        };
      });
      mm.add("(max-width: 767px)", () => {
        const lazy = { ease: "none", immediateRender: false } as const;
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } })
          .fromTo(q("[data-cupwrap]"), { yPercent: 0 }, { yPercent: -14, ...lazy }, 0);
      });
      return () => {
        mm.revert();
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
        className="rs-intro fixed inset-0 z-[90] grid place-items-center bg-[#2A1608] text-[#FFFFFF]"
      >
        <div className="font-display text-[clamp(72px,20vw,260px)] font-bold uppercase leading-[0.85] tracking-tight">
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-line className="block">ROSI</span>
          </span>
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-line className="block">NELDA</span>
          </span>
        </div>
      </div>

      <section ref={root} id="inicio" aria-labelledby="hero-titulo" className="relative h-svh min-h-[620px] overflow-hidden bg-bg text-fg">
        <h1 id="hero-titulo" className="sr-only">
          La Rosinelda{lines.length ? `: ${lines.join(" ")}` : ""}
        </h1>

        {/* Nombre gigante detrás de la copa */}
        <div data-namewrap className="absolute inset-x-[3vw] top-[26%] z-[1] md:top-[22%]">
          <div data-name>
            <Name className="block h-auto w-full text-fg" />
          </div>
        </div>

        {/* Capas laterales: recortes reales a distintas profundidades (solo desde tablet) */}
        {sides.map((p, i) => (
          <div key={p.id} data-side aria-hidden className={`absolute z-[2] max-md:hidden ${SIDE_POS[i]}`}>
            <div data-layer data-rise={SIDE_RISE[i]} className="relative h-full w-full">
              <div data-par={SIDE_PAR[i]} className="relative h-full w-full">
              <Image
                src={cutOf(p)}
                alt=""
                fill
                sizes="17vw"
                className={`object-contain drop-shadow-[0_22px_18px_rgba(0,0,0,.28)] ${p.imagenRecorteUrl ? "" : "rounded-full object-cover"}`}
              />
              </div>
            </div>
          </div>
        ))}

        {/* Sombra de suelo bajo la copa */}
        <div
          data-shadow
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-[30%] z-[2] mx-auto h-6 w-[min(60vw,300px)] bg-[radial-gradient(closest-side,rgba(0,0,0,.32),transparent)] md:bottom-[8%] md:w-[min(34vw,440px)]"
        />

        {/* Copa al frente */}
        <div data-cupwrap className="absolute inset-x-0 bottom-[30%] top-[22%] z-[3] mx-auto w-[min(78vw,420px)] md:bottom-[9%] md:top-[19%] md:w-[min(44vw,560px)]">
          <div data-par="14" className="h-full w-full">
          <div data-cup className="relative h-full w-full">
            {current && (
              <Image
                src={cutOf(current)}
                alt={current.nombre}
                fill
                sizes="(max-width: 767px) 78vw, 44vw"
                priority
                fetchPriority="high"
                className={`object-contain drop-shadow-[0_34px_28px_rgba(0,0,0,.35)] ${current.imagenRecorteUrl ? "" : "scale-75 rounded-full object-cover"}`}
              />
            )}
          </div>
          </div>
        </div>

        {/* Riel inferior izquierdo: tres favoritos reales */}
        {favorites.length > 0 && (
          <ul
            aria-label="Favoritos de la casa"
            className="absolute bottom-[max(16px,env(safe-area-inset-bottom))] left-[max(4vw,16px)] z-[5] flex gap-3 max-md:hidden"
          >
            {favorites.map((p) => (
              <li key={p.id} data-ui>
                <TransitionLink
                  href={`/menu/${slugify(p.nombre)}`}
                  color={COLORS.yellow}
                  label={p.nombre}
                  className="flex min-h-14 items-center gap-3 border-2 border-brown bg-white py-1 pl-1 pr-4 text-brown transition-colors duration-200 hover:bg-beige focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-red"
                >
                  <span className="relative block size-12 shrink-0">
                    <Image src={cutOf(p)} alt="" fill sizes="48px" className="object-contain" />
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="font-display text-body font-bold">{p.nombre}</span>
                    <span className="text-label font-semibold tabular-nums text-brown-light">{priceLabel(p.precioCents, ivaRateBp)}</span>
                  </span>
                </TransitionLink>
              </li>
            ))}
          </ul>
        )}

        {/* Bloque inferior derecho: eslogan y acción */}
        <div
          data-ui
          className="absolute bottom-[88px] md:bottom-0 right-0 z-[6] flex w-full flex-col items-start gap-4 bg-[#2A1608] px-[max(4vw,16px)] py-5 pb-[max(20px,env(safe-area-inset-bottom))] text-[#FFFFFF] md:w-[min(380px,40vw)] md:px-6"
        >
          {lines.length > 0 && <p className="font-display text-h3 font-bold leading-tight">{lines.join(" ")}</p>}
          <ButtonLink href="/menu" color={COLORS.yellow} label="Menú">
            Ver la carta
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
