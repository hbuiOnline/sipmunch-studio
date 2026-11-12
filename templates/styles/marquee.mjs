// MARQUEE — movie-poster layout. Ingredient "credits" across the top, "THE <WORD>" title above the cup,
// big series title IN FRONT of the cup's lower half, italic tagline, "now showing" footer with a
// playful rating badge and a "Part I/II/III" laurel. Built for trilogies on side-by-side TVs.
// No fake reviews or star ratings: the tagline is our own voice, not attributed to critics.
import { placeCup, brandIcon, esc } from './_cup.mjs';
import { dims } from './echo.mjs';

export default function marquee(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const m = spec.marquee;
  if (fmt.orient === 'landscape') return marqueeWide(spec, fmt);
  const ink = spec.ink;
  const land = fmt.orient === 'landscape';
  const colW = W - safe.left - safe.right;
  const compact = (H - safe.top - safe.bottom) / W < 1.5;    // feed / story / square: one-line title, slim footer
  const topWords = compact ? [m.top.join(' ')] : m.top;

  // vertical rhythm (portrait-first; square/feed compress the cup)
  const creditsH = u * (compact ? 8 : 9);
  const topTitleTop = safe.top + creditsH;
  const longestTop = Math.max(...topWords.map(w => w.length));
  const topSize = Math.min(u * (compact ? 13 : 17), colW * 0.78 / (longestTop * 0.50));
  const topLines = topWords.length;
  const topBlockH = topSize * 0.88 * topLines;

  const hasPrice = fmt.showPrice && spec.price;
  const footerH = u * (hasPrice ? 12 : 8);
  const tagH = u * (compact ? 5.5 : 7);                                          // italic tagline line above the footer
  const bottomSize = Math.min(u * (compact ? 15 : 20), colW * 0.82 / (m.bottom.length * 0.47));
  const subSize = u * (compact ? 3.8 : 5);
  const bottomBlockH = bottomSize * 0.88 + subSize * 1.0;
  const bottomTitleTop = H - safe.bottom - footerH - tagH - bottomBlockH;

  // cup: top overlaps the lower ~35% of the last top-title line, bottom sits behind the big bottom title
  const [bx0, by0, bx1, by1] = spec.cup.bbox;
  const ratio = (by1 - by0) / (bx1 - bx0);
  const cupTop = topTitleTop + topBlockH - topSize * 0.88 * (m.overlap || 0.20);
  const cupBottom = bottomTitleTop + bottomSize * 0.88 * 0.70;
  let cupH = cupBottom - cupTop;
  let cupW = cupH / ratio;
  if (cupW > W * (compact ? 0.56 : 0.66)) { cupW = W * (compact ? 0.56 : 0.66); cupH = cupW * ratio; }
  const c = placeCup(spec.cup, fmt, { cupW, cx: W / 2, bottom: cupBottom });

  const credit = ([light, bold], align) => `<div style="text-align:${align};text-transform:uppercase;line-height:1.15;font-size:${u * 2.7}px;color:${ink};letter-spacing:.02em">
      <div style="font-weight:400">${esc(light)}</div><div style="font-weight:800">${esc(bold)}</div></div>`;
  const price = fmt.showPrice && spec.price ? ` · $${esc(spec.price)}` : '';

  return `
<div class="canvas" style="background:${spec.cup.bg}">
  ${c.photo()}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${safe.top}px;display:flex;justify-content:space-between;align-items:flex-start">
    ${credit(m.credits[0], 'left')}${credit(m.credits[1], 'center')}${credit(m.credits[2], 'right')}
  </div>
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${topTitleTop}px;text-align:center">
    ${topWords.map(w => `<div style="font-family:Anton,sans-serif;text-transform:uppercase;line-height:.88;font-size:${topSize}px;color:${ink}">${esc(w)}</div>`).join('')}
  </div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:${H - bottomTitleTop - bottomSize * 0.3}px;background:linear-gradient(180deg,transparent 0,${spec.cup.bg} ${u * 9}px)"></div>
  ${c.cutout(`0 ${u * 0.5}px ${u}px rgba(0,0,0,.12)`)}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${bottomTitleTop}px;text-align:center">
    <div style="font-family:Anton,sans-serif;text-transform:uppercase;line-height:.88;font-size:${bottomSize}px;color:${ink}">${esc(m.bottom)}</div>
    <div style="font-family:Anton,sans-serif;text-transform:uppercase;line-height:1;font-size:${subSize}px;color:${ink};margin-top:${u * 0.6}px">${esc(m.sub)}</div>
    <div style="font-family:Fraunces,serif;font-style:italic;font-size:${u * 3.8}px;line-height:1.2;color:${ink};margin-top:${u * 1.8}px">“${esc(m.tagline)}”</div>
  </div>
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;bottom:${safe.bottom}px;display:flex;justify-content:space-between;align-items:center;gap:${u * 2.5}px;color:${ink}">
    <div style="display:flex;align-items:center;gap:${u}px;flex:none;white-space:nowrap;border:${u * 0.25}px solid ${ink};padding:${u * 0.5}px ${u}px;font-weight:800;font-size:${u * 2}px;text-transform:uppercase;letter-spacing:.06em">
      <span style="font-family:Anton,sans-serif;font-size:${u * 3.6}px;line-height:1">S</span><span style="line-height:1.15">Rated S<br><span style="font-weight:500">Sip approved</span></span>
    </div>
    <div style="text-align:center;flex:1">
      <div style="font-weight:800;font-size:${u * 2.1}px;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap">Now showing at Sip Munch</div>
      ${hasPrice ? `<div style="font-family:Anton,sans-serif;font-size:${u * 6}px;line-height:1;margin-top:${u * 0.8}px">$${esc(spec.price)}</div>` : ''}
    </div>
    <div style="display:flex;align-items:center;gap:${u * 1.5}px;flex:none">
      <div style="display:${compact ? 'none' : 'block'};text-align:center;font-family:Fraunces,serif;line-height:1.05;font-size:${u * 1.8}px;text-transform:uppercase;letter-spacing:.08em">
        Shizuoka<br>Series<br><b style="font-size:${u * 2}px;white-space:nowrap">${esc(m.badge || ("Part " + m.part))}</b>
      </div>
      ${brandIcon(spec, u * 8)}
    </div>
  </div>
</div>`;
}

