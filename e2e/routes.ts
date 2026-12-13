import type { APIRequestContext } from "@playwright/test";

/** Rutas públicas. "/" es obligatoria; las demás se omiten si aún no existen (404), salvo E2E_STRICT=1. */
export const PUBLIC_ROUTES = ["/", "/sabores", "/menu", "/arma-tu-helado", "/historia", "/visitanos"];
export const STRICT = process.env.E2E_STRICT === "1";

export async function routeStatus(request: APIRequestContext, path: string): Promise<number> {
  const res = await request.get(path, { maxRedirects: 5 });
  return res.status();
}

/** Primer enlace /menu/[slug] que aparezca en /menu, o null. */
export async function firstMenuDetail(request: APIRequestContext): Promise<string | null> {
  const res = await request.get("/menu");
  if (res.status() !== 200) return null;
  const m = (await res.text()).match(/href="(\/menu\/[^"?#/]+)"/);
  return m ? m[1] : null;
}
