import { cn } from "@/lib/cn";

/** Etiqueta pegada y girada. Solo para estados reales (favorito de la casa, promoción vigente); una por tarjeta. */
export function Sticker({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn("inline-block -rotate-6 rounded-lg border-2 border-brown bg-yellow px-3 py-1 font-display text-cta leading-none text-brown", className)}>
      {children}
    </span>
  );
}
