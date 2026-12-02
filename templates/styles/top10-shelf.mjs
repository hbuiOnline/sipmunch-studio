// TOP 10 SHELF — all ten cups standing on the SAME surface: two long shelves, 5 cups each, one light.
// mode "photo": real cup cut-outs (same angle/size) on a continuous studio wall + shelves, one shared light.
// mode "flat":  drawn flat-design cups (SVG, from each drink's colours) on flat colour shelves. No photos needed.
// spec.top10 = { mode, eyebrow, headline, sub, footer, items:[{ name, desc, cutout, cup:{size,bbox}, flat:{...} }] }
// flat = { body:'#hex', foam:'#hex'|null, foamH:0..1, layer2:{color,h}|null, boba:'#hex'|null, jelly:'#hex'|null, stripes:'#hex'|null, fruit:'#hex'|null }
import { esc } from '../parts.mjs';
import { brandIcon } from './_cup.mjs';
import { dims } from './echo.mjs';
import { drawCup } from './_drawcup.mjs';

// a flat-design clear cup, 100 x 160 units, bottom-centre anchored
function flatCup(f, id) {
  const top = 22, bot = 156, wt = 40, wb = 31;               // half-widths at rim / base
  const x = (y, s) => 50 + s * (wt + (wb - wt) * (y - top) / (bot - top));
  const band = (y0, y1, fill, extra = '') =>
    `<path d="M${x(y0, -1)},${y0} L${x(y0, 1)},${y0} L${x(y1, 1)},${y1} L${x(y1, -1)},${y1} Z" fill="${fill}" ${extra}/>`;
  const fillTop = top + 6;
  const foamH = f.foam ? (f.foamH || 0.2) * (bot - fillTop) : 0;
  const l2H = f.layer2 ? f.layer2.h * (bot - fillTop) : 0;
  let s = '';
  s += `<clipPath id="c${id}"><path d="M${x(top, -1)},${top} L${x(top, 1)},${top} L${x(bot, 1)},${bot} Q50,${bot + 3} ${x(bot, -1)},${bot} Z"/></clipPath><g clip-path="url(#c${id})">`;
  s += band(fillTop, bot + 4, f.body);
  if (f.layer2) s += band(bot - l2H, bot + 4, f.layer2.color);
  if (f.stripes) for (let i = 0; i < 6; i++) {
    const y = fillTop + foamH + 10 + i * 17;
    s += `<path d="M${x(y, -1) - 4},${y} C40,${y + 9} 58,${y - 6} ${x(y, 1)},${y + 8}" stroke="${f.stripes}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75"/>`;
  }
  // ice cubes: soft rounded squares in white
  [[38, 70], [58, 82], [44, 100], [62, 112]].forEach(([cx, cy], i) => { if (cy > fillTop + foamH + 6 && cy < bot - (f.boba ? 26 : 12) - l2H * 0.2)
    s += `<rect x="${cx - 7}" y="${cy - 7}" width="14" height="14" rx="3" fill="#fff" opacity=".28" transform="rotate(${i * 17 - 10} ${cx} ${cy})"/>`; });
  if (f.jelly) [[36, 128], [52, 136], [66, 126], [44, 144], [60, 146]].forEach(([cx, cy], i) =>
    s += `<rect x="${cx - 5}" y="${cy - 5}" width="10" height="10" rx="2" fill="${f.jelly}" opacity=".9" transform="rotate(${i * 23} ${cx} ${cy})"/>`);
  if (f.boba) [[28, 150], [38, 146], [48, 151], [58, 146], [68, 150], [33, 139], [44, 140], [55, 139], [66, 140], [74, 144], [24, 144]].forEach(([cx, cy]) =>
    s += `<circle cx="${cx}" cy="${cy}" r="5.2" fill="${f.boba}"/><circle cx="${cx - 1.6}" cy="${cy - 1.8}" r="1.3" fill="#fff" opacity=".35"/>`);
  if (f.fruit) [[34, 124], [64, 104]].forEach(([cx, cy]) =>
    s += `<circle cx="${cx}" cy="${cy}" r="8" fill="${f.fruit}"/><circle cx="${cx}" cy="${cy}" r="5" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>`);
  if (f.foam) s += band(fillTop - 2, fillTop + foamH, f.foam) + `<path d="M${x(fillTop + foamH, -1)},${fillTop + foamH} Q35,${fillTop + foamH + 5} 50,${fillTop + foamH} T${x(fillTop + foamH, 1)},${fillTop + foamH} V${fillTop + foamH - 3} H${x(fillTop + foamH, -1)} Z" fill="${f.foam}"/>`;
  s += `</g>`;
  // foam dome above the rim, cup outline, rim, highlight, logo
  if (f.foam && f.dome !== false) s += `<path d="M${x(top, -1) + 2},${top + 1} Q50,${top - 14} ${x(top, 1) - 2},${top + 1} Z" fill="${f.foam}"/>`;
  s += `<path d="M${x(top, -1)},${top} L${x(bot, -1)},${bot} Q50,${bot + 3} ${x(bot, 1)},${bot} L${x(top, 1)},${top}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.6"/>`;
  s += `<rect x="${x(top, -1) - 2.5}" y="${top - 2}" width="${2 * wt + 5}" height="4.5" rx="2.2" fill="rgba(255,255,255,.85)"/>`;
  s += `<path d="M${x(top + 8, -1) + 5},${top + 8} L${x(bot - 8, -1) + 5},${bot - 8}" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>`;
  s += `<text x="50" y="84" text-anchor="middle" font-family="Anton,sans-serif" font-size="13" letter-spacing=".5" fill="#fff" opacity=".9">SIPMUNCH</text>`;
  s += `<text x="50" y="92" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="4.2" letter-spacing=".4" fill="#fff" opacity=".85">MATCHA, TEA &amp; MORE</text>`;
  return s;
}

