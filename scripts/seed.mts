/**
 * Datos de demostración: catálogo, insumos, recetas, usuarios, promociones, ajustes
 * y un historial de ventas de 6 días generado con el MISMO checkout de producción.
 * Uso: npm run db:seed   (usa TURSO_DATABASE_URL o file:local.db)
 */
import { DB_URL, DB_TOKEN } from "./env.mts";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { createDb } from "../src/db/client.ts";
import * as s from "../src/db/schema.ts";
import { checkout } from "../src/server/checkout.ts";
import { localDayRange } from "../src/domain/dates.ts";
import images from "../src/db/seed-images.json" with { type: "json" };

const { db, client } = createDb(DB_URL, DB_TOKEN);
const now = new Date();
const img = images as Record<string, string>;

// Limpieza (orden por dependencias)
for (const t of ["stock_movements", "invoices", "payment_attempts", "sale_items", "sales", "customers", "promotions", "recipe_items", "products", "categories", "insumos", "users", "settings", "counters"]) {
  await db.run(sql.raw(`delete from ${t}`));
}
await db.run(sql.raw(`delete from sqlite_sequence`)).catch(() => {});

const [admin, cajero] = await db.insert(s.users).values([
  { nombre: "Rosa Andrade", email: "admin@rosinelda.ec", passwordHash: bcrypt.hashSync("Rosinelda2026!", 10), rol: "admin", createdAt: now },
  { nombre: "Mateo Cajas", email: "cajero@rosinelda.ec", passwordHash: bcrypt.hashSync("Cajero2026!", 10), rol: "cajero", createdAt: now },
]).returning();

const cats = await db.insert(s.categories).values([
  { nombre: "Copas", slug: "copas", tipo: "copa", orden: 1 },
  { nombre: "Sabores", slug: "sabores", tipo: "sabor", orden: 2 },
  { nombre: "Conos", slug: "conos", tipo: "cono", orden: 3 },
  { nombre: "Toppings", slug: "toppings", tipo: "topping", orden: 4 },
  { nombre: "Frutería", slug: "fruteria", tipo: "otro", orden: 5 },
  { nombre: "Bebidas", slug: "bebidas", tipo: "bebida", orden: 6 },
  { nombre: "Cafetería", slug: "cafeteria", tipo: "otro", orden: 7 },
]).returning();
const cat = (slug: string) => cats.find((c) => c.slug === slug)!.id;

const insumoDefs: [string, "g" | "ml" | "u", number, number, number][] = [
  // nombre, unidad, stock, mínimo, costo (centavos por unidad de compra)
  ["Helado de vainilla", "g", 9000, 2000, 1], ["Helado de chocolate", "g", 8000, 2000, 1],
  ["Helado de mora", "g", 7000, 2000, 1], ["Helado de fresa", "g", 6500, 2000, 1],
  ["Helado de maracuyá", "g", 2400, 2000, 1], ["Helado de coco", "g", 6000, 2000, 1],
  ["Helado de ron pasas", "g", 5000, 1500, 1], ["Helado de naranjilla", "g", 5200, 1500, 1],
  ["Crema chantilly", "g", 4000, 800, 1], ["Fruta picada", "g", 6000, 1500, 1],
  ["Fresas", "g", 3500, 1000, 1], ["Durazno en almíbar", "g", 3000, 800, 1],
  ["Banano", "u", 40, 10, 15], ["Queso rallado", "g", 2500, 600, 1],
  ["Salsa de chocolate", "ml", 2000, 500, 1], ["Salsa de mora", "ml", 1800, 500, 1],
  ["Barquillo", "u", 150, 40, 5], ["Cono de galleta", "u", 14, 30, 8],
  ["Copa de vidrio (lavado)", "u", 200, 0, 0], ["Vaso para llevar", "u", 120, 50, 6],
  ["Grajeas", "g", 1500, 300, 1], ["Leche", "ml", 12000, 3000, 1],
  ["Café espresso", "g", 2000, 400, 2], ["Hielo", "g", 30000, 5000, 0],
  ["Pulpa de fruta", "g", 6000, 1500, 1], ["Jarabe de sabores", "ml", 3000, 600, 1],
  ["Pan de molde", "u", 60, 16, 10], ["Jamón y queso", "g", 2500, 500, 2],
  ["Masa de crepe/waffle", "g", 5000, 1000, 1], ["Huevos", "u", 60, 18, 12],
  ["Paletas artesanales", "u", 80, 20, 40],
];
const ins = await db.insert(s.insumos).values(insumoDefs.map(([nombre, unidad, stock, stockMinimo, costoCents]) => ({ nombre, unidad, stock, stockMinimo, costoCents }))).returning();
const I = (n: string) => { const x = ins.find((i) => i.nombre === n); if (!x) throw new Error(n); return x.id; };

