// STACK — a 3-word hook ("BANANA / OVER / MATCHA", top layer first) fills the poster as big tinted type;
// the cup stands in front of it; the drink NAME sits in solid colour underneath so it is always readable.
// Hierarchy: 1 cup · 2 name · 3 hook (texture you also read) · 4 one line + icon (+ price on TV).
import { placeCup, brandIcon, ghost, esc, price } from './_cup.mjs';
import { dims } from './echo.mjs';

export default function stack(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const land = fmt.orient === 'landscape';
  const hook = spec.hook || spec.name;
  const nameBand = u * (land ? 16 : 19);                      // space reserved for name + line at the bottom
  const hookTop = safe.top + u * 4.5;
  const hookBottom = H - safe.bottom - nameBand;
  const hookSize = (hookBottom - hookTop) / (hook.length * 0.86);
  const cupW = land ? H * 0.40 : W * (fmt.orient === 'square' ? 0.36 : 0.46);
  const c = placeCup(spec.cup, fmt, { cupW, cx: land ? W * 0.66 : W * 0.56, bottom: hookBottom + u * 3 });
  const tint = ghost(spec.ink, spec.cup.bg, spec.ghostPct || 30);

  return `
<div class="canvas" style="background:${spec.cup.bg}">
  ${c.photo()}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${safe.top}px;display:flex;justify-content:space-between;align-items:center;font-weight:700;letter-spacing:.18em;text-transform:uppercase;font-size:${u * 2}px;color:${spec.ink}">
    <span>${esc(spec.badge || 'New')}</span><span>${esc(spec.eyebrow || '')}</span>
  </div>
  <div data-justify-rows="1.8" style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${hookTop}px">
    ${hook.map(w => `<div style="font-family:Anton,sans-serif;text-transform:uppercase;line-height:.86;letter-spacing:-.01em;color:${tint};white-space:nowrap;font-size:${Math.min(hookSize, (W - safe.left - safe.right) / (Math.max(...hook.map(x => x.length)) * 0.48))}px"><span style="display:inline-block;transform-origin:left">${esc(w)}</span></div>`).join('')}
  </div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:${safe.bottom + nameBand + u * 2}px;background:linear-gradient(180deg,transparent 0,${spec.cup.bg} ${u * 6}px)"></div>
  ${c.cutout('0 3px 8px rgba(0,0,0,.10)')}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;bottom:${safe.bottom}px;display:flex;align-items:flex-end;justify-content:space-between;gap:${u * 3}px">
    <div style="display:flex;flex-direction:column;gap:${u * 1}px">
      <div style="font-family:Fraunces,serif;font-weight:900;letter-spacing:-.01em;line-height:.95;font-size:${u * (land ? 7 : 8.5)}px;color:${spec.ink}">${esc(spec.name.join(' '))}</div>
      <div style="font-weight:500;font-size:${u * 2.8}px;line-height:1.3;color:var(--ink);max-width:34ch">${esc(spec.desc)}</div>
    </div>
    <div style="display:flex;align-items:center;gap:${u * 2}px">${price(spec, fmt, `font-size:${u * 7}px;color:${spec.ink};line-height:1`)}${brandIcon(spec, u * 7)}</div>
  </div>
</div>`;
}