export default function top10Shelf(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const t = spec.top10, flat = t.mode === 'flat';
  const cols = 5, rows = 2;
  const headerH = u * 14, footerH = u * 5;
  const areaTop = safe.top + headerH, areaBot = H - safe.bottom - footerH;
  const rowH = (areaBot - areaTop) / rows;
  const shelfTopH = u * 1.6, labelH = u * 8.2;                  // shelf surface depth + front edge with labels
  const cupH = rowH - shelfTopH - labelH - u * 2.2;
  const colW = (W - safe.left - safe.right) / cols;

  const C = flat
    ? { wall: '#F6EFE3', wallLight: 'none', surf: '#E7DCCB', edge: 'var(--jewel-green)', ink: 'var(--jewel-green)', rank: 'var(--honey-gold)', name: '#fff', desc: 'rgba(255,255,255,.8)' }
    : { wall: 'linear-gradient(180deg,#EEE6DD 0%,#E6DCD1 100%)', wallLight: 'radial-gradient(70% 90% at 18% 10%,rgba(255,250,240,.75),transparent 70%)', surf: 'linear-gradient(180deg,#F1E9DF,#E3D8CB)', edge: 'linear-gradient(180deg,#D9CCBD,#CDBFAE)', ink: 'var(--jewel-green)', rank: 'var(--jewel-green)', name: 'var(--deep-green)', desc: 'rgba(20,38,27,.7)' };

  const cup = (it, i, cx, baseY) => {
    if (flat) {
      const h = cupH * 1.04, w = h * 120 / 210;
      const inner = it.draw ? drawCup(it.draw, i, spec.logoLetters) : `<ellipse cx="50" cy="158" rx="36" ry="3" fill="rgba(10,61,34,.18)"/>${flatCup(it.flat, i)}`;
      return `<svg viewBox="${it.draw ? '0 0 120 210' : '0 0 100 160'}" style="position:absolute;left:${cx - w / 2}px;top:${baseY - h * (it.draw ? 197 / 210 : 159 / 160)}px;width:${w}px;height:${h}px;overflow:visible">${inner}</svg>`;
    }
    if (!it.cutout) {
      const h = cupH * 0.86, w = h * 0.7;
      return `<div style="position:absolute;left:${cx - w / 2}px;top:${baseY - h}px;width:${w}px;height:${h}px;border:${u * 0.25}px dashed rgba(10,61,34,.35);border-radius:${u}px ${u}px ${u * 2}px ${u * 2}px;display:grid;place-items:center;color:rgba(10,61,34,.5);font-weight:700;letter-spacing:.12em;font-size:${u * 1.3}px;text-transform:uppercase;text-align:center">Photo<br>needed</div>`;
    }
    const [sw, sh] = it.cup.size, [x0, y0, x1, y1] = it.cup.bbox;
    const k = cupH / (y1 - y0);
    return `<div style="position:absolute;left:${cx - (x1 - x0) * k * 0.5}px;top:${baseY - u * 0.5}px;width:${(x1 - x0) * k}px;height:${u * 1.4}px;border-radius:50%;background:radial-gradient(closest-side,rgba(60,40,20,.38),transparent);filter:blur(${u * 0.25}px)"></div>
      <img class="qa-photo" src="${it.cutout}" style="position:absolute;left:${cx - ((x0 + x1) / 2) * k}px;top:${baseY - y1 * k}px;width:${sw * k}px;height:${sh * k}px;max-width:none">`;
  };

  let shelves = '', cups = '', labels = '';
  for (let r = 0; r < rows; r++) {
    const rowTop = areaTop + r * rowH;
    const surfY = rowTop + rowH - labelH - shelfTopH;              // top of the shelf surface
    shelves += `<div style="position:absolute;left:0;right:0;top:${surfY}px;height:${shelfTopH}px;background:${C.surf}"></div>
      <div style="position:absolute;left:0;right:0;top:${surfY + shelfTopH}px;height:${labelH}px;background:${C.edge};box-shadow:0 ${u * 0.8}px ${u * 1.6}px rgba(40,25,10,.18)"></div>`;
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c, it = t.items[i]; if (!it) continue;
      const cx = safe.left + colW * (c + 0.5);
      cups += cup(it, i, cx, surfY + shelfTopH * 0.55);
      labels += `<div style="position:absolute;left:${cx - colW / 2 + u}px;width:${colW - u * 2}px;top:${surfY + shelfTopH}px;height:${labelH}px;display:flex;align-items:center;gap:${u * 1.2}px;padding-left:${u * 1}px">
        <div style="font-family:Anton,sans-serif;line-height:1;font-size:${u * 5.6}px;color:${flat ? C.rank : (i < 3 ? 'var(--munch-green)' : C.rank)};min-width:${u * 4.6}px;text-align:right">${i + 1}</div>
        <div style="min-width:0">
          <div data-fit style="font-family:Fraunces,serif;font-weight:900;line-height:1.15;padding:.04em 0;font-size:${u * 2.9}px;color:${C.name};white-space:nowrap;overflow:hidden">${esc(it.name)}</div>
          ${it.desc ? `<div style="font-weight:600;font-size:${u * 1.45}px;color:${C.desc};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.desc)}</div>` : ''}
        </div></div>`;
    }
  }

  return `
<div class="canvas" style="background:${C.wall}">
  ${C.wallLight !== 'none' ? `<div style="position:absolute;inset:0;background:${C.wallLight}"></div>` : ''}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${safe.top}px;height:${headerH - u * 2}px;display:flex;align-items:center;justify-content:space-between">
    <div style="display:flex;align-items:center;gap:${u * 2.2}px">
      ${brandIcon(spec, u * 9)}
      <div>
        <div style="font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:var(--munch-green);font-size:${u * 1.9}px">${esc(t.eyebrow)}</div>
        <div style="font-family:Fraunces,serif;font-weight:900;line-height:.95;letter-spacing:-.01em;font-size:${u * 8}px;color:${C.ink}">${esc(t.headline)}</div>
      </div>
    </div>
    <div style="text-align:right;font-weight:600;font-size:${u * 2.2}px;line-height:1.35;color:rgba(20,38,27,.75);max-width:${W * 0.4}px">${esc(t.sub)}</div>
  </div>
  ${shelves}${cups}${labels}
  ${flat ? '' : `<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,248,235,.10),transparent 40%,rgba(40,25,10,.06));pointer-events:none"></div>`}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;bottom:${safe.bottom}px;height:${footerH - u}px;display:flex;align-items:center;justify-content:center;color:var(--jewel-green);font-weight:800;letter-spacing:.08em;text-transform:uppercase;font-size:${u * 2}px">${esc(t.footer)}</div>
</div>`;
}
