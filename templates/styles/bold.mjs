// BOLD — huge condensed name, ingredients top-left, taste notes top-right, ✦ divider, angled colour slab.
// Reads from across the room. Best: in-store portrait TVs, stories.
import { placeCup, brandMark, esc } from './_cup.mjs';
import { dims } from './echo.mjs';

export default function bold(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const land = fmt.orient === 'landscape';
  const cupW = land ? H * 0.50 : W * 0.66;
  const bottom = H - safe.bottom - u * (land ? 4 : 8);
  const c = placeCup(spec.cup, fmt, { cupW, cx: land ? W * 0.68 : W / 2, bottom });
  const list = (arr, align) => `<div style="font-weight:700;text-transform:uppercase;letter-spacing:.06em;font-size:${u * 2.2}px;line-height:1.35;color:${spec.ink};text-align:${align}">${arr.map(esc).join('<br>')}</div>`;
  const slab = land
    ? 'polygon(0 78%, 100% 70%, 100% 100%, 0 100%)'
    : 'polygon(0 0, 4% 0, 15% 100%, 0 100%), polygon(0 88%, 100% 82%, 100% 100%, 0 100%)';

  return `
<div class="canvas" style="background:${spec.cup.bg}">
  ${c.photo()}
  ${slab.split('), ').map(p => `<div style="position:absolute;inset:0;background:${spec.accent};clip-path:${p.endsWith(')') ? p : p + ')'}"></div>`).join('')}
  ${c.cutout(`0 ${u}px ${u * 2}px rgba(0,0,0,.12)`)}
  <div style="position:absolute;top:${safe.top}px;left:${safe.left + (land ? 0 : u * 6)}px;right:${land ? W * 0.45 : safe.right}px;display:flex;flex-direction:column;align-items:${land ? 'flex-start' : 'center'};gap:${u * 1.6}px">
    <div style="display:flex;width:100%;justify-content:space-between;align-items:flex-start">
      ${list(spec.ingredients, 'left')}
      ${land ? '' : brandMark()}
      ${list(spec.tags || [], 'right')}
    </div>
    <div data-fit-rows="${u * (land ? 22 : 26)}" style="width:100%">
      <div style="font-family:Anton,sans-serif;text-transform:uppercase;line-height:.92;color:${spec.ink};white-space:nowrap;overflow:hidden;text-align:${land ? 'left' : 'center'};font-size:${u * 16}px">${esc(spec.name.join(' '))}</div>
    </div>
    <div style="font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:${u * 2.2}px;color:var(--ink);text-align:${land ? 'left' : 'center'};max-width:46ch;line-height:1.35">${esc(spec.desc)}</div>
    <div style="font-size:${u * 4}px;color:${spec.ink};line-height:1">✦</div>
    <div style="font-weight:700;text-transform:uppercase;letter-spacing:.1em;font-size:${u * 2.4}px;color:${spec.ink};text-align:${land ? 'left' : 'center'}">${esc(spec.eyebrow || '')}</div>
  </div>
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;bottom:${safe.bottom}px;display:flex;justify-content:space-between;align-items:flex-end">
    <div style="font-family:Anton,sans-serif;text-transform:uppercase;font-size:${u * 4.2}px;color:#fff;letter-spacing:.04em">${esc(spec.badge || 'New')}</div>
    ${fmt.showPrice && spec.price ? `<div style="font-family:Anton,sans-serif;font-size:${u * 9}px;line-height:1;color:#fff">$${esc(spec.price)}</div>` : ''}
  </div>
</div>`;
}
