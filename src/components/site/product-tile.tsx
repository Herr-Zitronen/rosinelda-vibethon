import type { PublicProduct } from "@/server/public";
import { cutoutOf } from "./kit";
import { Ficha } from "./ficha";
import { priceLabel } from "./price";
import { ProductVisual } from "./product-visual";

/** Ficha de producto. Mantiene la API anterior; `index` y `sticker` se conservan por compatibilidad. */
export function ProductTile({
  p,
  ivaRateBp,
  href,
  color,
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
  sticker?: string;
  className?: string;
  onOpen?: (tile: HTMLElement, trigger: HTMLElement) => void;
}) {
  return (
    <Ficha
      title={p.nombre}
      cutout={cutoutOf(p)}
      fallback={<ProductVisual src={p.imagenUrl} alt="" seed={p.id} sizes={sizes} />}
      price={priceLabel(p.precioCents, ivaRateBp)}
      tag={sticker}
      soldOut={!!p.agotado}
      href={href}
      color={color}
      onOpen={onOpen}
      affordance={affordance}
      sizes={sizes}
      className={className}
    />
  );
}
