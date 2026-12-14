export const STORE_TZ = "America/Guayaquil";

export type OpenRange = { open: number; close: number };

/** Extrae el primer rango "8:00 – 21:00" de un texto de horario (minutos desde medianoche). */
export function parseHorario(text: string | undefined | null): OpenRange | null {
  const m = (text ?? "").match(/(\d{1,2}):(\d{2})\s*(?:[–—-]|a|hasta)\s*(\d{1,2}):(\d{2})/i);
  if (!m) return null;
  const open = Number(m[1]) * 60 + Number(m[2]);
  const close = Number(m[3]) * 60 + Number(m[4]);
  if (open > 24 * 60 || close > 24 * 60 || open === close) return null;
  return { open, close };
}

/** Minutos desde medianoche en hora de Ecuador. */
export function minutesInStoreTz(now: Date | number): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: STORE_TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const mi = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + mi;
}

export function fmtClock(min: number): string {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export type OpenStatus = { open: boolean; label: string };

/** Abierto/Cerrado y a qué hora cierra o abre, según el horario y la hora de Ecuador. */
export function openStatus(range: OpenRange, now: Date | number): OpenStatus {
  const t = minutesInStoreTz(now);
  const { open, close } = range;
  const isOpen = open < close ? t >= open && t < close : t >= open || t < close;
  return isOpen
    ? { open: true, label: `Cierra a las ${fmtClock(close)}` }
    : { open: false, label: `Abre a las ${fmtClock(open)}` };
}
