/**
 * Genera recortes transparentes (sin fondo) de los productos y los sube a Vercel Blob.
 * Uso: npx tsx scripts/cutout-images.mts "<carpeta media>" [carpetaLocalSalida]
 * Fusiona claves `cutout-<slug>` en src/db/seed-images.json.
 */
import { config } from "dotenv";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { execFileSync } from "node:child_process";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

config({ path: ".env.local" });
const root = process.argv[2];
if (!root) throw new Error("Falta la carpeta de origen");
const localOut = process.argv[3];
const F = "FOTOS DE PRODUCTO/fotografias exportadas";

const map: Record<string, string> = {
  "copa-rosinelda": `${F}/01 copa rosinelda/P1145962.jpg`,
  "copa-tropical": `${F}/02 copa tropical/P1146082.jpg`,
  "copa-amor": `${F}/03 copa amor/P1146094.jpg`,
  "copa-payaso": `${F}/05 copa payaso/P1146156.jpg`,
  "banana-split": `${F}/06 banana split/P1145977.jpg`,
  "copa-frisky": `${F}/10 copa frisky/P1145865.jpg`,
  "fresas-con-crema": `${F}/07 fresas con crema/P1146045.jpg`,
  "frozen-de-sabores": `${F}/11 Frozen de sabores/P1144761.jpg`,
  "granizado-natural": `${F}/13 Granizado natural/P1146110 Granizados de sabores.jpg`,
  "latte-frio": `${F}/20 late frio/P1144848.jpg`,
  "helados-de-palo": `${F}/14 Helados de palo/P1144734.jpg`,
  affogato: `${F}/19 afogato/P1144877.jpg`,
};

const jsonPath = "src/db/seed-images.json";
const images: Record<string, string> = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
if (localOut) fs.mkdirSync(localOut, { recursive: true });
const only = process.env.ONLY?.split(",");

for (const [slug, file] of Object.entries(map)) {
  if (only && !only.includes(slug)) continue;
  try {
    const small = await sharp(path.join(root, file)).rotate().resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true }).png().toBuffer();
    const tmpIn = path.join(os.tmpdir(), `cut-in-${slug}.png`);
    const tmpOut = path.join(os.tmpdir(), `cut-out-${slug}.png`);
    fs.writeFileSync(tmpIn, small);
    execFileSync(process.execPath, ["scripts/cutout-worker.mjs", tmpIn, tmpOut], { stdio: "inherit" });
    const png = fs.readFileSync(tmpOut);
    const buf = await sharp(png).trim().resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toBuffer();
    if (localOut) fs.writeFileSync(path.join(localOut, `${slug}.webp`), buf);
    const blob = await put(`rosinelda/cutout/${slug}.webp`, buf, { access: "public", contentType: "image/webp", addRandomSuffix: false, allowOverwrite: true });
    images[`cutout-${slug}`] = blob.url;
    fs.writeFileSync(jsonPath, JSON.stringify(images, null, 2) + "\n");
    console.log(slug, Math.round(buf.length / 1024) + "KB");
  } catch (e) {
    console.error("FALLO", slug, e);
  }
}
