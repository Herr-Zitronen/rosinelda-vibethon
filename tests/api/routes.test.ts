/**
 * Tests de integración de las rutas HTTP reales (route handlers) con sesión JWT real
 * y BD libSQL real: verifican permisos por rol y el flujo venta → anulación.
 */
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { eq } from "drizzle-orm";
import * as s from "@/db/schema";
import { makeTestDb, seedFixture } from "../server/helpers";
import type { DB } from "@/db/client";
import { signSession } from "@/server/session";

const state: { db?: DB; token?: string } = {};
vi.mock("@/db/client", async (orig) => ({ ...(await orig<object>()), getDb: () => state.db }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (state.token ? { value: state.token } : undefined) }),
}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const checkoutRoute = await import("@/app/api/checkout/route");
const voidRoute = await import("@/app/api/invoices/[id]/void/route");
const productRoute = await import("@/app/api/products/[id]/route");
const movementsRoute = await import("@/app/api/insumos/[id]/movements/route");
const settingsRoute = await import("@/app/api/settings/route");

let cleanup: () => void;
let f: Awaited<ReturnType<typeof seedFixture>>;
const json = (body: unknown) => new Request("http://test", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const patch = (body: unknown) => new Request("http://test", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const params = (id: string | number) => ({ params: Promise.resolve({ id: String(id) }) });
const as = async (rol: "admin" | "cajero") => {
  const u = rol === "admin" ? f.admin : f.cajero;
  state.token = await signSession({ uid: u.id, rol, nombre: u.nombre, email: u.email });
};

beforeAll(async () => {
  const t = await makeTestDb();
  state.db = t.db; cleanup = t.cleanup;
  f = await seedFixture(t.db);
});
afterAll(() => cleanup());

describe("API · acceso por rol y flujo completo", () => {
  it("sin sesión: 401 al vender", async () => {
    state.token = undefined;
    const res = await checkoutRoute.POST(json({ items: [{ productId: f.mora.id, quantity: 1 }], payment: { method: "efectivo", receivedCents: 500 } }));
    expect(res.status).toBe(401);
  });

  it("cajero no puede editar catálogo, precios, inventario ni ajustes (403)", async () => {
    await as("cajero");
    expect((await productRoute.PATCH(patch({ precioCents: 1 }), params(f.mora.id))).status).toBe(403);
    expect((await movementsRoute.POST(json({ tipo: "ingreso", cantidad: 100, nota: "x" }), params(f.helado.id))).status).toBe(403);
    expect((await settingsRoute.PATCH(patch({ ivaPercent: 12 }))).status).toBe(403);
    const [p] = await state.db!.select().from(s.products).where(eq(s.products.id, f.mora.id));
    expect(p.precioCents).toBe(125);
  });

  it("tarjeta 0000 → 402 sin venta; efectivo → 201 con factura y stock descontado", async () => {
    await as("cajero");
    const rej = await checkoutRoute.POST(json({ items: [{ productId: f.copa.id, quantity: 1 }], payment: { method: "tarjeta", cardNumber: "4111111111110000" } }));
    expect(rej.status).toBe(402);
    expect(await state.db!.select().from(s.sales)).toHaveLength(0);

    const ok = await checkoutRoute.POST(json({ items: [{ productId: f.copa.id, quantity: 1 }], payment: { method: "efectivo", receivedCents: 1000 } }));
    expect(ok.status).toBe(201);
    const [helado] = await state.db!.select().from(s.insumos).where(eq(s.insumos.id, f.helado.id));
    expect(helado.stock).toBe(850);
  });

  it("cajero no puede anular (403); admin anula y el stock vuelve", async () => {
    const [inv] = await state.db!.select().from(s.invoices);
    await as("cajero");
    expect((await voidRoute.POST(json({ motivo: "Prueba cajero" }), params(inv.id))).status).toBe(403);

    await as("admin");
    const res = await voidRoute.POST(json({ motivo: "Cliente devolvió el pedido" }), params(inv.id));
    expect(res.status).toBe(200);
    const [helado] = await state.db!.select().from(s.insumos).where(eq(s.insumos.id, f.helado.id));
    expect(helado.stock).toBe(1000);
    expect((await voidRoute.POST(json({ motivo: "Otra vez" }), params(inv.id))).status).toBe(409);
  });

  it("admin cambia precio y la siguiente venta usa el nuevo precio", async () => {
    await as("admin");
    expect((await productRoute.PATCH(patch({ precioCents: 200 }), params(f.mora.id))).status).toBe(200);
    await as("cajero");
    const res = await checkoutRoute.POST(json({ items: [{ productId: f.mora.id, quantity: 1 }], payment: { method: "efectivo", receivedCents: 500 } }));
    const body = await res.json();
    expect(body.totals.subtotalCents).toBe(200);
  });
});
