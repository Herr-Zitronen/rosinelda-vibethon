"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { PublicProduct } from "@/server/public";
import { cn } from "@/lib/cn";
import { slugify } from "@/lib/slug";
import { cutoutOf } from "./cutout";
import { CONTAINER, SECTION_Y } from "./layout";
import { flavorTheme } from "./flavor-theme";
import { SectionHeading } from "./motion/split-heading";
import { useFinePointer, useIsReducedMotion } from "./motion/hooks";
import { GSAP_EASE } from "./motion/tokens";
import { priceLabel } from "./price";
import { TransitionLink } from "./transition";

gsap.registerPlugin(useGSAP);

const show = (name: string) => name.replace(/^bolas?\s+de\s+/i, "");

/** Recorte del sabor o, si falta, una bola del color del sabor. */
function Cup({ f, index, sizes }: { f: PublicProduct; index: number; sizes: string }) {
  const cut = cutoutOf(f);
  if (cut) return <Image src={cut} alt="" fill sizes={sizes} className="object-contain drop-shadow-[0_18px_18px_rgba(0,0,0,.45)]" />;
  return <span aria-hidden className="absolute inset-[12%] rounded-full" style={{ background: flavorTheme(f.nombre, index).scoop, boxShadow: "inset -1.2rem -1.6rem 0 rgba(0,0,0,.16), inset .8rem .8rem 0 rgba(255,255,255,.18)" }} />;
}

/**
 * Índice gigante de sabores sobre café casi negro. Con mouse, la copa sigue al cursor (quickTo);
 * en táctil, la copa aparece dentro de la fila que cruza el centro de la pantalla.
 */
export function FlavorIndex({
  flavors,
  ivaRateBp,
  title,
  id = "indice-sabores",
}: {
  flavors: PublicProduct[];
  ivaRateBp: number;
  title: string;
  id?: string;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const cup = useRef<HTMLDivElement>(null);
  const move = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);
  const fine = useFinePointer();
  const reduce = useIsReducedMotion();
  const [active, setActive] = useState<number | null>(null);

  useGSAP(
    () => {
      if (!cup.current) return;
      const opts = { duration: reduce ? 0 : 0.6, ease: GSAP_EASE.expo };
      move.current = { x: gsap.quickTo(cup.current, "x", opts), y: gsap.quickTo(cup.current, "y", opts) };
    },
    { scope: stage, dependencies: [reduce] },
  );

  // Táctil / sin hover: la fila que cruza el centro de la pantalla muestra su copa.
  useEffect(() => {
    if (fine || !stage.current) return;
    const rows = Array.from(stage.current.querySelectorAll<HTMLElement>("[data-row]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.row));
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, [fine, flavors.length]);

  const place = (clientX: number, clientY: number) => {
    const r = stage.current?.getBoundingClientRect();
    if (r) {
      move.current?.x(clientX - r.left);
      move.current?.y(clientY - r.top);
    }
  };

  if (flavors.length === 0) return null;
  return (
    <section aria-labelledby={id} className={cn("relative grain grain-dark bg-blk text-cream", SECTION_Y)}>
      <div className={cn(CONTAINER, "relative z-[2]")}>
        <SectionHeading id={id} text={title} className="font-display text-h2 text-cream" />
        <div
          ref={stage}
          className="relative mt-10"
          onPointerMove={(e) => fine && e.pointerType === "mouse" && place(e.clientX, e.clientY)}
          onPointerLeave={() => fine && setActive(null)}
        >
          <ul>
            {flavors.map((f, i) => {
              const theme = flavorTheme(f.nombre, i);
              const dim = active !== null && active !== i;
              return (
                <li key={f.id} className="border-t border-cream/20 last:border-b">
                  <TransitionLink
                    href={`/menu/${slugify(f.nombre)}`}
                    color={theme.bg}
                    label={show(f.nombre)}
                    data-row={i}
                    onPointerEnter={(e) => fine && e.pointerType === "mouse" && setActive(i)}
                    onFocus={(e) => {
                      if (!fine) return;
                      setActive(i);
                      const r = e.currentTarget.getBoundingClientRect();
                      place(r.left + r.width * 0.7, r.top + r.height / 2);
                    }}
                    onBlur={() => fine && setActive(null)}
                    className={cn(
                      "flex min-h-14 items-center gap-4 py-3 transition-opacity duration-300 ease-out-soft focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-4 focus-visible:outline-sky motion-reduce:transition-none sm:gap-8",
                      dim && "opacity-40",
                    )}
                  >
                    <span aria-hidden className="w-8 shrink-0 text-label tabular-nums text-cream/70 sm:w-12">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 font-display text-display">{show(f.nombre)}</span>
                    <span className="shrink-0 font-display text-cta tabular-nums text-cream">{priceLabel(f.precioCents, ivaRateBp)}</span>
                    <span
                      aria-hidden
                      className={cn(
                        "relative size-14 shrink-0 scale-50 opacity-0 transition-[opacity,scale] duration-500 ease-out-expo motion-reduce:transition-none sm:size-20 [@media(pointer:fine)]:hidden",
                        active === i && "scale-100 opacity-100",
                      )}
                    >
                      <Cup f={f} index={i} sizes="80px" />
                    </span>
                  </TransitionLink>
                </li>
              );
            })}
          </ul>
          <div
            ref={cup}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-[3] hidden size-[clamp(180px,22vw,320px)] -translate-x-1/2 -translate-y-1/2 [@media(pointer:fine)]:block"
          >
            {flavors.map((f, i) => (
              <span
                key={f.id}
                className={cn(
                  "absolute inset-0 scale-75 opacity-0 transition-[opacity,scale] duration-300 ease-out-expo motion-reduce:transition-none",
                  active === i && "scale-100 opacity-100",
                )}
              >
                <Cup f={f} index={i} sizes="320px" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
