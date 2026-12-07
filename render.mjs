#!/usr/bin/env node
// Poster Studio renderer — "Remotion for stills".
//   node render.mjs posters/<spec>.json [--formats ig-feed,story] [--motion] [--debug]
// Renders one spec into every requested format, auto-fits the copy, checks the safe zones,
// and writes PNG + JPG (+ PDF for print, + MP4 with --motion) to out/<id>/.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const specPath = args.find(a => !a.startsWith('--'));
const flag = (n) => args.includes(`--${n}`);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i > -1 ? args[i + 1] : undefined; };
if (!specPath) { console.error('usage: node render.mjs posters/<spec>.json [--formats a,b] [--motion] [--debug]'); process.exit(1); }

const FORMATS = JSON.parse(readFileSync(join(ROOT, 'formats.json'), 'utf8'));
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
const specDir = dirname(resolve(specPath));

// format selection: --formats > spec.formats ; groups "social" | "tv" | "all"
const groups = {
  all: Object.keys(FORMATS).filter(k => !k.startsWith('_')),
  social: Object.keys(FORMATS).filter(k => FORMATS[k].kind === 'social'),
  tv: Object.keys(FORMATS).filter(k => FORMATS[k].kind === 'tv'),
  print: Object.keys(FORMATS).filter(k => FORMATS[k].kind === 'print'),
};
const wanted = (opt('formats')?.split(',') || spec.formats || ['social', 'tv'])
  .flatMap(f => groups[f] || [f]);
for (const f of wanted) if (!FORMATS[f]) { console.error(`unknown format "${f}" — see formats.json`); process.exit(1); }

// resolve local asset paths relative to the spec file
const asset = (p) => !p ? p : /^(https?:|data:|file:)/.test(p) ? p : pathToFileURL(resolve(specDir, p)).href;
const baseSpec = { ...spec, image: asset(spec.image), logo: asset(spec.logo), logoIcon: asset(spec.logoIcon), logoLetters: asset(spec.logoLetters) };
baseSpec.wordmark = asset(spec.wordmark);
// brand logo letters default on for every spec (white for dark backgrounds, green for light)
baseSpec.logoLetters ||= pathToFileURL(join(ROOT, 'assets/brand/logo-letters-v3-crop.png')).href;
baseSpec.logoLettersGreen = spec.logoLettersGreen ? asset(spec.logoLettersGreen) : pathToFileURL(join(ROOT, 'assets/brand/logo-letters-v3-green.png')).href;
if (spec.slide) baseSpec.slide = { ...spec.slide, bg: asset(spec.slide.bg), photo: asset(spec.slide.photo) };
if (spec.reel) baseSpec.reel = { ...spec.reel, scenes: spec.reel.scenes.map(sc => ({ ...sc, image: asset(sc.image) })) };
if (spec.pov) baseSpec.cup = pathToFileURL(join(ROOT, 'assets/cutouts', `${spec.pov.drink}.png`)).href;
// pop: cut-out cup motion. cup defaults to assets/cutouts/<drink>.png (made by tools/cutout.py)
if (spec.pop) baseSpec.pop = { ...spec.pop, cup: spec.pop.cup ? asset(spec.pop.cup) : pathToFileURL(join(ROOT, 'assets/cutouts', `${spec.pop.drink}.png`)).href };
// versus: two cut-out cups (default assets/cutouts/<drink>.png) + optional mascot sticker
if (spec.versus) for (const k of ['a', 'b']) baseSpec.versus = { ...baseSpec.versus || spec.versus, [k]: { ...spec.versus[k], cup: spec.versus[k].cup ? asset(spec.versus[k].cup) : pathToFileURL(join(ROOT, 'assets/cutouts', `${spec.versus[k].drink}.png`)).href } };
if (spec.mascot) baseSpec.mascot = pathToFileURL(join(ROOT, 'assets/mascot', `${spec.mascot}.png`)).href;
if (spec.board) baseSpec.board = { ...spec.board, bg: asset(spec.board.bg) };
if (spec.top10) baseSpec.top10 = { ...spec.top10, items: spec.top10.items.map(it => ({ ...it, image: asset(it.image), cutout: asset(it.cutout) })) };

