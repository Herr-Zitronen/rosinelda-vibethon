import { describe, it, expect } from "vitest";
import { localDayRange, localHour } from "@/domain/dates";

describe("localDayRange (America/Guayaquil, UTC-5)", () => {
  it("at 23:30 local (04:30 UTC next day) the range is still the local day", () => {
    const now = new Date("2026-12-14T04:30:00Z"); // 13-dic 23:30 en Ecuador
    const { start, end } = localDayRange(now);
    expect(start.toISOString()).toBe("2026-12-13T05:00:00.000Z");
    expect(end.toISOString()).toBe("2026-12-14T05:00:00.000Z");
  });

  it("at 00:30 local the range starts that same local day", () => {
    const now = new Date("2026-12-13T05:30:00Z");
    expect(localDayRange(now).start.toISOString()).toBe("2026-12-13T05:00:00.000Z");
  });

  it("localHour converts to Ecuador hour", () => {
    expect(localHour(new Date("2026-12-14T04:30:00Z"))).toBe(23);
  });
});
