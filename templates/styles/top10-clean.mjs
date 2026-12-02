// TOP 10 — clean modern board for the 16:9 counter TV (37" x 21" panel, 3840x2160).
// One sans family (Plus Jakarta Sans), brand greens on warm white, green SIPMUNCH wordmark, lots of air.
// spec.board = { bg, title, sub, items:[{ name, tag, x, base }] }   x/base in 3840x2160 px
import { esc } from '../parts.mjs';
export default function top10Clean(spec, fmt) {
  const b = spec.board, W = fmt.w, k = W / 3840, u = Math.min(W, fmt.h) / 100, colW = W / 5;
  return `
<div class="canvas" style="background:#F6F4F0;font-family:'Plus Jakarta Sans',sans-serif">
  <img src="${b.bg}" style="position:absolute;inset:0;width:100%;height:100%">
  <div style="position:absolute;left:${u * 6}px;right:${u * 6}px;top:${u * 3.4}px;display:flex;align-items:flex-end;justify-content:space-between">
    <div>
      <img src="${spec.wordmark}" style="height:${u * 5.2}px;display:block;margin-bottom:${u * 1.2}px">
      <div style="font-weight:800;letter-spacing:-.025em;line-height:.95;color:#0A3D22;font-size:${u * 6.6}px">${esc(b.title)}</div>
    </div>
    <div style="text-align:right;color:rgba(10,61,34,.62);font-weight:500;font-size:${u * 2.1}px;line-height:1.45;padding-bottom:${u * 0.6}px">${b.sub.map(esc).join('<br>')}</div>
  </div>
  ${b.items.map(it => `
  <div style="position:absolute;left:${it.x * k - colW * 0.46}px;width:${colW * 0.92}px;top:${it.base * k + u * 1.8}px;text-align:center">
    <div data-fit style="font-weight:700;letter-spacing:-.01em;color:#0A3D22;font-size:${u * 2.55}px;line-height:1.2;padding:.04em 0;white-space:nowrap;overflow:hidden">${esc(it.name)}</div>
    ${it.tag ? `<div style="margin-top:${u * 0.55}px;display:inline-flex;align-items:center;gap:${u * 0.6}px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#0B8643;font-size:${u * 1.2}px"><span style="width:${u * 0.7}px;height:${u * 0.7}px;border-radius:50%;background:#0B8643;display:inline-block"></span>${esc(it.tag)}</div>` : ''}
  </div>`).join('')}
</div>`;
}
