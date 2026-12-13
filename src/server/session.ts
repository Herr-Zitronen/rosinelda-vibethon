import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { can, type Action, type Role } from "./permissions";

export const SESSION_COOKIE = "rs_session";
export type Session = { uid: number; rol: Role; nombre: string; email: string };

function secret() {
  const s = process.env.SESSION_SECRET ?? "dev-only-secret-change-me-rosinelda-2026";
  return new TextEncoder().encode(s);
}

export async function signSession(s: Session): Promise<string> {
  return new SignJWT({ ...s }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("12h").sign(secret());
}

export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { uid: Number(payload.uid), rol: payload.rol as Role, nombre: String(payload.nombre), email: String(payload.email) };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  return verifySession(jar.get(SESSION_COOKIE)?.value);
}

/** Para route handlers: devuelve la sesión o una respuesta 401/403 lista para retornar. */
export async function requireApi(action?: Action): Promise<{ session: Session; error?: undefined } | { session?: undefined; error: NextResponse }> {
  const session = await getSession();
  if (!session) return { error: NextResponse.json({ error: "Inicia sesión para continuar" }, { status: 401 }) };
  if (action && !can(session.rol, action)) {
    return { error: NextResponse.json({ error: "Tu rol no tiene permiso para esta acción" }, { status: 403 }) };
  }
  return { session };
}
