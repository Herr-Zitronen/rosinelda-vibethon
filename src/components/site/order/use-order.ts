"use client";
import { useCallback, useEffect, useState } from "react";

export type OrderLine = {
  key: string;
  id?: number;
  nombre: string;
  detalle?: string;
  /** Precio unitario sin IVA, en centavos. */
  priceCents: number;
  q: number;
};

const KEY = "rosinelda-pedido";
const EVENT = "pedido:change";

function read(): OrderLine[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v)
      ? v.filter((l): l is OrderLine => !!l && typeof l.key === "string" && typeof l.nombre === "string" && Number.isInteger(l.priceCents) && Number.isInteger(l.q) && l.q > 0)
      : [];
  } catch {
    return [];
  }
}
function write(lines: OrderLine[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* almacenamiento no disponible */
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function orderCount(lines: OrderLine[]): number {
  return lines.reduce((s, l) => s + l.q, 0);
}

/** Agrega (o suma cantidad a) una línea. Usable fuera de React. */
export function addToOrder(line: Omit<OrderLine, "q"> & { q?: number }) {
  if (typeof window === "undefined") return;
  const lines = read();
  const q = line.q ?? 1;
  const i = lines.findIndex((l) => l.key === line.key);
  if (i >= 0) lines[i] = { ...lines[i], q: lines[i].q + q };
  else lines.push({ ...line, q });
  write(lines);
}

export function useOrder() {
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setLines(read());
    sync();
    setReady(true);
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const add = useCallback((line: Omit<OrderLine, "q"> & { q?: number }) => addToOrder(line), []);
  const remove = useCallback((key: string) => write(read().filter((l) => l.key !== key)), []);
  const inc = useCallback((key: string, delta: number) => {
    write(read().map((l) => (l.key === key ? { ...l, q: l.q + delta } : l)).filter((l) => l.q > 0));
  }, []);
  const clear = useCallback(() => write([]), []);

  return { lines, ready, add, remove, inc, clear };
}
