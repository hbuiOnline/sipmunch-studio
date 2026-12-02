// HOURS — store-hours notice (winter hours etc). Deep green, warm white type, honey-gold accents, faint snowflakes.
// spec.hours = { eyebrow, title, rows:[{days, time, note, hi}], foot, start }
import { esc } from '../parts.mjs';
import { brandIcon } from './_cup.mjs';
import { dims } from './echo.mjs';
const flake = (x, y, r, o) => {
  const arms = [0, 60, 120].map(a => `<line x1="${-r}" y1="0" x2="${r}" y2="0" transform="rotate(${a})"/>`).join('');
  const ticks = [0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})"><line x1="${r * .55}" y1="0" x2="${r * .8}" y2="${-r * .18}"/><line x1="${r * .55}" y1="0" x2="${r * .8}" y2="${r * .18}"/></g>`).join('');
  return `<g transform="translate(${x} ${y})" stroke="#FCF8F0" stroke-width="${r * .07}" stroke-linecap="round" opacity="${o}">${arms}${ticks}</g>`;
};
export default function hours(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const h = spec.hours, land = fmt.orient === 'landscape', sq = fmt.orient === 'square';
  const gold = '#FBB861', paper = '#FCF8F0';
  const tall = (H - safe.top - safe.bottom) / W > 1.5; const k = tall ? 1.45 : 1;
  const big = Math.min(land ? u * 9 : sq ? u * 8.6 : u * 10 * k, (W - safe.left - safe.right - u * 14) / 7.4);
  const row = (r) => `
    <div style="display:flex;${land ? 'align-items:center;justify-content:space-between;gap:' + u * 4 + 'px' : 'flex-direction:column;align-items:center;gap:' + u * 1.2 + 'px'};
         padding:${u * (land ? 3 : 3.2 * k)}px ${u * 4}px;border-radius:${u * 2.4}px;
         background:${r.hi ? paper : 'rgba(252,248,240,.08)'};border:${u * .25}px solid ${r.hi ? paper : 'rgba(252,248,240,.35)'};color:${r.hi ? '#0A3D22' : paper}">
      <div style="text-align:${land ? 'left' : 'center'}">
        <div style="font-family:'Plus Jakarta Sans';font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:${u * 3.2 * k}px">${esc(r.days)}</div>
        ${r.note ? `<div style="margin-top:${u * .6}px;font-family:'Plus Jakarta Sans';font-weight:700;font-size:${u * 2.2 * k}px;color:${r.hi ? '#0B8643' : gold}">${esc(r.note)}</div>` : ''}
      </div>
      <div style="font-family:Fraunces,serif;font-weight:900;letter-spacing:-.01em;font-size:${big}px;line-height:1;white-space:nowrap">${r.time}</div>
    </div>`;
  const snow = `<svg viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;width:100%;height:100%">
    ${flake(W * .86, H * .12, u * 9, .14)}${flake(W * .08, H * .78, u * 7, .10)}${flake(W * .93, H * .62, u * 4, .12)}${flake(W * .16, H * .2, u * 3, .12)}${flake(W * .7, H * .9, u * 3.5, .10)}</svg>`;
  return `
<div class="canvas" style="background:radial-gradient(120% 90% at 20% 0%,#127A44 0%,#0A3D22 70%)">${snow}
  <div style="position:absolute;left:${safe.left + u * 2}px;right:${safe.right + u * 2}px;top:${safe.top + u}px;bottom:${safe.bottom + u}px;display:flex;flex-direction:column;justify-content:space-between;align-items:${land ? 'stretch' : 'center'};text-align:${land ? 'left' : 'center'};color:${paper}">
    <div style="display:flex;flex-direction:column;align-items:${land ? 'flex-start' : 'center'};gap:${u * 1.4}px">
      <img src="${spec.logoLetters}" style="display:block;height:${u * (land ? 13 : sq ? 12 : 14) * k}px;width:auto;margin-bottom:${u * .6}px">
      <div style="font-family:Fraunces,serif;font-weight:900;line-height:.95;letter-spacing:-.02em;font-size:${u * (land ? 13 : sq ? 12 : 15 * (tall ? 1.25 : 1))}px">${esc(h.title)}</div>
      ${h.start ? `<div style="font-family:'Plus Jakarta Sans';font-weight:700;font-size:${u * 2.6}px;color:${gold}">${esc(h.start)}</div>` : ''}
    </div>
    <div style="display:flex;flex-direction:column;gap:${u * 2.6 * k}px;width:100%">${h.rows.map(row).join('')}</div>
    <div style="font-family:Fraunces,serif;font-style:italic;font-size:${u * 3.2 * k}px;opacity:.92">${esc(h.foot)}</div>
  </div>
</div>`;
}
