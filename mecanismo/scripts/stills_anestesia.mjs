// Fotos da anestesia por segundo: node scripts/stills_anestesia.mjs 3 12.5 40 ...  (PUBDIR=pasta reduzida)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serveUrl = await bundle({ entryPoint: path.join(root, "src/anestesia3d/entrada.tsx"), publicDir: process.env.PUBDIR });
const composition = await selectComposition({ serveUrl, id: "Anestesia3D" });
const br = await openBrowser("chrome");
const fila = process.argv.slice(2).map(Number);
await Promise.all([0, 1, 2].map(async () => {
  while (fila.length) {
    const t = fila.shift();
    await renderStill({ serveUrl, composition, puppeteerInstance: br, frame: Math.round(t * 30), scale: 0.5, imageFormat: "jpeg", output: path.join(root, "out/anest", `${String(Math.round(t * 10)).padStart(4, "0")}.jpg`) });
  }
}));
await br.close({ silent: true });
console.log("ok");
process.exit(0);
