/** Ecuador continental: UTC-5 todo el año (sin horario de verano). */
export const TZ = "America/Guayaquil";
const OFFSET_MS = -5 * 60 * 60 * 1000;

/** Rango [start, end) del día local de Ecuador que contiene `now`. */
export function localDayRange(now: Date = new Date()): { start: Date; end: Date } {
  const local = new Date(now.getTime() + OFFSET_MS);
  const startLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  const start = new Date(startLocal - OFFSET_MS);
  return { start, end: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
}

export function localHour(d: Date): number {
  return new Date(d.getTime() + OFFSET_MS).getUTCHours();
}

const fmt = new Intl.DateTimeFormat("es-EC", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" });
export function formatDateTime(d: Date | number): string {
  return fmt.format(d);
}
