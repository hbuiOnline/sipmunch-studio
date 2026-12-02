// TOP 10 — order-corner menu board: a 5x2 grid (landscape) or 2x5 grid (portrait) of drink tiles.
// Each tile: rank number, cup photo cropped around the cup, drink name, one short line.
// spec.top10 = { eyebrow, headline, sub, footer, items:[{ name, desc, image, cup:{size:[w,h], bbox:[x0,y0,x1,y1]}, tag }] }
// No prices unless spec.top10.showPrice and the format allows it (Han: no prices, 2026-11-13).
import { esc } from '../parts.mjs';
import { brandIcon } from './_cup.mjs';
import { dims } from './echo.mjs';

export default function top10(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const t = spec.top10;
  const land = fmt.orient === 'landscape';
  const cols = land ? 5 : 2, rows = Math.ceil(t.items.length / cols);
  const headerH = u * (land ? 15 : 13);
  const footerH = u * (land ? 6 : 6);
  const gap = u * (land ? 1.8 : 2);
  const gridTop = safe.top + headerH, gridBottom = H - safe.bottom - footerH;
  const tileW = (W - safe.left - safe.right - gap * (cols - 1)) / cols;
  const tileH = (gridBottom - gridTop - gap * (rows - 1)) / rows;
  const textH = u * (land ? 9.5 : 8.5);
  const photoH = tileH - textH;

  // crop the source photo so the cup fills ~86% of the photo window, standing near its bottom
  const photo = (it) => {
    if (!it.image) return `<div style="position:absolute;inset:0;display:grid;place-items:center;background:repeating-linear-gradient(135deg,#F3ECDF 0 ${u}px,#EFE6D6 ${u}px ${u * 2}px)">
        <div style="text-align:center;color:rgba(10,61,34,.55);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:${u * 1.5}px">
          <svg width="${u * 9}" height="${u * 12}" viewBox="0 0 30 40" style="display:block;margin:0 auto ${u}px"><path d="M4 8h22l-3 30H7z" fill="none" stroke="currentColor" stroke-width="1.6"/><ellipse cx="15" cy="8" rx="11" ry="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
          Photo needed</div></div>`;
    const [sw, sh] = it.cup.size, [x0, y0, x1, y1] = it.cup.bbox;
    const k = (photoH * (it.cup.fill || 0.84)) / (y1 - y0);
    const left = tileW / 2 - ((x0 + x1) / 2) * k;
    const top = photoH * 0.96 - y1 * k;
    return `<img class="qa-photo" src="${it.image}" style="position:absolute;left:${left}px;top:${top}px;width:${sw * k}px;height:${sh * k}px;max-width:none">`;
  };

  const tile = (it, i) => `
    <div style="position:relative;width:${tileW}px;height:${tileH}px;border-radius:${u * 1.6}px;overflow:hidden;background:#FCF8F0;box-shadow:0 ${u * 0.4}px ${u * 1.2}px rgba(0,0,0,.25)">
      <div style="position:absolute;left:0;top:0;width:${tileW}px;height:${photoH}px;overflow:hidden;background:${it.bg || '#ECE4DC'}">${photo(it)}</div>
      <div style="position:absolute;left:${u * 1.1}px;top:${u * 0.6}px;font-family:Anton,sans-serif;line-height:1;font-size:${u * (i < 3 ? 7.5 : 6)}px;color:${i < 3 ? 'var(--honey-gold)' : '#fff'};-webkit-text-stroke:${u * 0.18}px var(--deep-green);paint-order:stroke fill;text-shadow:0 ${u * 0.3}px ${u * 0.8}px rgba(0,0,0,.25)">${i + 1}</div>
      ${it.tag ? `<div style="position:absolute;right:${u}px;top:${u}px;background:var(--munch-green);color:#fff;font-weight:800;letter-spacing:.1em;text-transform:uppercase;font-size:${u * 1.3}px;padding:${u * 0.35}px ${u * 0.9}px;border-radius:999px">${esc(it.tag)}</div>` : ''}
      <div style="position:absolute;left:0;right:0;bottom:0;height:${textH}px;padding:${u * 1}px ${u * 1.2}px;display:flex;flex-direction:column;justify-content:center;gap:${u * 0.3}px;text-align:center">
        <div data-fit style="font-family:Fraunces,serif;font-weight:900;line-height:1.15;padding:.05em 0;color:var(--jewel-green);font-size:${u * (land ? 3.1 : 3.4)}px;white-space:nowrap;overflow:hidden">${esc(it.name)}</div>
        ${it.desc ? `<div style="font-weight:600;color:rgba(20,38,27,.72);font-size:${u * (land ? 1.55 : 1.8)}px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.desc)}</div>` : ''}
      </div>
    </div>`;

  return `
<div class="canvas" style="background:radial-gradient(110% 90% at 20% 0%, var(--jewel-green) 0%, var(--deep-green) 65%)">
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${safe.top}px;height:${headerH - u * 2}px;display:flex;align-items:center;justify-content:space-between;color:#fff">
    <div style="display:flex;align-items:center;gap:${u * 2.2}px">
      ${brandIcon(spec, u * (land ? 9 : 8))}
      <div>
        <div style="font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:var(--honey-gold);font-size:${u * 1.9}px">${esc(t.eyebrow)}</div>
        <div style="font-family:Fraunces,serif;font-weight:900;line-height:.95;letter-spacing:-.01em;font-size:${u * (land ? 8 : 7)}px">${esc(t.headline)}</div>
      </div>
    </div>
    ${land ? `<div style="text-align:right;font-weight:600;font-size:${u * 2.2}px;line-height:1.35;color:rgba(255,255,255,.85);max-width:${W * 0.4}px">${esc(t.sub)}</div>` : ''}
  </div>
  <div style="position:absolute;left:${safe.left}px;top:${gridTop}px;display:grid;grid-template-columns:repeat(${cols},${tileW}px);gap:${gap}px">
    ${t.items.map(tile).join('')}
  </div>
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;bottom:${safe.bottom}px;height:${footerH - u}px;display:flex;align-items:center;justify-content:center;gap:${u * 2}px;color:var(--honey-gold);font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:${u * 2}px">
    ${esc(t.footer)}
  </div>
</div>`;
}
