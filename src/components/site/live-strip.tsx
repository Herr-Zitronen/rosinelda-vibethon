"use client";
import { useEffect, useState } from "react";
import { openStatus, type OpenRange, type OpenStatus } from "@/lib/open-hours";

/** Barra en vivo: abierto/cerrado según el horario (hora de Ecuador) y helado del día. */
export function useOpenStatus(range: OpenRange, initial: OpenStatus): OpenStatus {
  const [st, setSt] = useState<OpenStatus>(initial);
  useEffect(() => {
    const tick = () => setSt(openStatus(range, Date.now()));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [range]);
  return st;
}

export function LiveStrip({ range, initial, helado }: { range: OpenRange; initial: OpenStatus; helado?: string | null }) {
  const st = useOpenStatus(range, initial);

  return (
    <p
      aria-live="polite"
      className="flex w-full items-stretch gap-x-4 overflow-hidden whitespace-nowrap border-y border-brown/25 bg-white pr-[max(4vw,16px)] text-label font-semibold text-brown"
    >
      <span className={`flex shrink-0 items-center gap-2 px-[max(4vw,16px)] py-2 text-brown ${st.open ? "bg-sky" : "bg-beige"}`}>
        {st.open ? "Abierto ahora" : "Cerrado ahora"}
        <span className="font-normal max-sm:hidden">· {st.label}</span>
      </span>
      {helado && (
        <span className="flex min-w-0 items-center truncate py-2">
          Helado del día:&nbsp;<span className="font-display">{helado}</span>
        </span>
      )}
    </p>
  );
}
