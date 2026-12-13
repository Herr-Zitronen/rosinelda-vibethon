import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CONTAINER, SECTION_Y } from "./layout";
import { COLORS, CREAM } from "./routes";
import { TransitionLink } from "./transition";

export type ExploreCard = { href: string; title: string; text: string; color: string; ink: string; image: string | null };

export const EXPLORE_META = [
  { href: "/sabores", title: "Sabores", text: "Todos nuestros helados artesanales.", color: COLORS.red, ink: CREAM },
  { href: "/menu", title: "Menú", text: "Copas, frutas, bebidas y más.", color: COLORS.yellow, ink: COLORS.brown },
  { href: "/arma-tu-helado", title: "Arma tu helado", text: "Elige base, sabores y toppings.", color: COLORS.sky, ink: COLORS.brown },
  { href: "/historia", title: "Historia", text: "Desde 1988 en Ibarra.", color: COLORS.brown, ink: CREAM },
] as const;

/** Bloque "Explora": 4 tarjetas grandes de color hacia las demás páginas. */
export function Explore({ cards }: { cards: ExploreCard[] }) {
  return (
    <section aria-labelledby="explora-titulo" className={`bg-bg ${SECTION_Y}`}>
      <div className={CONTAINER}>
        <h2 id="explora-titulo" className="font-display text-[clamp(2rem,4.5vw,4rem)] leading-none tracking-[-0.02em] text-brown dark:text-fg">
          Explora
        </h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-6">
          {cards.map((c) => (
            <li key={c.href}>
              <TransitionLink
                href={c.href}
                color={c.color}
                label={c.title}
                className="group grain relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[32px] p-6 transition-shadow duration-300 hover:shadow-[0_30px_50px_-28px_rgba(61,32,8,.6)] sm:min-h-[340px] sm:p-8"
              >
                <span style={{ background: c.color, color: c.ink }} className="absolute inset-0" aria-hidden />
                <span className="relative z-[2] block" style={{ color: c.ink }}>
                  <span className="block font-display text-[clamp(2rem,4.6vw,4rem)] leading-[0.95] tracking-[-0.02em]">{c.title}</span>
                  <span className="mt-3 block max-w-[22ch] text-base leading-snug sm:text-lg">{c.text}</span>
                </span>
                <span
                  className="relative z-[2] grid size-12 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  style={{ background: c.ink, color: c.color }}
                  aria-hidden
                >
                  <ArrowUpRight className="size-6" strokeWidth={1.75} />
                </span>
                {c.image && (
                  <span aria-hidden className="pointer-events-none absolute -bottom-6 -right-4 z-[2] block aspect-square w-[58%] max-w-[360px] rotate-[8deg] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-rotate-[4deg] group-hover:scale-110 group-focus-visible:-rotate-[4deg] group-focus-visible:scale-110 motion-reduce:transition-none">
                    <Image src={c.image} alt="" fill sizes="(min-width:640px) 340px, 60vw" className="object-contain drop-shadow-[0_22px_22px_rgba(0,0,0,.28)]" />
                  </span>
                )}
              </TransitionLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
