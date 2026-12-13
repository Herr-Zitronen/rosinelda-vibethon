"use client";
import { useRef, useState } from "react";
import { z } from "zod";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PublicProduct } from "@/server/public";
import { CONTAINER } from "./layout";
import { SectionTitle } from "./kit";
import { ProductVisual } from "./product-visual";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Hito = { anio: string; titulo: string; texto: string };

const hitosSchema = z
  .array(z.object({ anio: z.coerce.string().max(12), titulo: z.string().min(1).max(80), texto: z.string().max(280).default("") }))
  .min(1)
  .max(8);

/** Secuencia neutra: solo 1988 (fundación) y «Hoy» llevan fecha; el resto se rotula por tema. */
const DEFAULT_HITOS: Hito[] = [
  { anio: "1988", titulo: "Abre la vitrina en Ibarra", texto: "Una heladería de barrio con helados hechos con cariño, para compartir." },
  { anio: "Copas", titulo: "La copa de la casa", texto: "Bolas generosas, fruta y toppings armados al momento frente a ti." },
  { anio: "Fruta", titulo: "Frutería", texto: "Fresas con crema, ensaladas y jugos con fruta de la sierra." },
  { anio: "Café", titulo: "Cafetería y desayunos", texto: "Café de altura y algo rico para empezar el día." },
  { anio: "Hoy", titulo: "El placer de saborear", texto: "La misma receta de siempre, ahora también a un clic de distancia." },
];

function parseHitos(raw: string | undefined): Hito[] {
  if (!raw) return DEFAULT_HITOS;
  try {
    const r = hitosSchema.safeParse(JSON.parse(raw));
    return r.success ? r.data : DEFAULT_HITOS;
  } catch {
    return DEFAULT_HITOS;
  }
}

export function StoryGallery({ products, settings }: { products: PublicProduct[]; settings: Record<string, string> }) {
  const hitos = parseHitos(settings.historia_hitos);
  const nombre = settings.nombre_local ?? "La Rosinelda";
  const withPhoto = products.filter((p) => p.imagenUrl);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
        const sec = section.current;
        const tr = track.current;
        if (!sec || !tr) return;
        sec.dataset.pinned = "1";
        const dist = () => Math.max(0, tr.scrollWidth - window.innerWidth);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: sec,
            start: "top top",
            end: () => "+=" + dist(),
            scrub: 0.8,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(tr, { x: () => -dist() }, 0);
        if (bar.current) tl.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1 }, 0);
        return () => {
          delete sec.dataset.pinned;
        };
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  const go = (dir: 1 | -1) => {
    const tr = track.current;
    if (!tr) return;
    const cards = Array.from(tr.children) as HTMLElement[];
    const next = Math.max(0, Math.min(cards.length - 1, index + dir));
    tr.scrollTo({ left: cards[next].offsetLeft - cards[0].offsetLeft, behavior: "smooth" });
    setIndex(next);
  };
  const onScroll = () => {
    const tr = track.current;
    if (!tr || section.current?.dataset.pinned) return;
    const cards = Array.from(tr.children) as HTMLElement[];
    const x = tr.scrollLeft + cards[0].offsetLeft;
    let best = 0;
    cards.forEach((c, i) => {
      if (Math.abs(c.offsetLeft - x) < Math.abs(cards[best].offsetLeft - x)) best = i;
    });
    setIndex(best);
  };

  return (
    <section
      id="historia"
      ref={section}
      aria-label="Nuestra historia"
      className="group relative flex scroll-mt-20 flex-col justify-center overflow-hidden bg-beige py-[clamp(72px,10vw,140px)] text-brown data-[pinned]:min-h-screen data-[pinned]:py-10 dark:bg-surface-2 dark:text-fg"
    >
      <div className={`${CONTAINER} flex flex-wrap items-end justify-between gap-6`}>
        <SectionTitle title="De 1988 a hoy">Una heladería de barrio que creció junto a Ibarra. Así se ha ido armando {nombre}.</SectionTitle>
        <div className="flex gap-2 group-data-[pinned]:hidden">
          <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Hito anterior" className="grid size-12 place-items-center rounded-full bg-brown text-white transition active:scale-95 disabled:opacity-40 dark:bg-yellow dark:text-brown">
            <ChevronLeft className="size-6" strokeWidth={1.75} aria-hidden />
          </button>
          <button type="button" onClick={() => go(1)} disabled={index >= hitos.length - 1} aria-label="Hito siguiente" className="grid size-12 place-items-center rounded-full bg-brown text-white transition active:scale-95 disabled:opacity-40 dark:bg-yellow dark:text-brown">
            <ChevronRight className="size-6" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      </div>

      <div
        ref={track}
        onScroll={onScroll}
        tabIndex={0}
        role="list"
        aria-label="Línea de tiempo"
        className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-6 [scrollbar-width:none] sm:gap-7 sm:px-[5vw] group-data-[pinned]:w-max group-data-[pinned]:snap-none group-data-[pinned]:overflow-visible group-data-[pinned]:pb-4 [&::-webkit-scrollbar]:hidden"
      >
        {hitos.map((h, i) => {
          const p = withPhoto.length ? withPhoto[i % withPhoto.length] : null;
          return (
            <article
              key={i}
              role="listitem"
              className="w-[min(78vw,420px)] shrink-0 snap-start overflow-hidden rounded-[28px] bg-surface shadow-[0_30px_50px_-30px_rgba(61,32,8,.5)] dark:bg-surface"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-beige/40">
                {p ? <ProductVisual src={p.imagenUrl} alt="" seed={p.id} sizes="(min-width:861px) 420px, 78vw" /> : <ProductVisual src={null} alt="" seed={i} sizes="420px" />}
              </div>
              <div className="px-6 pb-7 pt-5">
                <p className="font-display text-[clamp(2.5rem,4vw,3.5rem)] leading-none text-red dark:text-yellow">{h.anio}</p>
                <h3 className="mt-2 font-display text-2xl leading-tight text-brown dark:text-fg">{h.titulo}</h3>
                {h.texto && <p className="mt-2 text-base leading-relaxed text-fg-muted">{h.texto}</p>}
              </div>
            </article>
          );
        })}
      </div>

      <div className={`${CONTAINER} hidden group-data-[pinned]:block`} aria-hidden>
        <span className="block h-1 overflow-hidden rounded-full bg-brown/15 dark:bg-white/15">
          <span ref={bar} className="block h-full origin-left scale-x-0 rounded-full bg-red" />
        </span>
      </div>
    </section>
  );
}

