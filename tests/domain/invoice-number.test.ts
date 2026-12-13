import { describe, it, expect } from "vitest";
import { formatInvoiceNumber } from "@/domain/invoice-number";

describe("formatInvoiceNumber", () => {
  it("formats as establecimiento-punto-secuencial", () => {
    expect(formatInvoiceNumber(123)).toBe("001-001-000000123");
    expect(formatInvoiceNumber(1)).toBe("001-001-000000001");
  });
});