type P = { slug: string; nombre: string; cat: string; precio: number; desc: string; destacado?: boolean; receta: [string, number][] };
const productos: P[] = [
  { slug: "copa-rosinelda", nombre: "Copa Rosinelda", cat: "copas", precio: 450, destacado: true, desc: "La de la casa: tres bolas, frutas frescas, chantilly, queso y salsa de mora.", receta: [["Helado de mora", 80], ["Helado de vainilla", 80], ["Helado de fresa", 80], ["Fruta picada", 100], ["Crema chantilly", 40], ["Queso rallado", 20], ["Salsa de mora", 20], ["Copa de vidrio (lavado)", 1]] },
  { slug: "copa-tropical", nombre: "Copa Tropical", cat: "copas", precio: 400, destacado: true, desc: "Mango, piña y maracuyá con helado de coco y naranjilla.", receta: [["Helado de coco", 80], ["Helado de naranjilla", 80], ["Fruta picada", 120], ["Salsa de mora", 15], ["Barquillo", 1], ["Copa de vidrio (lavado)", 1]] },
  { slug: "copa-amor", nombre: "Copa Amor", cat: "copas", precio: 400, destacado: true, desc: "Fresas, chocolate y crema para compartir.", receta: [["Helado de fresa", 80], ["Helado de chocolate", 80], ["Fresas", 80], ["Crema chantilly", 40], ["Salsa de chocolate", 20], ["Barquillo", 2], ["Copa de vidrio (lavado)", 1]] },
  { slug: "copa-mix", nombre: "Copa Mix", cat: "copas", precio: 380, desc: "Mora y vainilla con queso rallado y fruta.", receta: [["Helado de mora", 80], ["Helado de vainilla", 80], ["Fruta picada", 60], ["Queso rallado", 25], ["Copa de vidrio (lavado)", 1]] },
  { slug: "copa-payaso", nombre: "Copa Payaso", cat: "copas", precio: 350, desc: "La favorita de los niños, con grajeas y barquillos.", receta: [["Helado de vainilla", 100], ["Salsa de chocolate", 30], ["Grajeas", 15], ["Barquillo", 2], ["Copa de vidrio (lavado)", 1]] },
  { slug: "copa-frisky", nombre: "Copa Frisky", cat: "copas", precio: 420, desc: "Durazno, fresa y crema en copa alta.", receta: [["Helado de vainilla", 80], ["Fresas", 50], ["Durazno en almíbar", 60], ["Crema chantilly", 40], ["Copa de vidrio (lavado)", 1]] },
  { slug: "banana-split", nombre: "Banana Split", cat: "copas", precio: 450, destacado: true, desc: "Banano, tres sabores, chocolate y queso.", receta: [["Banano", 1], ["Helado de vainilla", 70], ["Helado de chocolate", 70], ["Helado de fresa", 70], ["Salsa de chocolate", 25], ["Queso rallado", 20], ["Copa de vidrio (lavado)", 1]] },
  { slug: "fresas-con-crema", nombre: "Fresas con crema", cat: "fruteria", precio: 350, destacado: true, desc: "Fresas frescas con crema chantilly y queso.", receta: [["Fresas", 180], ["Crema chantilly", 60], ["Queso rallado", 15], ["Copa de vidrio (lavado)", 1]] },
  { slug: "duraznos-con-crema", nombre: "Duraznos con crema", cat: "fruteria", precio: 330, desc: "Duraznos en almíbar con crema.", receta: [["Durazno en almíbar", 180], ["Crema chantilly", 60], ["Copa de vidrio (lavado)", 1]] },
  { slug: "ensalada-de-frutas", nombre: "Ensalada de frutas", cat: "fruteria", precio: 380, desc: "Frutas de temporada con helado, crema y queso.", receta: [["Fruta picada", 250], ["Helado de vainilla", 80], ["Crema chantilly", 40], ["Queso rallado", 20], ["Copa de vidrio (lavado)", 1]] },
  { slug: "helados-de-palo", nombre: "Heladito de palo", cat: "fruteria", precio: 100, desc: "Paletas artesanales de fruta y crema.", receta: [["Paletas artesanales", 1]] },
  { slug: "frozen-de-sabores", nombre: "Frozen de sabores", cat: "bebidas", precio: 300, desc: "Bebida helada batida con helado del sabor que elijas.", receta: [["Helado de fresa", 120], ["Leche", 150], ["Hielo", 100], ["Vaso para llevar", 1]] },
  { slug: "granizado-de-sabores", nombre: "Granizado de sabores", cat: "bebidas", precio: 250, desc: "Hielo raspado con jarabes de colores.", receta: [["Hielo", 300], ["Jarabe de sabores", 60], ["Vaso para llevar", 1]] },
  { slug: "granizado-natural", nombre: "Granizado natural", cat: "bebidas", precio: 280, desc: "Granizado con pulpa de fruta natural.", receta: [["Hielo", 300], ["Pulpa de fruta", 120], ["Vaso para llevar", 1]] },
  { slug: "latte-frio", nombre: "Latte frío", cat: "bebidas", precio: 320, desc: "Espresso, leche fría y hielo.", receta: [["Café espresso", 18], ["Leche", 200], ["Hielo", 100], ["Vaso para llevar", 1]] },
  { slug: "affogato", nombre: "Affogato", cat: "cafeteria", precio: 300, desc: "Helado de vainilla bañado en espresso caliente.", receta: [["Helado de vainilla", 90], ["Café espresso", 18]] },
  { slug: "crepes", nombre: "Crepe con frutos rojos", cat: "cafeteria", precio: 400, destacado: true, desc: "Crepe con fresas, arándanos, chocolate y helado.", receta: [["Masa de crepe/waffle", 120], ["Fresas", 60], ["Salsa de chocolate", 20], ["Helado de vainilla", 70]] },
  { slug: "waffles", nombre: "Waffle Rosinelda", cat: "cafeteria", precio: 420, desc: "Waffle con banano, fresas y helado.", receta: [["Masa de crepe/waffle", 150], ["Fresas", 50], ["Banano", 1], ["Helado de vainilla", 70]] },
  { slug: "sanduche", nombre: "Sánduche de jamón y queso", cat: "cafeteria", precio: 350, desc: "Pan de molde tostado, jamón, queso y vegetales.", receta: [["Pan de molde", 2], ["Jamón y queso", 80]] },
  { slug: "desayuno", nombre: "Desayuno Rosinelda", cat: "cafeteria", precio: 500, desc: "Huevos revueltos, pan, jugo natural y café.", receta: [["Huevos", 2], ["Pan de molde", 2], ["Pulpa de fruta", 100], ["Café espresso", 18], ["Leche", 50]] },
];
const sabores: [string, string, string][] = [
  ["Vainilla", "Helado de vainilla", "Cremoso clásico de vainilla."], ["Chocolate", "Helado de chocolate", "Chocolate intenso."],
  ["Mora", "Helado de mora", "Mora andina, el sabor de Ibarra."], ["Fresa", "Helado de fresa", "Fresas de la sierra."],
  ["Maracuyá", "Helado de maracuyá", "Ácido y tropical."], ["Coco", "Helado de coco", "Coco cremoso."],
  ["Ron pasas", "Helado de ron pasas", "Clásico de siempre."], ["Naranjilla", "Helado de naranjilla", "Lulo ecuatoriano, refrescante."],
];
for (const [nombre, insumo, desc] of sabores) {
  productos.push({ slug: `bola-${nombre.toLowerCase()}`, nombre: `Bola de ${nombre}`, cat: "sabores", precio: 125, desc, receta: [[insumo, 80]] });
}
productos.push(
  { slug: "cono-simple", nombre: "Cono de galleta", cat: "conos", precio: 50, desc: "Cono crocante para tus bolas.", receta: [["Cono de galleta", 1]] },
  { slug: "copa-para-llevar", nombre: "Vasito para llevar", cat: "conos", precio: 30, desc: "Vaso compostable para llevar.", receta: [["Vaso para llevar", 1]] },
  { slug: "top-chantilly", nombre: "Topping chantilly", cat: "toppings", precio: 40, desc: "Crema batida.", receta: [["Crema chantilly", 30]] },
  { slug: "top-grajeas", nombre: "Topping grajeas", cat: "toppings", precio: 30, desc: "Grajeas de colores.", receta: [["Grajeas", 10]] },
  { slug: "top-chocolate", nombre: "Salsa de chocolate", cat: "toppings", precio: 40, desc: "Chocolate tibio.", receta: [["Salsa de chocolate", 20]] },
  { slug: "top-queso", nombre: "Queso rallado", cat: "toppings", precio: 40, desc: "El toque ibarreño.", receta: [["Queso rallado", 15]] },
);

