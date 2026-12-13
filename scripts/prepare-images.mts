/**
 * Procesa las fotos oficiales de La Rosinelda (Drive del evento) y las sube a Vercel Blob.
 * Uso: npx tsx scripts/prepare-images.ts "<carpeta extraída del zip>"
 * Escribe src/db/seed-images.json con { slug: url } para el seed.
 */

import { config } from "dotenv";
import sharp from "sharp";
import { put } from "@vercel/blob";
import fs from "node:fs";
import path from "node:path";

config({ path: ".env.local" });
const root = process.argv[2];
if (!root) throw new Error("Falta la carpeta de origen");
const F = "FOTOS DE PRODUCTO/fotografias exportadas";
const A = "FOTOS DE PRODUCTO/ARTES FOTOGRÁFICOS";

const map: Record<string, { file: string; width?: number }> = {
  "copa-rosinelda": { file: `${F}/01 copa rosinelda/P1145962.jpg` },
  "copa-tropical": { file: `${F}/02 copa tropical/P1146082.jpg` },
  "copa-amor": { file: `${F}/03 copa amor/P1146094.jpg` },
  "copa-mix": { file: `${F}/04 copa mix/P1146137.jpg` },
  "copa-payaso": { file: `${F}/05 copa payaso/P1146156.jpg` },
  "banana-split": { file: `${F}/06 banana split/P1145977.jpg` },
  "fresas-con-crema": { file: `${F}/07 fresas con crema/P1146045.jpg` },
  "duraznos-con-crema": { file: `${F}/08 duraznos con crema/P1146166.jpg` },
  "ensalada-de-frutas": { file: `${F}/09 ensalada de frutas/P1144718.jpg` },
  "copa-frisky": { file: `${F}/10 copa frisky/P1145865.jpg` },
  "frozen-de-sabores": { file: `${F}/11 Frozen de sabores/P1144761.jpg` },
  "granizado-de-sabores": { file: `${F}/12 Granizados de sabores/P1146120 Granizados de sabores.jpg` },
  "granizado-natural": { file: `${F}/13 Granizado natural/P1146110 Granizados de sabores.jpg` },
  "helados-de-palo": { file: `${F}/14 Helados de palo/P1144734.jpg` },
  "sanduche": { file: `${F}/15 sanduches/P1144837.jpg` },
  "crepes": { file: `${F}/16 crepes/P1146006.jpg` },
  "waffles": { file: `${F}/17 waffles/P1145909.jpg` },
  "desayuno": { file: `${F}/18 desayuno/P1160659.jpg` },
  "affogato": { file: `${F}/19 afogato/P1144877.jpg` },
  "latte-frio": { file: `${F}/20 late frio/P1144848.jpg` },
  "hero-1": { file: `${A}/ARTES Rosinelda 1ra parte-09.jpg`, width: 1920 },
  "hero-2": { file: `${A}/ARTES Rosinelda 1ra parte-12.jpg`, width: 1920 },
  "hero-3": { file: `${A}/ARTES Rosinelda 2da parte-04.jpg`, width: 1920 },
  "hero-4": { file: `${A}/ARTES Rosinelda 2da parte-07.jpg`, width: 1920 },
  "frutas": { file: "Links/FRUTAS DESENFOCADAS-03.png", width: 1920 },
};

const out: Record<string, string> = {};
for (const [slug, { file, width = 1100 }] of Object.entries(map)) {
  const buf = await sharp(path.join(root, file)).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
  const blob = await put(`rosinelda/${slug}.webp`, buf, {
    access: "public", contentType: "image/webp", addRandomSuffix: false, allowOverwrite: true,
  });
  out[slug] = blob.url;
  console.log(slug, Math.round(buf.length / 1024) + "KB");
}
fs.writeFileSync("src/db/seed-images.json", JSON.stringify(out, null, 2) + "\n");
