// TOP 10 PHOTO BOARD — 10 real cups composited on one backdrop (tools/compose_lineup.py), names under each cup.
// spec.board = { bg: <lineup png>, eyebrow, headline, sub, items:[{ name, tag, x, base }] }  (x/base in 3840x2160 px)
import { esc } from '../parts.mjs';
import { brandIcon } from './_cup.mjs';
export default function top10Photo(spec, fmt) {
  const b = spec.board, W = fmt.w, H = fmt.h, k = W / 3840, u = Math.min(W, H) / 100;
  const colW = W / 5;
  return `
<div class="canvas" style="background:#F2F0EC">
  <img src="${b.bg}" style="position:absolute;inset:0;width:100%;height:100%">
  <div style="position:absolute;left:${u * 5}px;right:${u * 5}px;top:${u * 2.6}px;display:flex;align-items:center;justify-content:space-between">
    <div style="display:flex;align-items:center;gap:${u * 2.2}px">
      ${brandIcon(spec, u * 9)}
      <div>
        <div style="font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:var(--munch-green);font-size:${u * 1.9}px">${esc(b.eyebrow)}</div>
        <div style="font-family:Fraunces,serif;font-weight:900;line-height:.95;letter-spacing:-.01em;color:var(--jewel-green);font-size:${u * 7}px">${esc(b.headline)}</div>
      </div>
    </div>
    <div style="text-align:right;font-weight:600;color:rgba(20,38,27,.72);font-size:${u * 2.2}px;line-height:1.4;max-width:${W * 0.36}px">${esc(b.sub)}</div>
  </div>
  ${b.items.map(it => `
  <div style="position:absolute;left:${it.x * k - colW * 0.45}px;width:${colW * 0.9}px;top:${it.base * k + u * 1.6}px;text-align:center">
    <div data-fit style="font-family:Fraunces,serif;font-weight:900;color:var(--deep-green);font-size:${u * 2.6}px;line-height:1.2;padding:.04em 0;white-space:nowrap;overflow:hidden">${esc(it.name)}</div>
    ${it.tag ? `<div style="margin-top:${u * 0.5}px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--munch-green);font-size:${u * 1.3}px">${esc(it.tag)}</div>` : ''}
  </div>`).join('')}
</div>`;
}
