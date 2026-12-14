import type { ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { IconArrowUpRight, IconPlus } from "./icons";
import { TransitionLink } from "./transition";

const OVERLAY =
  "after:absolute after:inset-0 after:z-[3] after:content-[''] focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-4 focus-visible:after:outline-red";

/**
 * Ficha: tarjeta única del sitio. Esquinas rectas, borde 2px tinta, sombra dura 4px (6px + traslado al hover).
 * Recorte sobre blanco en área 5:4, panel beige que sube desde abajo y recorte que se levanta.
 * Todo el bloque es un solo enlace (o botón si se pasa onOpen).
 */
export function Ficha({
  title,
  cutout,
  fallback,
  price,
  description,
  tag,
  soldOut = false,
  href,
  color,
  onOpen,
  affordance = "arrow",
  aspect = "aspect-[5/4]",
  sizes,
  className,
}: {
  title: string;
  /** URL de recorte sin fondo. */
  cutout?: string | null;
  /** Se muestra si no hay recorte (imagen completa). */
  fallback?: ReactNode;
  /** Etiqueta de precio ya formateada. */
  price?: string;
  description?: string | null;
  tag?: string | null;
  soldOut?: boolean;
  href?: string;
  color?: string;
  onOpen?: (tile: HTMLElement, trigger: HTMLElement) => void;
  affordance?: "arrow" | "plus";
  aspect?: string;
  sizes: string;
  className?: string;
}) {
  const Icon = affordance === "plus" ? IconPlus : IconArrowUpRight;
  return (
    <article
      data-tile
      className={cn(
        "group relative isolate flex h-full flex-col border-2 border-ink bg-white shadow-[4px_4px_0_#2A1608] transition-[transform,box-shadow] duration-200 ease-out-soft hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#2A1608] focus-within:-translate-x-0.5 focus-within:-translate-y-0.5 focus-within:shadow-[6px_6px_0_#2A1608] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <div className={cn("relative overflow-hidden border-b-2 border-ink bg-white", aspect)}>
        <span
          aria-hidden
          className="absolute inset-0 translate-y-full bg-beige transition-transform duration-500 ease-out-expo group-hover:translate-y-0 group-focus-within:translate-y-0 motion-reduce:transition-none"
        />
        <div
          className={cn(
            "absolute inset-0 transition-transform duration-500 ease-out-expo group-hover:-translate-y-[8%] group-hover:scale-[1.06] group-focus-within:-translate-y-[8%] group-focus-within:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:transform-none",
            soldOut && "grayscale",
          )}
        >
          {cutout ? (
            <Image src={cutout} alt="" fill sizes={sizes} className="object-contain p-5 drop-shadow-[0_14px_14px_rgba(97,52,14,.25)]" />
          ) : (
            fallback
          )}
        </div>
        {soldOut ? (
          <span className="absolute left-3 top-3 z-[2] bg-yellow px-3 py-1 font-display text-label uppercase text-brown">Agotado hoy</span>
        ) : (
          tag && <span className="absolute left-3 top-3 z-[2] bg-yellow px-3 py-1 font-display text-label uppercase text-brown">{tag}</span>
        )}
      </div>
      <div className="flex flex-1 items-end justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="text-h3 text-brown">
            {onOpen ? (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(e) => onOpen(e.currentTarget.closest("[data-tile]") as HTMLElement, e.currentTarget)}
                className={cn(OVERLAY, "text-left")}
              >
                {title}
              </button>
            ) : (
              <TransitionLink href={href ?? "#"} color={color} label={title} className={OVERLAY}>
                {title}
              </TransitionLink>
            )}
          </h3>
          {description && <p className="mt-2 text-body text-fg-muted">{description}</p>}
          {(price || soldOut) && (
            <p className="mt-3 font-display text-cta">
              {soldOut ? <span className="text-brown">Vuelve pronto</span> : <span className="price-plate">{price}</span>}
            </p>
          )}
        </div>
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center border-2 border-ink bg-white text-brown shadow-[3px_3px_0_#2A1608] transition-colors duration-200 group-hover:bg-brown group-hover:text-white"
        >
          <Icon className="size-6" />
        </span>
      </div>
    </article>
  );
}
