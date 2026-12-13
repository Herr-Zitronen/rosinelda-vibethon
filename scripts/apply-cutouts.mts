/** Aplica migraciones (idempotente) y actualiza products.imagen_recorte_url sin re-sembrar. */
import { DB_URL, DB_TOKEN } from "./env.mts";
import fs from "node:fs";
import { migrate } from "drizzle-orm/libsql/migrator";
import { eq } from "drizzle-orm";
import { createDb } from "../src/db/client.ts";
import * as s from "../src/db/schema.ts";

const names: Record<string, string> = {
  "copa-rosinelda": "Copa Rosinelda",
  "copa-tropical": "Copa Tropical",
  "copa-amor": "Copa Amor",
  "copa-payaso": "Copa Payaso",
  "banana-split": "Banana Split",
  "copa-frisky": "Copa Frisky",
  "fresas-con-crema": "Fresas con crema",
  "frozen-de-sabores": "Frozen de sabores",
  "granizado-natural": "Granizado natural",
  "latte-frio": "Latte frío",
  "helados-de-palo": "Heladito de palo",
  affogato: "Affogato",
};
const img: Record<string, string> = JSON.parse(fs.readFileSync("src/db/seed-images.json", "utf8"));
const { db, client } = createDb(DB_URL, DB_TOKEN);
await migrate(db, { migrationsFolder: "drizzle" });
let updated = 0;
for (const [slug, nombre] of Object.entries(names)) {
  const url = img["cutout-" + slug];
  if (!url) continue;
  const rows = await db.update(s.products).set({ imagenRecorteUrl: url }).where(eq(s.products.nombre, nombre)).returning({ id: s.products.id });
  updated += rows.length;
  if (!rows.length) console.warn("Sin producto para", nombre);
}
console.log("Filas actualizadas:", updated, "en", DB_URL.replace(/\?.*/, ""));
client.close();
