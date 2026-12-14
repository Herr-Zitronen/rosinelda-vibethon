import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db/client";
import { settings } from "@/db/schema";
import { requireApi } from "@/server/session";
import { parseBody } from "@/lib/api";
import { getAllSettings } from "@/server/settings";
import { revalidateStore } from "../products/helpers";

export const dynamic = "force-dynamic";

const STORE_KEYS = ["nombre_local", "slogan", "direccion", "telefono", "whatsapp", "email", "horario", "instagram", "facebook", "tiktok", "ruc", "razon_social", "maps_query", "fundacion"] as const;

export async function GET() {
  const auth = await requireApi();
  if (auth.error) return auth.error;
  return NextResponse.json(await getAllSettings(getDb()));
}

const text = z.string().trim().max(300).optional();
const shape: Record<string, z.ZodType> = {
  ivaPercent: z
    .number()
    .min(0)
    .max(100)
    .refine((n) => Math.abs(Math.round(n * 100) - n * 100) < 1e-6, "Máximo 2 decimales")
    .optional(),
};
for (const k of STORE_KEYS) shape[k] = text;
shape.fundacion = z.union([z.literal(""), z.string().trim().regex(/^\d{4}$/, "El año debe tener 4 dígitos")]).optional();
const patchSchema = z.object(shape);

export async function PATCH(req: Request) {
  const auth = await requireApi("settings:write");
  if (auth.error) return auth.error;
  const p = await parseBody(req, patchSchema);
  if (p.error) return p.error;
  const d = p.data as Record<string, string | number | undefined>;
  const entries: { key: string; value: string }[] = [];
  if (typeof d.ivaPercent === "number") entries.push({ key: "iva_rate_bp", value: String(Math.round(d.ivaPercent * 100)) });
  for (const k of STORE_KEYS) if (typeof d[k] === "string") entries.push({ key: k, value: d[k] as string });
  if (!entries.length) return NextResponse.json({ error: "Nada que actualizar" }, { status: 400 });
  const db = getDb();
  await db.batch(
    entries.map((e) => db.insert(settings).values(e).onConflictDoUpdate({ target: settings.key, set: { value: e.value } })) as unknown as Parameters<typeof db.batch>[0],
  );
  revalidateStore("/panel/ajustes");
  return NextResponse.json(await getAllSettings(db));
}
