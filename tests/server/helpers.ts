import { migrate } from "drizzle-orm/libsql/migrator";
import { createDb, type DB } from "@/db/client";
import * as s from "@/db/schema";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";

export async function makeTestDb() {
  const file = path.join(os.tmpdir(), `rosinelda-test-${randomUUID()}.db`);
  const { db, client } = createDb(`file:${file}`);
  await migrate(db, { migrationsFolder: path.resolve(__dirname, "../../drizzle") });
  const cleanup = () => {
    client.close();
    try { fs.unlinkSync(file); } catch {}
  };
  return { db, cleanup };
}

export const NOW = new Date("2026-12-13T20:00:00Z"); // 15:00 en Ecuador

/** Catálogo mínimo: copa (2 insumos) y cono (2 insumos). */
export async function seedFixture(db: DB) {
  const t = NOW;
  const [admin] = await db.insert(s.users).values({ nombre: "Admin", email: "a@x.ec", passwordHash: "x", rol: "admin", createdAt: t }).returning();
  const [cajero] = await db.insert(s.users).values({ nombre: "Caja", email: "c@x.ec", passwordHash: "x", rol: "cajero", createdAt: t }).returning();
  const [copas] = await db.insert(s.categories).values({ nombre: "Copas", slug: "copas", tipo: "copa" }).returning();
  const [sabores] = await db.insert(s.categories).values({ nombre: "Sabores", slug: "sabores", tipo: "sabor" }).returning();
  const [copa] = await db.insert(s.products).values({ categoryId: copas.id, nombre: "Copa Rosinelda", precioCents: 350, createdAt: t, updatedAt: t }).returning();
  const [mora] = await db.insert(s.products).values({ categoryId: sabores.id, nombre: "Bola de Mora", precioCents: 125, createdAt: t, updatedAt: t }).returning();
  const [helado] = await db.insert(s.insumos).values({ nombre: "Helado base", unidad: "g", stock: 1000, stockMinimo: 200 }).returning();
  const [vaso] = await db.insert(s.insumos).values({ nombre: "Copa desechable", unidad: "u", stock: 3, stockMinimo: 5 }).returning();
  await db.insert(s.recipeItems).values([
    { productId: copa.id, insumoId: helado.id, cantidad: 150 },
    { productId: copa.id, insumoId: vaso.id, cantidad: 1 },
    { productId: mora.id, insumoId: helado.id, cantidad: 80 },
  ]);
  await db.insert(s.settings).values({ key: "iva_rate_bp", value: "1500" });
  return { admin, cajero, copa, mora, helado, vaso };
}
