// ECHO — the drink name repeats in big serif rows; the cup stands in front of the lower rows.
// Inspired by typographic "repeat" posters. Best: feed 4:5, square, Pinterest, portrait TV.
import { placeCup, brandMark, brandIcon, ghost, esc, price } from './_cup.mjs';

export default function echo(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const land = fmt.orient === 'landscape';
  // Rows are sized from the width (Fraunces 700 ≈ 0.56em per letter), then the cup is placed so the
  // first full name stays readable above it and the repeat slides behind it.
  const words = spec.name;                       // ["Island", "Shizuoka"]
  const rows = [...words, ...words];
  const availW = W - safe.left - safe.right;
  // size rows for at least spec.rowChars letters so every poster in a batch shares one row size
  const longest = Math.max(spec.rowChars || 8, ...words.map(w => w.length));
  const size = Math.min(u * (land ? 16 : 24), availW / (longest * 0.56));
  const rowsTop = safe.top + u * (land ? 8 : 10);
  const cupTop = rowsTop + size * 0.98 * words.length + u * 1.5;
  const cupW = land ? H * 0.42 : W * (fmt.orient === 'square' ? 0.36 : 0.42);
  const [bx0, by0, bx1, by1] = spec.cup.bbox;
  const cupH = cupW * (by1 - by0) / (bx1 - bx0);
  const c = placeCup(spec.cup, fmt, { cupW, cx: W / 2, bottom: cupTop + cupH });
  const bottom = cupTop + cupH;
  return `
<div class="canvas" style="background:${spec.cup.bg}">
  ${c.photo()}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${safe.top}px;text-align:center;font-family:Allura,cursive;font-size:${u * 7}px;color:${spec.ink};line-height:1">${esc(spec.script || spec.eyebrow || '')}</div>
  <div data-fit-rows="0" style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${rowsTop}px">
    ${rows.map((w, i) => `<div style="font-family:Fraunces,serif;font-weight:700;letter-spacing:-.02em;line-height:.98;color:${i < words.length ? spec.ink : ghost(spec.ink, spec.cup.bg, spec.ghostPct || 22)};text-align:center;white-space:nowrap;overflow:hidden;font-size:${size}px">${esc(w)}</div>`).join('')}
  </div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:${safe.bottom + u * 16}px;background:linear-gradient(180deg,transparent 0,${spec.cup.bg} ${u * 8}px)"></div>
  ${c.cutout('0 2px 6px rgba(0,0,0,.08)')}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;bottom:${safe.bottom}px;display:flex;align-items:flex-end;justify-content:space-between;gap:${u * 3}px">
    <div style="display:flex;flex-direction:column;gap:${u * 0.8}px;max-width:70%">
      <div style="font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:${u * 2.1}px;color:${spec.ink}">${esc(spec.badge || 'New')}</div>
      <div style="font-weight:500;font-size:${u * 2.9}px;line-height:1.3;color:var(--ink)">${esc(spec.desc)}</div>
    </div>
    <div style="display:flex;align-items:center;gap:${u * 2}px">${price(spec, fmt, `font-size:${u * 6}px;color:${spec.ink};line-height:1`)}${brandIcon(spec, u * 7)}</div>
  </div>
</div>`;
}

export function dims(fmt) {
  return { W: fmt.w, H: fmt.h, u: Math.min(fmt.w, fmt.h) / 100, safe: fmt.safe };
}
