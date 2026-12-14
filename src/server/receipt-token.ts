import { createHmac, timingSafeEqual } from "node:crypto";

function secret(): string {
  return process.env.SESSION_SECRET ?? "dev-only-secret-change-me-rosinelda-2026";
}

function mac(id: string, key: string): string {
  return createHmac("sha256", key).update(`comprobante:${id}`).digest("base64url");
}

/** Token público del comprobante: `${id}.${hmac}` (HMAC-SHA256 en base64url). */
export function signReceiptToken(id: string, key: string = secret()): string {
  return `${id}.${mac(id, key)}`;
}

/** Devuelve el id firmado si el token es auténtico; null en cualquier otro caso. */
export function verifyReceiptToken(token: string, key: string = secret()): string | null {
  const dot = token.lastIndexOf(".");
  if (dot <= 0 || dot === token.length - 1) return null;
  const id = token.slice(0, dot);
  const given = Buffer.from(token.slice(dot + 1));
  const expected = Buffer.from(mac(id, key));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return id;
}
