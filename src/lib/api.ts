import { NextResponse } from "next/server";
import type { ZodType } from "zod";

/** Parsea y valida el body JSON; devuelve data o una respuesta 400. */
export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<{ data: T; error?: undefined } | { data?: undefined; error: NextResponse }> {
  const json = await req.json().catch(() => null);
  const r = schema.safeParse(json);
  if (!r.success) {
    const issue = r.error.issues[0];
    return { error: NextResponse.json({ error: issue ? `${issue.path.join(".") || "datos"}: ${issue.message}` : "Datos inválidos" }, { status: 400 }) };
  }
  return { data: r.data };
}

