#!/usr/bin/env node
// Render a whole batch from one series file so every poster shares the same styles.
//   node tools/series.mjs posters/series/<name>.json [--only echo,bilingual] [--item island]
// Each placement = one style + the formats it's used for. Each item = one drink.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const file = args.find(a => !a.startsWith('--'));
const opt = (n) => { const i = args.indexOf(`--${n}`); return i > -1 ? args[i + 1].split(',') : null; };
const series = JSON.parse(readFileSync(file, 'utf8'));
const base = dirname(resolve(file));
const outSpecs = join(ROOT, 'posters', 'generated'); mkdirSync(outSpecs, { recursive: true });

for (const item of series.items) {
  if (opt('item') && !opt('item').includes(item.key)) continue;
  // series.source = 'bleed' uses the original photo full-bleed with an extended studio backdrop (tools/extend.py)
  const src = series.source === 'bleed' ? item.aligned.replace('/aligned/', '/bleed/') : item.aligned;
  const metaPath = resolve(base, src.replace(/\.jpg$/, '.json'));
  const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  const dir = dirname(metaPath);
  const cup = { image: pathToFileURL(join(dir, meta.image)).href, cutout: pathToFileURL(join(dir, meta.cutout)).href,
                size: meta.size, bbox: meta.cup_bbox, bg: item.bg || meta.bg, bleed: !!meta.bleed };
  for (const pl of series.placements) {
    if (opt('only') && !opt('only').includes(pl.style)) continue;
    const id = `${series.id}_${item.key}_${pl.style}`;
    const spec = { ...series.shared, ...item, ...(pl.overrides || {}), id, template: `styles/${pl.style}`, formats: pl.formats, cup };
    if (spec.logoIcon && !/^(file|https?):/.test(spec.logoIcon)) spec.logoIcon = pathToFileURL(resolve(base, spec.logoIcon)).href;
    const p = join(outSpecs, `${id}.json`);
    writeFileSync(p, JSON.stringify(spec, null, 2));
    process.stdout.write(`\n▸ ${id}\n`);
    execFileSync('node', [join(ROOT, 'render.mjs'), p], { stdio: 'inherit' });
  }
}