// Fontsource CSS files carry every subset (latin, latin-ext, vietnamese) with unicode-range,
// so Vietnamese diacritics render correctly. Add a weight here before using it in a template.
const FONTS = {
  'fraunces': [400, 600, 700, 900, '400-italic'],
  'plus-jakarta-sans': [400, 500, 600, 700, 800],
  'anton': [400],
  'be-vietnam-pro': [200, 300, 400, 600, 800],
  'allura': [400],
};
const fontLinks = Object.entries(FONTS).flatMap(([pkg, ws]) => ws.map(w =>
  `<link rel="stylesheet" href="${pathToFileURL(join(ROOT, 'node_modules/@fontsource', pkg, `${w}.css`)).href}">`)).join('');
const baseCss = readFileSync(join(ROOT, 'templates/base.css'), 'utf8');

const template = (await import(pathToFileURL(join(ROOT, 'templates', `${spec.template || 'hero'}.mjs`)).href)).default;

const fitAndQa = (safe) => {
    const notes = [];
    const over = (el) => el.scrollHeight > el.clientHeight + 8 || el.scrollWidth > el.clientWidth + 2;
    for (const el of document.querySelectorAll('[data-fit]')) {
      const start = parseFloat(getComputedStyle(el).fontSize); let size = start;
      while (over(el) && size > start * 0.4) { size *= 0.96; el.style.fontSize = size + 'px'; }
      if (over(el)) notes.push(`headline still overflows — shorten it`);
      else if (size < start * 0.6) notes.push(`headline shrunk to ${Math.round(size / start * 100)}% to fit — consider shorter copy for this size`);
    }
    // rows that must share ONE size (echo rows, split names): shrink together until all fit the width
    for (const box of document.querySelectorAll('[data-fit-rows]')) {
      const rows = [...box.children]; let size = parseFloat(getComputedStyle(rows[0]).fontSize);
      const tooWide = () => rows.some(r => r.scrollWidth > r.clientWidth + 2);
      const grow = parseFloat(box.dataset.fitRows || '0');
      if (grow) { while (!tooWide() && size < grow) { size *= 1.03; rows.forEach(r => r.style.fontSize = size + 'px'); } }
      while (tooWide() && size > 8) { size *= 0.97; rows.forEach(r => r.style.fontSize = size + 'px'); }
    }
    // justified stacks: stretch each row horizontally so every word spans the full width (poster-stack look)
    for (const box of document.querySelectorAll('[data-justify-rows]')) {
      const maxStretch = parseFloat(box.dataset.justifyRows || '1.7');
      for (const span of box.querySelectorAll(':scope > div > span')) {
        const w0 = span.getBoundingClientRect().width;
        const k = Math.min(maxStretch, box.clientWidth / w0);
        const extra = box.clientWidth - w0 * k;                 // still short? open the letter spacing
        const n = span.textContent.length;
        // whatever is left stays as even space on both sides (rows are centred)
        span.style.transform = `scaleX(${k})`;
      }
    }
    for (const el of document.querySelectorAll('[data-fit-list]')) {
      let z = 1;
      // grow to fill big screens (TV), then step back once it overflows
      while (!over(el) && z < 1.8) { z += 0.03; el.style.zoom = z; }
      while (over(el) && z > 0.5) { z -= 0.03; el.style.zoom = z; }
      if (over(el)) notes.push('menu list does not fit — split into two boards');
      else if (z < 0.8) notes.push(`menu list scaled to ${Math.round(z * 100)}% — readable from distance?`);
    }
    // collision QA: blocks marked [data-box] must not touch each other or leave the canvas
    // data-box="<scene>" groups blocks: animated scenes stack on one canvas, so only blocks of the same
    // scene (same value; plain data-box = one shared group) are checked against each other.
    const boxEls = [...document.querySelectorAll('[data-box]')];
    const boxes = boxEls.map(el => el.getBoundingClientRect());
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      if ((boxEls[i].dataset.box || '') !== (boxEls[j].dataset.box || '')) continue;
      const a = boxes[i], b = boxes[j];
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 2 && oy > 2) notes.push(`layout blocks ${i + 1} and ${j + 1} overlap by ${Math.round(oy)}px — elements are colliding`);
    }
    for (const [i, b] of boxes.entries()) if (b.top < -1 || b.bottom > innerHeight + 1) notes.push(`layout block ${i + 1} runs off the canvas`);
    const W = innerWidth, H = innerHeight;
    const box = { l: safe.left, t: safe.top, r: W - safe.right, b: H - safe.bottom };
    for (const el of document.querySelectorAll('.headline,.sub,.cta,.price,.eyebrow,.brand')) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      if (r.left < box.l - 1 || r.top < box.t - 1 || r.right > box.r + 1 || r.bottom > box.b + 1)
        notes.push(`.${el.className.split(' ')[0]} pokes outside the safe zone`);
    }
    const img = document.querySelector('img.photo, img.qa-photo');
    if (img && img.naturalWidth && img.naturalWidth < img.getBoundingClientRect().width * 0.75)
      notes.push(`photo is low-res for this size (${img.naturalWidth}px wide, shown at ${Math.round(img.getBoundingClientRect().width)}px)`);
    if (img && !img.naturalWidth) notes.push('photo failed to load — check the image path');
    return notes;
};

