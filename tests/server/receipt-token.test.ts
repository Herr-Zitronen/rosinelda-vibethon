import { describe, expect, it } from "vitest";
import { signReceiptToken, verifyReceiptToken } from "@/server/receipt-token";

describe("token del comprobante", () => {
  const id = "3f2b1c9e-aaaa-bbbb-cccc-0123456789ab";
  it("firma y verifica", () => {
    const t = signReceiptToken(id, "k1");
    expect(t.startsWith(`${id}.`)).toBe(true);
    expect(verifyReceiptToken(t, "k1")).toBe(id);
  });
  it("rechaza firma alterada, id alterado y otra clave", () => {
    const t = signReceiptToken(id, "k1");
    expect(verifyReceiptToken(t.slice(0, -1) + (t.endsWith("A") ? "B" : "A"), "k1")).toBeNull();
    expect(verifyReceiptToken(t.replace(id, "otro-id"), "k1")).toBeNull();
    expect(verifyReceiptToken(t, "k2")).toBeNull();
  });
  it("rechaza formatos inválidos", () => {
    for (const bad of ["", "abc", ".", `${id}.`, `.${"x".repeat(43)}`, `${id}.corto`]) expect(verifyReceiptToken(bad, "k1")).toBeNull();
  });
});
