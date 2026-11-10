// COLORBLOCK — flavour colour on top, matcha colour below, the cup floats across the seam.
// Set spec.blocks = [one colour] for a single-colour "mono" poster.
// Best: stories / Reels covers / TikTok, feed launches.
import { placeCup, brandMark, esc, price } from './_cup.mjs';
import { dims } from './echo.mjs';

export default function colorblock(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const land = fmt.orient === 'landscape';
  const [top, bot] = spec.blocks.length > 1 ? spec.blocks : [spec.blocks[0], spec.blocks[0]];
  const seam = land ? 0.5 : 0.42;
  const cupW = land ? H * 0.40 : W * (fmt.orient === 'square' ? 0.34 : 0.48);
  const [bx0, by0, bx1, by1] = spec.cup.bbox; const cupH = cupW * (by1 - by0) / (bx1 - bx0);
  const c = placeCup(spec.cup, fmt, { cupW, cx: land ? W * 0.5 : W / 2, bottom: land ? H * 0.5 + cupH / 2 : H * seam + cupH * 0.48 });
  const bg = land
    ? `linear-gradient(90deg, ${top} 0 50%, ${bot} 50% 100%)`
    : `linear-gradient(180deg, ${top} 0 ${seam * 100}%, ${bot} ${seam * 100}% 100%)`;
  const nameBox = land
    ? `left:${safe.left}px;bottom:${safe.bottom}px;width:${W * 0.32}px`
    : `left:${safe.left}px;right:${safe.right}px;bottom:${safe.bottom}px`;

  return `
<div class="canvas" style="background:${bg}">
  <div style="position:absolute;inset:0;background:radial-gradient(70% 45% at 50% 25%,rgba(255,255,255,.22),transparent 70%),radial-gradient(80% 50% at 50% 85%,rgba(0,0,0,.18),transparent 70%)"></div>
  <div style="position:absolute;top:${safe.top}px;left:${safe.left}px;right:${safe.right}px;display:flex;justify-content:space-between;align-items:center">
    ${brandMark(spec.topInk || '#fff', '#fff', 'var(--munch-green)')}
    <div class="eyebrow" style="color:${spec.topInk || '#fff'}">${esc(spec.eyebrow || '')}</div>
  </div>
  ${c.cutout(`0 ${u * 2.5}px ${u * 3}px rgba(0,0,0,.28)`)}
  <div style="position:absolute;${nameBox};display:flex;flex-direction:column;gap:${u * 1.5}px;${land ? '' : 'align-items:center;text-align:center'}">
    <div data-fit-rows="${u * (land ? 10 : 11)}" style="width:100%">
      ${spec.name.map(w => `<div style="font-family:Fraunces,serif;font-weight:400;text-transform:uppercase;letter-spacing:.06em;line-height:1;color:#fff;white-space:nowrap;overflow:hidden;font-size:${u * 10}px">${esc(w)}</div>`).join('')}
    </div>
    <div style="font-weight:500;font-size:${u * 2.8}px;color:rgba(255,255,255,.92)">${esc(spec.desc)}</div>
    ${price(spec, fmt, `font-size:${u * 7}px;color:#fff`)}
  </div>
</div>`;
}
