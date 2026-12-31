// Fotos do Short por quadro: PUBDIR=... node scripts/stills_calor.mjs 20 60 ...
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, selectComposition } from "@remotion/renderer"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serveUrl = await bundle({ entryPoint: path.join(root, "src/calorHud/entrada.tsx"), publicDir: process.env.PUBDIR });
console.log("bundle ok"); const chromiumOptions = { gl: "angle" }; const br = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id: "CalorHud", puppeteerInstance: br, chromiumOptions });
console.log("comp ok"); const fila = process.argv.slice(2).map(Number); const t0 = Date.now();
await Promise.all([0, 1].map(async () => { while (fila.length) { const f = fila.shift(); await renderStill({ serveUrl, composition, puppeteerInstance: br, chromiumOptions, frame: f, scale: +(process.env.ESC || 0.34), imageFormat: "jpeg", output: (console.log(f, (Date.now()-t0)/1000), path.join(root, "out/calorHud", `${String(f).padStart(4, "0")}.jpg`)), timeoutInMilliseconds: 120000, onBrowserLog: (l) => { if (l.type === "error" || l.type === "warning") console.log(l.text.slice(0, 600)); } }); } }));
await br.close({ silent: true }); console.log("ok", (Date.now() - t0) / 1000); process.exit(0);
