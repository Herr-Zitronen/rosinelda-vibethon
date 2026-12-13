import type { FlavorTheme } from "./flavor-theme";
import { flavorTheme } from "./flavor-theme";
import type { PublicCategory, PublicProduct } from "@/server/public";

export type NavLink = { href: string; label: string };

export const COLORS = {
  sky: "#7DCBE3",
  red: "#BB1F34",
  yellow: "#FBD356",
  brown: "#61340E",
  beige: "#D9C090",
} as const;
export const CREAM = "#FFF4E0";
/** Año de apertura de la heladería. */
export const FOUNDED = 1988;

export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Inicio" },
  { href: "/sabores", label: "Sabores" },
  { href: "/menu", label: "Menú" },
  { href: "/arma-tu-helado", label: "Arma tu helado" },
  { href: "/historia", label: "Historia" },
  { href: "/visitanos", label: "Visítanos" },
];

const PAGES: Record<string, { name: string; color: string }> = {
  "/": { name: "Inicio", color: COLORS.sky },
  "/sabores": { name: "Sabores", color: COLORS.red },
  "/menu": { name: "Menú", color: COLORS.yellow },
  "/arma-tu-helado": { name: "Arma tu helado", color: COLORS.sky },
  "/historia": { name: "Historia", color: COLORS.brown },
  "/visitanos": { name: "Visítanos", color: COLORS.beige },
};

/** Texto legible sobre un color de página: crema sobre rojo/marrón, marrón sobre el resto. */
export function inkFor(bg: string): string {
  const b = bg.toLowerCase();
  return b === COLORS.red.toLowerCase() || b === COLORS.brown.toLowerCase() || b === "#875c38" ? CREAM : COLORS.brown;
}

export function pageMeta(href: string, override?: { color?: string; label?: string }) {
  const path = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const known = PAGES[path];
  if (known) return { name: override?.label ?? known.name, color: override?.color ?? known.color };
  if (path.startsWith("/menu/")) {
    const human = decodeURIComponent(path.slice(6)).replace(/-/g, " ");
    return { name: override?.label ?? human.charAt(0).toUpperCase() + human.slice(1), color: override?.color ?? COLORS.yellow };
  }
  return { name: override?.label ?? "La Rosinelda", color: override?.color ?? COLORS.sky };
}

const TIPO_COLOR: Record<string, string> = {
  copa: COLORS.red,
  bebida: COLORS.sky,
  cono: COLORS.beige,
  topping: COLORS.yellow,
};
const ROTATION = [COLORS.yellow, COLORS.sky, COLORS.red, COLORS.beige];

/** Color de fondo de la ficha de un producto (sabores usan su tema; el resto, el de su categoría). */
export function productColor(p: Pick<PublicProduct, "id" | "nombre">, cat: Pick<PublicCategory, "tipo">): string {
  if (cat.tipo === "sabor") return (flavorTheme(p.nombre, p.id) as FlavorTheme).bg;
  return TIPO_COLOR[cat.tipo] ?? ROTATION[p.id % ROTATION.length];
}