const prodRows = await db.insert(s.products).values(productos.map((p) => ({
  categoryId: cat(p.cat), nombre: p.nombre, descripcion: p.desc, precioCents: p.precio,
  imagenUrl: img[p.slug] ?? null, imagenRecorteUrl: img["cutout-" + p.slug] ?? null, destacado: p.destacado ?? false, createdAt: now, updatedAt: now,
}))).returning();
const pid = (slug: string) => prodRows[productos.findIndex((p) => p.slug === slug)].id;
await db.insert(s.recipeItems).values(productos.flatMap((p) => p.receta.map(([n, c]) => ({ productId: pid(p.slug), insumoId: I(n), cantidad: c }))));

await db.insert(s.promotions).values([
  { titulo: "Martes de Copa Amor", descripcion: "Todos los martes la Copa Amor para dos con 20% de descuento.", etiqueta: "-20%", imagenUrl: img["copa-amor"], productId: pid("copa-amor"), orden: 1, createdAt: now },
  { titulo: "Desayuno + Latte frío", descripcion: "De 8:00 a 11:00, combo desayuno Rosinelda con latte frío por $7.50.", etiqueta: "Combo", imagenUrl: img["desayuno"], productId: pid("desayuno"), orden: 2, createdAt: now },
  { titulo: "Tu décimo helado es gratis", descripcion: "Pide tu tarjeta de sellos en caja: cada 10 compras, una copa de la casa gratis.", etiqueta: "Fidelidad", imagenUrl: img["copa-rosinelda"], orden: 3, createdAt: now },
]);

