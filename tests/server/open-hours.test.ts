import { describe, expect, it } from "vitest";
import { openStatus, parseHorario } from "@/lib/open-hours";

// 2026-12-13 15:00 UTC = 10:00 en Ecuador (UTC-5)
const at = (utcH: number, utcM = 0) => Date.UTC(2026, 11, 13, utcH, utcM);

describe("horario", () => {
  it("parsea el rango", () => {
    expect(parseHorario("Lunes a domingo · 8:00 – 21:00")).toEqual({ open: 480, close: 1260 });
    expect(parseHorario("sin horas")).toBeNull();
  });
  it("abierto y cerrado en hora de Ecuador", () => {
    const r = { open: 480, close: 1260 };
    expect(openStatus(r, at(15))).toEqual({ open: true, label: "Cierra a las 21:00" });
    expect(openStatus(r, at(3))).toEqual({ open: false, label: "Abre a las 08:00" }); // 22:00 local
    expect(openStatus(r, at(2, 0)).open).toBe(false); // 21:00 local: ya cerró
  });
});