const outDir = join(ROOT, 'out', spec.id);
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const manifest = { id: spec.id, caption: spec.caption || '', created: new Date().toISOString(), files: [] };
let problems = 0;

for (const key of wanted) {
  const f = FORMATS[key];
  const orient = f.w > f.h * 1.15 ? 'landscape' : f.h > f.w * 1.15 ? 'portrait' : 'square';
  const fmt = { ...f, key, orient };
  // per-format overrides: spec.overrides["story"] = { headline: "shorter" }
  const s = { ...baseSpec, ...(spec.overrides?.[key] || {}) };
  const u = Math.min(f.w, f.h) / 100;
  const vars = `--W:${f.w}px;--H:${f.h}px;--u:${u}px;` +
    Object.entries(f.safe).map(([k, v]) => `--s-${k}:${v}px`).join(';');

  const page_ = (anim) => `<!doctype html><html><head><meta charset="utf-8">${fontLinks}<style>${baseCss}:root{${vars}}</style></head>
<body class="${flag('debug') ? 'debug' : ''}${anim ? ' anim' : ''}">${template({ ...s, anim }, fmt)}</body></html>`;
  const html = page_(false);

  const ctx = await browser.newContext({ viewport: { width: f.w, height: f.h } });
  const page = await ctx.newPage();
  // load from a real file:// URL so local photos + fonts are allowed
  const htmlPath = join(outDir, `.${key}.html`);
  writeFileSync(htmlPath, html);
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  // auto-fit + QA, inside the page
  const qa = await page.evaluate(fitAndQa, f.safe);

  const base = join(outDir, `${spec.id}_${key}_${f.w}x${f.h}`);
  const shot = async (o) => { try { await page.screenshot(o); } catch { await page.waitForTimeout(500); await page.screenshot(o); } };
  await shot({ path: `${base}.png` });
  const outputs = [`${base}.png`];
  if (f.kind === 'social') {
    await shot({ path: `${base}.jpg`, type: 'jpeg', quality: 92 });
    outputs.push(`${base}.jpg`);
  }
  if (f.kind === 'print' && f.inches) {
    const [wi, hi] = f.inches;
    await page.pdf({ path: `${base}.pdf`, width: `${wi}in`, height: `${hi}in`, scale: (wi * 96) / f.w, printBackground: true, pageRanges: '1' });
    outputs.push(`${base}.pdf`);
  }
  await ctx.close();

  // --anim: real motion graphics. Templates put CSS @keyframes under body.anim; we pause every
  // animation, step currentTime frame by frame, screenshot, and encode with ffmpeg. No audio:
  // music is added from Instagram's licensed library at scheduling time.
  if (flag('anim') && f.kind === 'social') {
    const secs = spec.animSeconds || 7, fps = 30, frames = Math.round(secs * fps);
    const fdir = join(outDir, `.frames-${key}`); rmSync(fdir, { recursive: true, force: true }); mkdirSync(fdir);
    const animPath = join(outDir, `.${key}.anim.html`); writeFileSync(animPath, page_(true));
    const actx = await browser.newContext({ viewport: { width: f.w, height: f.h } });
    const ap = await actx.newPage();
    await ap.goto(pathToFileURL(animPath).href, { waitUntil: 'load' });
    await ap.evaluate(() => document.fonts.ready);
    await ap.evaluate(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 600000; }));
    await ap.evaluate(fitAndQa, f.safe);
    for (let i = 0; i < frames; i++) {
      await ap.evaluate((t) => document.getAnimations().forEach(a => { a.currentTime = t; }), (i * 1000) / fps);
      await ap.screenshot({ path: join(fdir, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 90 });
    }
    await actx.close();
    const mp4 = `${base}_motion.mp4`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(fdir, 'f%04d.jpg'),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
    rmSync(fdir, { recursive: true, force: true });
    outputs.push(mp4);
  }

  // motion version: slow push-in, 6s, for Reels/TikTok/Stories (stills can't be Reels)
  if (flag('motion') && f.kind !== 'print') {
    const mp4 = `${base}.mp4`;
    const secs = spec.motionSeconds || 6, fps = 30, frames = secs * fps;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', `${base}.png`,
      '-vf', `scale=${f.w * 2}:${f.h * 2},zoompan=z='1+0.06*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${f.w}x${f.h}:fps=${fps},format=yuv420p`,
      '-t', String(secs), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-movflags', '+faststart', mp4]);
    outputs.push(mp4);
  }

  problems += qa.length;
  const status = qa.length ? `⚠  ${qa.join(' | ')}` : '✓';
  console.log(`${key.padEnd(13)} ${String(f.w + 'x' + f.h).padEnd(10)} ${status}`);
  manifest.files.push({ format: key, label: f.label, networks: f.networks || [], kind: f.kind, outputs: outputs.map(p => p.replace(ROOT + '/', '')), qa });
}
await browser.close();

