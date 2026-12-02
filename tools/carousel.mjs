// Render a carousel: one JSON with shared settings + a slides[] list → one ig-feed image per slide,
// numbered in order, plus an optional motion cut of slide 1 (Reel teaser).
//   node tools/carousel.mjs posters/week/.../tue-matcha-carousel.json [--anim]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2];
const anim = process.argv.includes('--anim');
const c = JSON.parse(readFileSync(file, 'utf8'));
const dir = dirname(resolve(file));
const tmp = join(dir, `.${c.id}`); mkdirSync(tmp, { recursive: true });
const total = c.slides.length;
c.slides.forEach((s, i) => {
  const n = i + 1;
  const spec = {
    id: `${c.id}-${String(n).padStart(2, '0')}`, template: 'styles/slide',
    slide: { theme: c.theme, ...s, n, total, bg: s.bg ? relative(tmp, resolve(dir, s.bg)) : undefined, photo: s.photo ? relative(tmp, resolve(dir, s.photo)) : undefined },
    formats: c.formats || ['ig-feed'], animSeconds: c.animSeconds || 6,
  };
  const p = join(tmp, `${n}.json`);
  writeFileSync(p, JSON.stringify(spec, null, 1));
  const args = [join(ROOT, 'render.mjs'), p];
  if (anim && n === 1) args.push('--anim');
  console.log(`slide ${n}/${total}`);
  execFileSync('node', args, { stdio: 'inherit', cwd: ROOT });
});
