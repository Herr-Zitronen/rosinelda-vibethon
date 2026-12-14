import Image from "next/image";
import type { PublicProduct } from "@/server/public";
import { cn } from "@/lib/cn";
import { cutoutOf } from "./kit";
import { IconArrowUpRight, IconPlus } from "./icons";
import { priceLabel } from "./price";
import { ProductVisual } from "./product-visual";
import { Sticker } from "./sticker";
import { TransitionLink } from "./transition";

/** Una sola esquina redondeada por baldosa; rota según la posición. */
const CORNERS = ["rounded-tl-[40px]", "rounded-tr-[40px]", "rounded-br-[40px]", "rounded-bl-[40px]"];

const OVERLAY =
  "after:absolute after:inset-0 after:z-[3] after:content-[''] focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-4 focus-visible:after:outline-red";

/**
 * Baldosa de producto sin marco: recorte, nombre y precio, y un círculo como pista de acción.
 * Hover o foco: el recorte sale de su marco (sube 12 % y crece) sobre un fondo beige que crece desde abajo.
 * Todo el bloque es un solo enlace (el nombre se estira sobre la baldosa).
 */
export function ProductTile({
  p,
  ivaRateBp,
  href,
  color,
  index,
  sizes,
  affordance = "arrow",
  sticker,
  className,
  onOpen,
}: {
  p: PublicProduct & { agotado?: boolean };
  ivaRateBp: number;
  href: string;
  color?: string;
  index: number;
  sizes: string;
  affordance?: "arrow" | "plus";
  /** Solo si los datos lo piden (p. ej. producto destacado). */
  sticker?: string;
  className?: string;
  /** Si se pasa, el tile abre una tarjeta en la página (botón) en vez de navegar. */
  onOpen?: (tile: HTMLElement, trigger: HTMLElement) => void;
}) {
  const cut = cutoutOf(p);
  const out = !!p.agotado;
  const Icon = affordance === "plus" ? IconPlus : IconArrowUpRight;
  return (
    <div data-tile className={cn("group tile-frame relative isolate flex h-full flex-col", out && "bg-sky", className)}>
      <div className="relative aspect-[5/4] sm:aspect-square">
        <span aria-hidden className={cn("tile-bg absolute inset-0 -z-0 bg-beige", CORNERS[index % CORNERS.length])} />
        <div className={cn("tile-cut absolute inset-0", out && "grayscale")}>
          {cut ? (
            <Image src={cut} alt="" fill sizes={sizes} className="object-contain p-5 drop-shadow-[0_14px_14px_rgba(97,52,14,.25)]" />
          ) : (
            <ProductVisual src={p.imagenUrl} alt="" seed={p.id} sizes={sizes} />
          )}
        </div>
        {out && (
          <span className="absolute left-4 top-4 z-[2] bg-yellow px-3 py-1 font-display text-label uppercase text-brown">Agotado hoy</span>
        )}
        {sticker && !out && <Sticker className="absolute left-4 top-4 z-[2]">{sticker}</Sticker>}
      </div>
      <div className="flex items-end justify-between gap-3 px-5 pb-5 pt-1">
        <div className="min-w-0">
          <h3 className="text-h3 text-brown">
            {onOpen ? (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(e) => onOpen(e.currentTarget.closest("[data-tile]") as HTMLElement, e.currentTarget)}
                className={cn(OVERLAY, "text-left")}
              >
                {p.nombre}
              </button>
            ) : (
              <TransitionLink href={href} color={color} label={p.nombre} className={OVERLAY}>
                {p.nombre}
              </TransitionLink>
            )}
          </h3>
          <p className="mt-2 font-display text-cta">
            {out ? <span className="text-brown">Vuelve pronto</span> : <span className="price-plate">{priceLabel(p.precioCents, ivaRateBp)}</span>}
          </p>
        </div>
        <span aria-hidden className="grid size-12 shrink-0 place-items-center border-2 border-brown bg-white text-brown transition-colors duration-200 group-hover:bg-brown group-hover:text-white">
          <Icon className="size-6" />
        </span>
      </div>
    </div>
  );
}