const mPath = join(outDir, 'manifest.json');
if (existsSync(mPath)) { // keep formats rendered in earlier runs
  const old = JSON.parse(readFileSync(mPath, 'utf8'));
  const done = new Set(manifest.files.map(f => f.format));
  manifest.files = [...old.files.filter(f => !done.has(f.format)), ...manifest.files];
}
writeFileSync(mPath, JSON.stringify(manifest, null, 2));
// contact sheet to eyeball every size at once
const thumbs = manifest.files.map(m => {
  const png = m.outputs.find(o => o.endsWith('.png')).split('/').pop();
  return `<figure><img src="${png}"><figcaption><b>${m.format}</b> — ${m.label}${m.qa.length ? `<br><span class=w>⚠ ${m.qa.join('<br>⚠ ')}</span>` : ''}</figcaption></figure>`;
}).join('');
writeFileSync(join(outDir, 'index.html'), `<!doctype html><meta charset=utf-8><title>${spec.id}</title>
<style>body{font:14px system-ui;background:#eee;margin:24px}main{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}
figure{background:#fff;padding:12px;border-radius:10px;max-width:420px}img{max-width:396px;max-height:520px;display:block;box-shadow:0 2px 10px #0003}.w{color:#b45309}</style>
<h1>${spec.id}</h1><main>${thumbs}</main>`);
console.log(`\n${manifest.files.length} formats → out/${spec.id}/  (contact sheet: out/${spec.id}/index.html)${problems ? `  — ${problems} QA note(s)` : ''}`);