// Wide screens (side TVs, 16:9, Google Business 4:3): the movie-poster text block on the left, cup on the right.
function marqueeWide(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const m = spec.marquee, ink = spec.ink;
  const colL = safe.left, colW = W * 0.50 - safe.left;
  const cx = colL + colW / 2;
  const [bx0, by0, bx1, by1] = spec.cup.bbox;
  const ratio = (by1 - by0) / (bx1 - bx0);
  const cupH = (H - safe.top - safe.bottom) * 0.92;
  const c = placeCup(spec.cup, fmt, { cupW: cupH / ratio, cx: W * 0.74, bottom: H - safe.bottom - u * 1 });
  const credit = ([light, bold]) => `<div style="text-align:center;text-transform:uppercase;line-height:1.15;font-size:${u * 2.4}px;color:${ink}">
      <div style="font-weight:400">${esc(light)}</div><div style="font-weight:800">${esc(bold)}</div></div>`;
  const title = m.top.join(' ');
  const topSize = Math.min(u * 12, colW * 0.92 / (title.length * 0.47));
  const botSize = Math.min(u * 15, colW * 0.92 / (m.bottom.length * 0.47));
  return `
<div class="canvas" style="background:${spec.cup.bg}">
  ${c.photo()}
  ${c.cutout(`0 ${u * 0.5}px ${u}px rgba(0,0,0,.12)`)}
  <div style="position:absolute;left:${colL}px;width:${colW}px;top:${safe.top}px;bottom:${safe.bottom}px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;color:${ink}">
    <div style="display:flex;width:100%;justify-content:space-between">${m.credits.map(credit).join('')}</div>
    <div>
      <div style="font-family:Anton,sans-serif;text-transform:uppercase;line-height:.9;font-size:${topSize}px">${esc(title)}</div>
      <div style="font-family:Anton,sans-serif;text-transform:uppercase;line-height:.9;font-size:${botSize}px;margin-top:${u * 1.2}px">${esc(m.bottom)}</div>
      <div style="font-family:Anton,sans-serif;text-transform:uppercase;font-size:${u * 4.2}px;margin-top:${u * 1}px">${esc(m.sub)}</div>
      <div style="font-family:Fraunces,serif;font-style:italic;font-size:${u * 3.4}px;margin-top:${u * 2}px">“${esc(m.tagline)}”</div>
    </div>
    <div style="display:flex;width:100%;justify-content:space-between;align-items:center">
      <div style="display:flex;align-items:center;gap:${u}px;white-space:nowrap;border:${u * 0.22}px solid ${ink};padding:${u * 0.5}px ${u}px;font-weight:800;font-size:${u * 1.8}px;text-transform:uppercase;letter-spacing:.06em">
        <span style="font-family:Anton,sans-serif;font-size:${u * 3.2}px;line-height:1">S</span><span style="line-height:1.15;text-align:left">Rated S<br><span style="font-weight:500">Sip approved</span></span></div>
      <div style="font-weight:800;font-size:${u * 2}px;letter-spacing:.12em;text-transform:uppercase">Now showing</div>
      <div style="display:flex;align-items:center;gap:${u * 1.2}px">
        <div style="font-family:Fraunces,serif;line-height:1.05;font-size:${u * 1.6}px;text-transform:uppercase;letter-spacing:.08em">Shizuoka<br>Series<br><b>${esc(m.badge || ("Part " + m.part))}</b></div>
        ${brandIcon(spec, u * 7)}
      </div>
    </div>
  </div>
</div>`;
}
