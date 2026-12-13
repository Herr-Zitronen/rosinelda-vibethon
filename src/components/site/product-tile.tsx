import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import type { PublicProduct } from "@/server/public";
import { cn } from "@/lib/cn";
import { cutoutOf } from "./kit";
import { priceLabel } from "./price";
import { ProductVisual } from "./product-visual";
import { Sticker } from "./sticker";
import { TransitionLink } from "./transition";

/** Una sola esquina redondeada por baldosa; rota según la posición. */
const CORNERS = ["rounded-tl-[40px]", "rounded-tr-[40px]", "rounded-br-[40px]", "rounded-bl-[40px]"];

/**
 * Baldosa de producto sin marco: recorte, nombre y precio, y un círculo como pista de acción.
 * Hover: un disco de color detrás y la imagen sube (se mueve el interior, no la baldosa).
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
}: {
  p: PublicProduct;
  ivaRateBp: number;
  href: string;
  color?: string;
  index: number;
  sizes: string;
  affordance?: "arrow" | "plus";
  /** Solo si los datos lo piden (p. ej. producto destacado). */
  sticker?: string;
  className?: string;
}) {
  const cut = cutoutOf(p);
  const Icon = affordance === "plus" ? Plus : ArrowUpRight;
  return (
    <div className={cn("group relative isolate flex h-full flex-col overflow-hidden", CORNERS[index % CORNERS.length], className)}>
      <div className="relative aspect-[5/4] sm:aspect-square">
        <span
          aria-hidden
          className="absolute inset-[8%] -z-0 scale-0 rounded-full bg-yellow/70 transition-transform duration-[600ms] ease-pop group-hover:scale-100 group-focus-within:scale-100 motion-reduce:transition-none dark:bg-yellow/15"
        />
        <div className="absolute inset-0 transition-transform duration-500 ease-out-expo group-hover:-translate-y-2 group-focus-within:-translate-y-2 motion-reduce:transition-none">
          {cut ? (
            <Image src={cut} alt="" fill sizes={sizes} className="object-contain p-5 drop-shadow-[0_14px_14px_rgba(61,32,8,.25)]" />
          ) : (
            <ProductVisual src={p.imagenUrl} alt="" seed={p.id} sizes={sizes} />
          )}
        </div>
        {sticker && <Sticker className="absolute left-4 top-4 z-[2]">{sticker}</Sticker>}
      </div>
      <div className="flex items-end justify-between gap-3 px-5 pb-5 pt-1">
        <div className="min-w-0">
          <h3 className="text-h3 text-brown dark:text-fg">
            <TransitionLink
              href={href}
              color={color}
              label={p.nombre}
              className="after:absolute after:inset-0 after:z-[3] after:content-[''] focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-4 focus-visible:after:outline-red"
            >
              {p.nombre}
            </TransitionLink>
          </h3>
          <p className="mt-1 font-display text-cta tabular-nums text-red dark:text-yellow">{priceLabel(p.precioCents, ivaRateBp)}</p>
        </div>
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-red text-white transition-colors duration-200 group-hover:bg-brown dark:group-hover:bg-yellow dark:group-hover:text-brown">
          <Icon className="size-6" strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}
