import { eq } from "drizzle-orm";
import type { DB } from "@/db/client";
import { settings } from "@/db/schema";

export const DEFAULT_IVA_BP = 1500;

export async function getIvaRateBp(db: DB): Promise<number> {
  const [row] = await db.select().from(settings).where(eq(settings.key, "iva_rate_bp"));
  const n = row ? Number(row.value) : DEFAULT_IVA_BP;
  return Number.isInteger(n) ? n : DEFAULT_IVA_BP;
}

export async function getAllSettings(db: DB): Promise<Record<string, string>> {
  const rows = await db.select().from(settings);
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}
