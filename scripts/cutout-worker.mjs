// Proceso aislado: imgly trae su propia libvips y choca con sharp si se cargan juntos.
import { removeBackground } from "@imgly/background-removal-node";
import fs from "node:fs";
const [inp, out] = process.argv.slice(2);
const blob = new Blob([fs.readFileSync(inp)], { type: "image/png" });
const res = await removeBackground(blob, { output: { format: "image/png" } });
fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
