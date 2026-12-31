// Fotos do Short por quadro: PUBDIR=... node scripts/stills_anestesia_short.mjs 20 60 ...
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, selectComposition } from "@remotion/renderer"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serveUrl = await bundle({ entryPoint: path.join(root, "src/anestesiaShort/entrada.tsx"), publicDir: process.env.PUBDIR });
const chromiumOptions = { gl: "angle" }; const br = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id: "AnestesiaShort", puppeteerInstance: br, chromiumOptions });
const fila = process.argv.slice(2).map(Number); const t0 = Date.now();
await Promise.all([0, 1].map(async () => { while (fila.length) { const f = fila.shift(); await renderStill({ serveUrl, composition, puppeteerInstance: br, chromiumOptions, frame: f, scale: 0.4, imageFormat: "jpeg", output: path.join(root, "out/anestShort", `${String(f).padStart(4, "0")}.jpg`), timeoutInMilliseconds: 120000, onBrowserLog: (l) => { if (l.type === "error" || l.type === "warning") console.log(l.text.slice(0, 600)); } }); } }));
await br.close({ silent: true }); console.log("ok", (Date.now() - t0) / 1000); process.exit(0);