await db.insert(s.settings).values(Object.entries({
  iva_rate_bp: "1500",
  nombre_local: "La Rosinelda",
  slogan: "El placer de saborear",
  direccion: "Calle Bolívar y Oviedo, frente al Parque Pedro Moncayo, Ibarra",
  telefono: "+593 6 260 0000",
  whatsapp: "593990000000",
  email: "hola@rosinelda.ec",
  horario: "Lunes a domingo · 8:00 – 21:00",
  fundacion: "1988",
  hitos: JSON.stringify([{"anio":"1988","titulo":"Abre la vitrina en Ibarra","texto":"Una heladería de barrio con helados hechos con cariño, para compartir."},{"anio":"Copas","titulo":"La copa de la casa","texto":"Bolas generosas, fruta y toppings armados al momento frente a ti."},{"anio":"Fruta","titulo":"Frutería","texto":"Fresas con crema, ensaladas y jugos con fruta de la sierra."},{"anio":"Café","titulo":"Cafetería y desayunos","texto":"Café de altura y algo rico para empezar el día."},{"anio":"Hoy","titulo":"El placer de saborear","texto":"La misma receta de siempre, ahora también a un clic de distancia."}]),
  instagram: "https://www.instagram.com/rosinelda.ec",
  facebook: "https://www.facebook.com/rosinelda",
  tiktok: "https://www.tiktok.com/@rosinelda",
  ruc: "1090000000001",
  razon_social: "Heladería La Rosinelda (demo)",
  maps_query: "Parque Pedro Moncayo, Ibarra, Ecuador",
}).map(([key, value]) => ({ key, value })));

// Historial: 6 días previos + algunas ventas de hoy, por el checkout real.
let seed = 42;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
const popular = ["copa-rosinelda", "copa-rosinelda", "copa-amor", "banana-split", "fresas-con-crema", "bola-mora", "bola-mora", "bola-chocolate", "bola-vainilla", "bola-fresa", "latte-frio", "frozen-de-sabores", "crepes", "waffles", "helados-de-palo", "granizado-natural", "copa-tropical", "desayuno"];
const { start: todayStart } = localDayRange(now);
let made = 0;
for (let d = 6; d >= 0; d--) {
  const perDay = d === 0 ? 4 : 6 + Math.floor(rnd() * 5);
  for (let k = 0; k < perDay; k++) {
    const hour = 10 + Math.floor(rnd() * 10); // 10h–19h locales
    const when = new Date(todayStart.getTime() - d * 86400000 + hour * 3600000 + Math.floor(rnd() * 3600000));
    if (when > now) continue;
    const items = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => ({ productId: pid(pick(popular)), quantity: 1 + Math.floor(rnd() * 2) }));
    const method = pick(["efectivo", "efectivo", "tarjeta", "transferencia"] as const);
    const payment = method === "efectivo" ? { method, receivedCents: 5000 } : method === "tarjeta" ? { method, cardNumber: "4111111111111111" } : { method, reference: `PICH-${100000 + made}` };
    const r = await checkout(db, { userId: cajero.id, now: when, input: { items, payment } });
    if (r.ok) made++;
  }
}
console.log(`Seed listo en ${DB_URL.replace(/\?.*/, "")}: ${prodRows.length} productos, ${ins.length} insumos, ${made} ventas de historial. Admin ${admin.email} · Cajero ${cajero.email}`);
client.close();
