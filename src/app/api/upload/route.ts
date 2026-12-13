import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { requireApi } from "@/server/session";
import { can } from "@/server/permissions";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX = 4 * 1024 * 1024;

export async function POST(req: Request) {
  const auth = await requireApi();
  if (auth.error) return auth.error;
  if (!can(auth.session.rol, "catalog:write") && !can(auth.session.rol, "promotions:write")) {
    return NextResponse.json({ error: "Tu rol no tiene permiso para esta acción" }, { status: 403 });
  }
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Falta el archivo (campo file)" }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: "Formato no permitido. Usa JPG, PNG o WEBP" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "La imagen supera 4 MB" }, { status: 400 });
  try {
    const blob = await put(`rosinelda/uploads/${crypto.randomUUID()}.${ext}`, file, { access: "public" });
    return NextResponse.json({ url: blob.url });
  } catch {
    return NextResponse.json({ error: "No se pudo subir la imagen" }, { status: 502 });
  }
}
