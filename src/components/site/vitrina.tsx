"use client";
import Image from "next/image";
import type { PublicProduct } from "@/server/public";
import { cn } from "@/lib/cn";
import { openStatus, type OpenRange } from "@/lib/open-hours";
import { cutoutOf } from "./cutout";
import { CONTAINER } from "./layout";
import { useOpenStatus } from "./live-strip";

const NO_RANGE: OpenRange = { open: 0, close: 1 };
const show = (name: string) => name.replace(/^bolas?\s+de\s+/i, "");

/** Franja de vitrina: helado del día a la izquierda; estado abierto/cerrado y sabores de hoy a la derecha. */
export function Vitrina({
  heladoDelDia,
  flavors,
  horario,
  fallbackCut,
}: {
  heladoDelDia: PublicProduct | null;
  flavors: (PublicProduct & { agotado?: boolean })[];
  horario: OpenRange | null;
  fallbackCut?: string | null;
}) {
  const range = horario ?? NO_RANGE;
  const st = useOpenStatus(range, openStatus(range, Date.now()));
  const cut = (heladoDelDia ? cutoutOf(heladoDelDia) : null) ?? fallbackCut ?? null;
  if (!heladoDelDia && flavors.length === 0 && !horario) return null;
  return (
    <section aria-label="Vitrina de hoy" className="relative grain grain-dark bg-ink py-10 text-white">
      <div className={cn(CONTAINER, "relative z-[2] grid items-center gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]")}>
        {heladoDelDia && (
          <div className="flex items-center gap-5">
            <div className="relative size-24 shrink-0 sm:size-32">
              {cut && <Image src={cut} alt="" fill sizes="128px" className="object-contain drop-shadow-[0_14px_14px_rgba(0,0,0,.45)]" />}
            </div>
            <div className="min-w-0">
              <p className="text-label font-semibold uppercase tracking-wide text-white/80">Helado del día</p>
              <p className="font-display text-h3">{show(heladoDelDia.nombre)}</p>
            </div>
          </div>
        )}
        <div className="min-w-0">
          {horario && (
            <p aria-live="polite" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label font-semibold">
              <span className={cn("px-3 py-1 text-brown", st.open ? "bg-sky" : "bg-beige")}>{st.open ? "Abierto ahora" : "Cerrado ahora"}</span>
              <span className="text-white/80">{st.label}</span>
            </p>
          )}
          {flavors.length > 0 && (
            <>
              <p className="mt-4 text-label font-semibold uppercase tracking-wide text-white/80">Hoy en vitrina</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {flavors.map((f) => (
                  <li
                    key={f.id}
                    className={cn(
                      "border-2 border-white/60 px-3 py-1.5 font-display text-cta",
                      f.agotado ? "text-white/70 line-through decoration-2" : "bg-white text-brown",
                    )}
                  >
                    {show(f.nombre)}
                    {f.agotado && <span className="sr-only"> (agotado)</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
