/** Colores por sabor. Los fondos son siempre de la paleta oficial; la bola puede ser del color real del sabor. */
export type FlavorTheme = { bg: string; scoop: string; ink: string };

const RULES: { match: RegExp; theme: FlavorTheme }[] = [
  { match: /mora|zarzamora/, theme: { bg: "#BB1F34", scoop: "#6b1d4a", ink: "#FFFFFF" } },
  { match: /fresa|frutilla/, theme: { bg: "#BB1F34", scoop: "#f28aa0", ink: "#FFFFFF" } },
  { match: /maracuy|naranjilla|mango|naranja/, theme: { bg: "#FBD356", scoop: "#f4a51c", ink: "#61340E" } },
  { match: /coco|vainilla|leche|crema/, theme: { bg: "#7DCBE3", scoop: "#fffaf0", ink: "#61340E" } },
  { match: /chocolate|cacao|moca|caf[eé]/, theme: { bg: "#61340E", scoop: "#3a1d06", ink: "#FFF8EC" } },
  { match: /ron|pasas|nuez|caramelo|dulce/, theme: { bg: "#D9C090", scoop: "#875C38", ink: "#61340E" } },
];
const FALLBACK: FlavorTheme[] = [
  { bg: "#D9C090", scoop: "#f6e7c4", ink: "#61340E" },
  { bg: "#7DCBE3", scoop: "#ffffff", ink: "#61340E" },
  { bg: "#FBD356", scoop: "#f4a51c", ink: "#61340E" },
];

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function flavorTheme(name: string, index = 0): FlavorTheme {
  const n = norm(name);
  return RULES.find((r) => r.match.test(n))?.theme ?? FALLBACK[index % FALLBACK.length];
}
