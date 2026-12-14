/** Colores por sabor. Solo colores de la paleta oficial; el rojo se reserva al precio. */
export type FlavorTheme = { bg: string; scoop: string; ink: string };

const RULES: { match: RegExp; theme: FlavorTheme }[] = [
  { match: /mora|zarzamora/, theme: { bg: "#61340E", scoop: "#6D4627", ink: "#FFFFFF" } },
  { match: /fresa|frutilla/, theme: { bg: "#D9C090", scoop: "#FFFFFF", ink: "#61340E" } },
  { match: /maracuy|naranjilla|mango|naranja/, theme: { bg: "#FBD356", scoop: "#6D4627", ink: "#61340E" } },
  { match: /coco|vainilla|leche|crema/, theme: { bg: "#7DCBE3", scoop: "#FFFFFF", ink: "#61340E" } },
  { match: /chocolate|cacao|moca|caf[eé]/, theme: { bg: "#6D4627", scoop: "#61340E", ink: "#FFFFFF" } },
  { match: /ron|pasas|nuez|caramelo|dulce/, theme: { bg: "#D9C090", scoop: "#6D4627", ink: "#61340E" } },
];
const FALLBACK: FlavorTheme[] = [
  { bg: "#D9C090", scoop: "#FFFFFF", ink: "#61340E" },
  { bg: "#7DCBE3", scoop: "#FFFFFF", ink: "#61340E" },
  { bg: "#FBD356", scoop: "#6D4627", ink: "#61340E" },
];

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function flavorTheme(name: string, index = 0): FlavorTheme {
  const n = norm(name);
  return RULES.find((r) => r.match.test(n))?.theme ?? FALLBACK[index % FALLBACK.length];
}
