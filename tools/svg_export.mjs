// Export <name>_*.svg in a folder to vector PDF (cut files) and a PNG preview.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs'; import path from 'node:path';
const [dir, name] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage();
for (const f of fs.readdirSync(dir).filter(f => f.startsWith(name) && f.endsWith('.svg'))) {
  const svg = fs.readFileSync(path.join(dir, f), 'utf8');
  const [, w, h] = svg.match(/width="([\d.]+)in" height="([\d.]+)in"/);
  await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  if (f.includes('_cut')) {
    await p.pdf({ path: path.join(dir, f.replace('.svg', '.pdf')), width: `${w}in`, height: `${h}in`, printBackground: false, pageRanges: '1' });
  } else {
    await p.setViewportSize({ width: Math.round(w * 72), height: Math.round(h * 72) });
    await p.setContent(`<html><body style="margin:0">${svg.replace(/width="[\d.]+in" height="[\d.]+in"/, `width="${Math.round(w*72)}" height="${Math.round(h*72)}"`)}</body></html>`);
    await p.screenshot({ path: path.join(dir, f.replace('.svg', '.png')) });
  }
}
await b.close();
