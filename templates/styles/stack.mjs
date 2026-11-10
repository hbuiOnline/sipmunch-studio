// STACK — a 3-word hook ("BANANA / OVER / MATCHA", top layer first) fills the poster edge to edge in big
// condensed type; the cup stands large in front of it; the drink NAME sits in solid colour underneath.
// Hierarchy: 1 cup · 2 name (+ price on TV) · 3 hook (big, but a softer tint so it reads as texture first).
// Approved direction 2026-11-10 (Han liked the full-bleed Gemini version; name + order fixed here).
import { placeCup, brandIcon, ghost, esc } from './_cup.mjs';
import { dims } from './echo.mjs';

export default function stack(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const land = fmt.orient === 'landscape';
  const hook = spec.hook || spec.name;
  const showPrice = fmt.showPrice && spec.price;
  const tint = ghost(spec.ink, spec.cup.bg, spec.hookPct || 62);

  // text column: full width in portrait/square, left 58% in landscape
  const colL = safe.left, colR = land ? W * 0.56 : W - safe.right, colW = colR - colL;
  const headH = u * 5;                                        // series line
  const nameH = u * (land ? 15 : 19);   // name + line (+ price)
  const hookTop = safe.top + headH;
  const [bx0, by0, bx1, by1] = spec.cup.bbox;
  const ratio = (by1 - by0) / (bx1 - bx0);
  const longest = Math.max(...hook.map(w => w.length));
  const lineH = 0.84;
  let hookSize, c;
  if (land) {
    // landscape: hook column on the left, cup standing on the right
    const hookBottom = H - safe.bottom - nameH;
    hookSize = Math.min((hookBottom - hookTop) / (hook.length * lineH), colW / (longest * 0.47));
    const cupH = H * 0.80;
    c = placeCup(spec.cup, fmt, { cupW: cupH / ratio, cx: W * 0.77, bottom: H - safe.bottom });
  } else {
    // portrait/square: the cup only overlaps the lower part of the LAST word, so every word stays readable
    const overlap = spec.overlap || 0.42;                       // share of the last row hidden behind the cup
    const cupBottom = H - safe.bottom - nameH + u * 2;
    const avail = cupBottom - hookTop;
    let cupH = avail * (fmt.orient === 'square' ? 0.56 : 0.62);
    cupH = Math.min(cupH, W * 0.55 * ratio);
    const cupTop = cupBottom - cupH;
    const rowH = (cupTop - hookTop) / (hook.length - overlap);
    hookSize = Math.min(rowH / lineH, colW / (longest * 0.47));
    c = placeCup(spec.cup, fmt, { cupW: cupH / ratio, cx: W * 0.5, bottom: cupBottom });
  }

  return `
<div class="canvas" style="background:${spec.cup.bg}">
  ${c.photo()}
  <div style="position:absolute;left:${colL}px;width:${land ? colW : W - safe.left - safe.right}px;top:${safe.top}px;display:flex;justify-content:${land ? 'flex-start' : 'center'};gap:.6em;font-family:Fraunces,serif;font-weight:700;letter-spacing:.16em;text-transform:uppercase;font-size:${u * 2.6}px;line-height:1">
    <span style="color:var(--jewel-green)">${esc((spec.eyebrow || '').split(' ')[0] || '')}</span><span style="color:${spec.ink}">${esc((spec.eyebrow || '').split(' ').slice(1).join(' '))}</span>
  </div>
  <div data-justify-rows="2.0" style="position:absolute;left:${colL}px;width:${colW}px;top:${hookTop}px">
    ${hook.map(w => `<div style="height:${hookSize * lineH}px;line-height:${lineH};font-family:Anton,sans-serif;text-transform:uppercase;color:${tint};white-space:nowrap;text-align:${land ? 'left' : 'center'};font-size:${hookSize}px"><span style="display:inline-block;transform-origin:${land ? 'left' : 'center'}">${esc(w)}</span></div>`).join('')}
  </div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:${safe.bottom + nameH}px;background:linear-gradient(180deg,transparent 0,${spec.cup.bg} ${u * 5}px)"></div>
  ${c.cutout(`0 ${u * 0.6}px ${u * 1.2}px rgba(0,0,0,.14)`)}
  <div style="position:absolute;left:${colL}px;right:${safe.right}px;bottom:${safe.bottom}px;display:flex;align-items:flex-end;justify-content:space-between;gap:${u * 3}px">
    <div style="display:flex;flex-direction:column;gap:${u * 1}px;min-width:0">
      <div style="font-family:Fraunces,serif;font-weight:900;letter-spacing:-.01em;line-height:.95;font-size:${u * (land ? 6.5 : 8)}px;color:${spec.ink};white-space:nowrap">${esc(spec.name.join(' '))}</div>
      <div style="font-weight:600;text-transform:uppercase;letter-spacing:.04em;font-size:${u * 2.4}px;line-height:1.35;color:var(--ink);max-width:36ch">${esc(spec.desc)}</div>
    </div>
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:${u * 1.5}px;flex:none">
      ${brandIcon(spec, u * (land ? 8 : 9))}
      ${showPrice ? `<div style="font-family:Anton,sans-serif;font-size:${u * 6.5}px;line-height:1;color:#fff;background:${spec.ink};border-radius:${u * 1.6}px;padding:${u * 0.9}px ${u * 1.8}px">$${esc(spec.price)}</div>` : ''}
    </div>
  </div>
</div>`;
}
