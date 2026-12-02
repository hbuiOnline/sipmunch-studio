// TOP 10 — final counter-TV board (16:9, 3840x2160). Fraunces for title + drink names (warm, premium, very legible
// at distance), Plus Jakarta Sans for the small info lines. Each drink: name, one-line "what's in it", optional tag/badge.
// spec.board = { bg, eyebrow, title, intro:[..], footL, footR, items:[{ name, desc, tag, badge, x, base }] }
import { esc } from '../parts.mjs';
import { brandIcon } from './_cup.mjs';
export default function top10Final(spec, fmt) {
  const b = spec.board, W = fmt.w, k = W / 3840, u = Math.min(W, fmt.h) / 100, colW = W / 5;
  const ink = '#0A3D22', green = '#0B8643', jewel = '#106B39', gold = '#FBB861';
  return `
<div class="canvas" style="background:#F6F4F0">
  <img src="${b.bg}" style="position:absolute;inset:0;width:100%;height:100%">
  <div style="position:absolute;left:${u * 5.5}px;right:${u * 5.5}px;top:${u * 3.2}px;display:flex;align-items:center;justify-content:space-between">
    <div style="display:flex;align-items:center;gap:${u * 2.4}px">
      ${brandIcon(spec, u * 9.5)}
      <div>
        <div style="font-family:'Plus Jakarta Sans';font-weight:800;letter-spacing:.24em;text-transform:uppercase;color:${green};font-size:${u * 1.9}px">${esc(b.eyebrow)}</div>
        <div style="font-family:Fraunces,serif;font-weight:900;letter-spacing:-.015em;line-height:1;color:${jewel};font-size:${u * 8}px">${esc(b.title)}</div>
      </div>
    </div>
    <div style="text-align:right;font-family:Fraunces,serif;font-style:italic;color:${ink};font-size:${u * 2.7}px;line-height:1.3">${b.intro.map(esc).join('<br>')}</div>
  </div>
  ${b.items.map(it => `
  <div style="position:absolute;left:${it.x * k - colW * 0.47}px;width:${colW * 0.94}px;top:${it.base * k + u * 1.3}px;text-align:center">
    ${it.badge ? `<div style="position:absolute;left:50%;transform:translateX(-50%);top:${-it.cupH * k - u * 2.2}px;background:${gold};color:${ink};font-family:'Plus Jakarta Sans';font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:${u * 1.35}px;padding:${u * 0.45}px ${u * 1.2}px;border-radius:999px;white-space:nowrap;box-shadow:0 ${u * 0.2}px ${u * 0.6}px rgba(0,0,0,.12)">${esc(it.badge)}</div>` : ''}
    <div data-fit style="font-family:Fraunces,serif;font-weight:700;color:${ink};font-size:${u * 3.05}px;line-height:1.15;padding:.04em 0;white-space:nowrap;overflow:hidden">${esc(it.name)}</div>
    <div style="margin-top:${u * 0.45}px;font-family:'Plus Jakarta Sans';font-weight:500;color:#3E4A42;font-size:${u * 1.7}px;line-height:1.3">${esc(it.desc)}</div>
    ${it.tag ? `<div style="margin-top:${u * 0.7}px;display:inline-block;font-family:'Plus Jakarta Sans';font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:${green};font-size:${u * 1.2}px;border:${u * 0.12}px solid ${green};border-radius:999px;padding:${u * 0.3}px ${u * 1}px">${esc(it.tag)}</div>` : ''}
  </div>`).join('')}
  <div style="position:absolute;left:${u * 5.5}px;right:${u * 5.5}px;bottom:${u * 2.6}px;display:flex;justify-content:space-between;align-items:center;font-family:'Plus Jakarta Sans';font-weight:600;color:${ink};font-size:${u * 1.75}px;border-top:${u * 0.12}px solid rgba(10,61,34,.18);padding-top:${u * 1.3}px">
    <div><span style="color:${green};font-weight:800">●</span>&nbsp; ${esc(b.footL)}</div>
    <div>${esc(b.footR)}</div>
  </div>
</div>`;
}
