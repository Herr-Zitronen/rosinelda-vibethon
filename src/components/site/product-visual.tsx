import Image from "next/image";
import { IceCreamCone, Coffee, CupSoda, Cherry } from "lucide-react";
import { cn } from "@/lib/cn";

const TONES = ["bg-sky/40", "bg-yellow/50", "bg-beige/60", "bg-red/15"];
const ICONS = [IceCreamCone, CupSoda, Cherry, Coffee];

/** Foto del producto o, si no hay, un bloque de color de marca con icono. */
export function ProductVisual({
  src,
  alt,
  seed,
  sizes,
  className,
  priority,
}: {
  src: string | null;
  alt: string;
  seed: number;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover transition-transform duration-700 group-hover:scale-110", className)}
      />
    );
  }
  const Icon = ICONS[seed % ICONS.length];
  return (
    <div role="img" aria-label={alt} className={cn("absolute inset-0 grid place-items-center", TONES[seed % TONES.length])}>
      <Icon className="size-14 text-brown dark:text-fg" aria-hidden />
    </div>
  );
}
