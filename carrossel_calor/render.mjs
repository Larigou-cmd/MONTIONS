import { chromium } from 'playwright';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path'; import fs from 'node:fs';
const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir,'slides'); fs.mkdirSync(out,{recursive:true});
const b = await chromium.launch({args:['--allow-file-access-from-files']});
const p = await b.newPage({viewport:{width:1080,height:1350}});
await p.goto(pathToFileURL(path.join(dir,'slides.html')).href); await p.waitForTimeout(500);
for (let i=1;i<=10;i++){ const el = await p.$('#s'+i); await el.screenshot({path:path.join(out,`slide_${String(i).padStart(2,'0')}.png`)}); }
await b.close(); console.log('ok');
