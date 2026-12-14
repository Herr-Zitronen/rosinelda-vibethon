"use client";
import { useEffect, useRef, useState } from "react";
import { IconCheck, IconPlus } from "../icons";
import { flyToOrder } from "./fly";
import { addToOrder } from "./use-order";

/** Botón cuadrado "+" que agrega un producto al pedido (localStorage). */
export function AddToOrder({ id, nombre, priceCents, disabled }: { id: number; nombre: string; priceCents: number; disabled?: boolean }) {
  const [done, setDone] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (t.current) clearTimeout(t.current); }, []);

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={`Agregar ${nombre} al pedido`}
      onClick={(e) => {
        flyToOrder(e.currentTarget);
        addToOrder({ key: `p${id}`, id, nombre, priceCents });
        setDone(true);
        if (t.current) clearTimeout(t.current);
        t.current = setTimeout(() => setDone(false), 1400);
      }}
      className="plate relative z-[4] inline-flex size-12 shrink-0 items-center justify-center disabled:cursor-not-allowed disabled:opacity-45"
    >
      {done ? <IconCheck className="size-6" /> : <IconPlus className="size-6" />}
      <span className="sr-only" role="status" aria-live="polite">{done ? "Agregado" : ""}</span>
    </button>
  );
}
