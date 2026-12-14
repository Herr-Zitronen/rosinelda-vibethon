"use client";
import { useEffect, useState } from "react";
import { openStatus, type OpenRange, type OpenStatus } from "@/lib/open-hours";

/** Franja en vivo: abierto/cerrado según el horario (hora de Ecuador) y helado del día. */
export function LiveStrip({ range, initial, helado }: { range: OpenRange; initial: OpenStatus; helado?: string | null }) {
  const [st, setSt] = useState<OpenStatus>(initial);
  useEffect(() => {
    const tick = () => setSt(openStatus(range, Date.now()));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [range]);

  return (
    <p
      aria-live="polite"
      className="flex max-w-[calc(100vw-32px)] items-center gap-x-3 overflow-hidden whitespace-nowrap rounded-full border border-brown bg-white px-4 py-2 text-label font-semibold text-brown"
    >
      <span className="flex shrink-0 items-center gap-2">
        <span aria-hidden className={`size-2.5 rounded-full ${st.open ? "bg-sky" : "bg-red"}`} style={{ boxShadow: "0 0 0 1px #61340E" }} />
        {st.open ? "Abierto ahora" : "Cerrado ahora"}
        <span className="font-normal text-brown-light max-sm:hidden">· {st.label}</span>
      </span>
      {helado && (
        <span className="min-w-0 truncate border-l border-brown/30 pl-3">
          Helado del día: <span className="font-display">{helado}</span>
        </span>
      )}
    </p>
  );
}
