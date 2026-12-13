import { NextResponse, type NextRequest } from "next/server";
import { verifySession, SESSION_COOKIE } from "@/server/session";

const ADMIN_ONLY = ["/panel/catalogo", "/panel/inventario", "/panel/promociones", "/panel/ajustes", "/panel/usuarios"];

export async function middleware(req: NextRequest) {
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  const { pathname } = req.nextUrl;
  if (!session) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  // El cajero puede CONSULTAR inventario y catálogo (solo lectura); la edición se bloquea en la API.
  if (session.rol !== "admin" && ADMIN_ONLY.some((p) => pathname.startsWith(p)) && !pathname.startsWith("/panel/inventario") && !pathname.startsWith("/panel/catalogo")) {
    return NextResponse.redirect(new URL("/panel/pos", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/panel/:path*"] };
