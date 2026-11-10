// EDITORIAL — oversized thin type, (parenthesis) mood tags, one-line description.
// The second word slides behind the cup. Best: landscape TVs, feed posts, calm brand moments.
import { placeCup, brandMark, esc, price } from './_cup.mjs';
import { dims } from './echo.mjs';

export default function editorial(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const land = fmt.orient === 'landscape';
  const cupW = land ? H * 0.40 : W * 0.50;
  const bottom = H - safe.bottom - u * (land ? 9 : 12);
  // landscape: text column left, cup right. portrait: second word slides behind the cup.
  const c = placeCup(spec.cup, fmt, { cupW: land ? H * 0.50 : cupW, cx: land ? W * 0.74 : W * 0.40, bottom: land ? H - safe.bottom - u * 3 : bottom });
  const ink = spec.thinInk || 'var(--jewel-green)';
  const big = (t, align) => `<div style="font-family:'Be Vietnam Pro',sans-serif;font-weight:200;text-transform:uppercase;letter-spacing:-.01em;line-height:.9;color:${ink};white-space:nowrap;overflow:hidden;text-align:${align};font-size:${u * 20}px">${esc(t)}</div>`;
  const tag = (t) => `<span style="font-family:'Be Vietnam Pro',sans-serif;font-weight:300;font-size:${u * 2.6}px;color:${ink};white-space:nowrap">( ${esc(t)} )</span>`;
  const word1Top = safe.top + u * (land ? 10 : 12);

  return `
<div class="canvas" style="background:${spec.cup.bg}">
  ${c.photo()}
  <div style="position:absolute;top:${safe.top}px;left:${safe.left}px;right:${safe.right}px;display:flex;justify-content:space-between;align-items:center">
    ${brandMark()}<div class="eyebrow" style="color:${ink}">${esc(spec.eyebrow || '')}</div>
  </div>
  <div data-fit-rows="${u * (land ? 22 : 26)}" style="position:absolute;left:${safe.left}px;${land ? `width:${W * 0.52}px` : `right:${safe.right}px`};top:${word1Top}px">
    ${big(spec.name[0], 'left')}${big(spec.name[1] || '', land ? 'left' : 'right')}
  </div>
  <div style="position:absolute;left:${safe.left}px;top:${word1Top + u * (land ? 42 : 20)}px;display:flex;flex-direction:column;gap:${u * 1.2}px">
    <div style="font-family:'Be Vietnam Pro',sans-serif;font-weight:400;font-size:${u * 2.6}px;color:${spec.ink};max-width:${land ? 30 : 34}ch;line-height:1.35">${esc(spec.desc)}</div>
    <div style="display:flex;gap:${u * 2}px">${(spec.tags || []).map(tag).join('')}</div>
  </div>
  ${c.cutout('0 2px 6px rgba(0,0,0,.08)')}
  <div style="position:absolute;left:${safe.left}px;${land ? `width:${W * 0.40}px` : `right:${safe.right}px`};bottom:${safe.bottom}px;display:flex;justify-content:space-between;align-items:flex-end;font-family:'Be Vietnam Pro',sans-serif;font-weight:200;text-transform:uppercase;font-size:${u * 6}px;color:${ink};line-height:1">
    <div>${esc(spec.footer?.[0] || 'Shizuoka')}</div>
    <div style="font-size:${u * 3.5}px;color:${spec.ink}">✿</div>
    <div style="display:flex;align-items:flex-end;gap:${u * 2}px">${price(spec, fmt, `font-family:'Be Vietnam Pro',sans-serif;font-weight:300;font-size:${u * 6}px;color:${ink};line-height:1`)}<div>${esc(spec.footer?.[1] || 'Series')}</div></div>
  </div>
</div>`;
}
