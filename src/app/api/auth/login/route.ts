import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { signSession, SESSION_COOKIE } from "@/server/session";

export const dynamic = "force-dynamic";
const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ingresa correo y contraseña" }, { status: 400 });
  const [u] = await getDb().select().from(users).where(eq(users.email, parsed.data.email));
  if (!u || !u.activo || !(await bcrypt.compare(parsed.data.password, u.passwordHash))) {
    return NextResponse.json({ error: "Correo o contraseña incorrectos" }, { status: 401 });
  }
  const token = await signSession({ uid: u.id, rol: u.rol, nombre: u.nombre, email: u.email });
  const res = NextResponse.json({ ok: true, rol: u.rol, nombre: u.nombre });
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 12 });
  return res;
}
