// Illustrated Sip Munch cup (semi-flat, TV-readable). viewBox 0 0 120 210, cup base centre at (60, 196).
// d = {
//   layers: [{ c:'#hex', h:0..1, edge:'flat'|'wave'|'marble' }]   top -> bottom, h = share of the liquid height
//   dome:   { c:'#hex', c2:'#hex', h:px, toppings:[{ type:'dust'|'flakes'|'crumbs'|'drizzle', c:'#hex' }] }  foam above the rim
//   cream:  { c:'#hex', h:0..1 }    a foam/cream band inside the cup at the top (no dome)
//   ice: true, boba:{ c:'#hex' }, jelly:{ c:'#hex', n }, stripes:{ c:'#hex' }, fruit:{ type:'kumquat'|'lychee'|'lime'|'strawberry' }
// }
let rnd;
const seeded = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296;

export function drawCup(d, id, logoHref) {
  rnd = seeded(id * 7919 + 17);
  const RIM = 46, BASE = 194, RT = 47, RB = 35;               // rim y, base y, half widths
  const xL = (y) => 60 - (RT + (RB - RT) * (y - RIM) / (BASE - RIM));
  const xR = (y) => 120 - xL(y);
  const fillTop = RIM + 5, H = BASE - fillTop;
  const P = `p${id}`;
  const body = `M${xL(RIM)},${RIM} L${xL(BASE)},${BASE} Q60,${BASE + 7} ${xR(BASE)},${BASE} L${xR(RIM)},${RIM} Z`;
  const defs = [];
  let g = '';

  const band = (y0, y1, fill, edge, k) => {
    // band from boundary y0 (shaped by edge) down to y1
    const l = xL(y0) - 4, r = xR(y0) + 4;
    let top;
    if (edge === 'wave') top = `M${l},${y0} C${l + 25},${y0 - 6} ${l + 45},${y0 + 7} 60,${y0} S${r - 15},${y0 - 5} ${r},${y0 + 2}`;
    else top = `M${l},${y0} L${r},${y0}`;
    return `<path d="${top} L${xR(y1) + 4},${y1} L${xL(y1) - 4},${y1} Z" fill="${fill}"/>`;
  };
  const vgrad = (L, i) => { defs.push(`<linearGradient id="${P}v${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.c}" stop-opacity=".94"/><stop offset="1" stop-color="${L.c2 || L.c}"/></linearGradient>`); return `url(#${P}v${i})`; };

  // liquid layers
  let y = fillTop;
  const layers = d.layers || [];
  const tops = [];
  layers.forEach((L, i) => { tops.push(y); y += L.h * H; });
  layers.forEach((L, i) => {
    g += band(tops[i], BASE + 8, vgrad(L, i), i === 0 ? 'flat' : L.edge);
    if (i > 0 && L.edge === 'marble') {           // soft swirls of the upper colour sinking into this one
      defs.push(`<filter id="${P}b${i}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>`);
      const y0 = tops[i];
      const up = layers[i - 1].c;
      let rib = '';
      for (let k = 0; k < 5; k++) {
        const yy = y0 - 6 + k * 9 + rnd() * 6, x0 = xL(yy) - 2, x1 = xR(yy) + 2, w = 7 - k * 1.1;
        rib += `<path d="M${x0},${yy} C${x0 + 20 + rnd() * 10},${yy + 10 - rnd() * 16} ${60 + rnd() * 10},${yy - 8 + rnd() * 16} ${x1},${yy + (rnd() - .5) * 10}" stroke="${up}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${0.9 - k * 0.15}"/>`;
      }
      for (let k = 0; k < 6; k++) { const yy = y0 + 8 + rnd() * 34, xx = xL(yy) + 6 + rnd() * (xR(yy) - xL(yy) - 12);
        rib += `<ellipse cx="${xx}" cy="${yy}" rx="${3 + rnd() * 5}" ry="${1.5 + rnd() * 2.5}" fill="${up}" opacity="${0.4 + rnd() * 0.4}"/>`; }
      g += `<g filter="url(#${P}b${i})">${rib}</g>`;
    }
  });
  if (d.cream) g += band(fillTop, fillTop + d.cream.h * H, d.cream.c, 'flat') + band(fillTop + d.cream.h * H - 3, fillTop + d.cream.h * H + 4, d.cream.c, 'wave');

  // tiger stripes: brown sugar syrup streaks down the inside wall
  if (d.stripes) {
    defs.push(`<filter id="${P}ts" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="1.8"/></filter>`);
    let st = '';
    for (let i = 0; i < 6; i++) {
      const x0 = 14 + i * 17 + rnd() * 6, yy = fillTop + rnd() * 10, sw = 5 + rnd() * 5, dx = 14 + rnd() * 10;
      st += `<path d="M${x0},${yy} C${x0 + dx},${yy + 30} ${x0 - dx},${yy + 75} ${x0 + dx * 0.6},${BASE - 26}" stroke="${d.stripes.c}" stroke-width="${sw}" fill="none" stroke-linecap="round" opacity="${0.5 + rnd() * 0.35}"/>`;
      st += `<path d="M${x0 + 6},${yy + 20} C${x0 + dx + 4},${yy + 50} ${x0 - dx + 8},${yy + 90} ${x0 + 4},${BASE - 30}" stroke="${d.stripes.c}" stroke-width="${sw * 0.4}" fill="none" stroke-linecap="round" opacity=".35"/>`;
    }
    defs.push(`<linearGradient id="${P}tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.stripes.c}" stop-opacity="0"/><stop offset="1" stop-color="${d.stripes.c}" stop-opacity=".55"/></linearGradient>`);
    g += `<g filter="url(#${P}ts)">${st}</g><rect x="0" y="${BASE - 60}" width="120" height="70" fill="url(#${P}tg)"/>`;
  }
  // ice
  if (d.ice) [[42, 0.30, -12], [70, 0.36, 14], [52, 0.52, 5], [78, 0.58, -20], [38, 0.66, 25]].forEach(([cx, f, rot]) => {
    const cy = fillTop + f * H; if (cy > BASE - (d.boba ? 34 : 18)) return;
    g += `<g transform="rotate(${rot} ${cx} ${cy})"><rect x="${cx - 9}" y="${cy - 9}" width="18" height="18" rx="4" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".32" stroke-width="1"/><path d="M${cx - 6},${cy - 5} L${cx + 3},${cy - 6}" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/></g>`;
  });
  // fruit slices
  if (d.fruit) [[40, 0.45], [74, 0.68], [55, 0.82]].forEach(([cx, f], i) => {
    const cy = fillTop + f * H, r = 8.5;
    const F = { kumquat: ['#F6A21E', '#FFD27A'], lime: ['#7DBB3A', '#D7EE9A'], lychee: ['#F7F3EA', '#FFFFFF'], strawberry: ['#E23B4E', '#F9A2AC'] }[d.fruit.type] || ['#F6A21E', '#FFD27A'];
    g += `<g opacity=".95"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${F[0]}"/><circle cx="${cx}" cy="${cy}" r="${r - 2}" fill="${F[1]}"/>` +
      (d.fruit.type === 'lychee' ? '' : [0, 60, 120, 180, 240, 300].map(a => `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a * Math.PI / 180) * (r - 2.5)}" y2="${cy + Math.sin(a * Math.PI / 180) * (r - 2.5)}" stroke="${F[0]}" stroke-width=".9"/>`).join('')) + `</g>`;
  });
  // jelly cubes
  if (d.jelly) for (let i = 0; i < (d.jelly.n || 9); i++) {
    const cx = 28 + rnd() * 64, cy = BASE - 10 - rnd() * 34, s = 7 + rnd() * 3;
    if (cx < xL(cy) + 5 || cx > xR(cy) - 5) continue;
    g += `<g transform="rotate(${rnd() * 60} ${cx} ${cy})"><rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="1.6" fill="${d.jelly.c}" fill-opacity=".85"/><rect x="${cx - s / 2 + 1.2}" y="${cy - s / 2 + 1.2}" width="${s * 0.35}" height="${s * 0.2}" fill="#fff" opacity=".6"/></g>`;
  }
  // boba pearls, glossy
  if (d.boba) {
    defs.push(`<radialGradient id="${P}bo" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${d.boba.hi || '#8a5a3a'}"/><stop offset=".55" stop-color="${d.boba.c}"/><stop offset="1" stop-color="#140904"/></radialGradient>`);
    const pts = [];
    for (let row = 0; row < 3; row++) for (let k = 0; k < 8; k++) {
      const yy = BASE - 7 - row * 9.5 - rnd() * 2, xx = xL(yy) + 7 + k * ((xR(yy) - xL(yy) - 14) / 7) + (row % 2) * 4 + (rnd() - .5) * 3;
      if (xx < xR(yy) - 6 && !(row === 2 && rnd() < 0.35)) pts.push([xx, yy]);
    }
    pts.forEach(([xx, yy]) => g += `<circle cx="${xx}" cy="${yy}" r="5.4" fill="url(#${P}bo)"/>`);
  }
  // cylinder shading + glossy wall
  defs.push(`<linearGradient id="${P}sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".34" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>`);
  defs.push(`<clipPath id="${P}c"><path d="${body}"/></clipPath>`);

  // dome of foam above the rim
  let dome = '';
  if (d.dome) {
    const h = d.dome.h || 24, l = xL(RIM) + 1, r = xR(RIM) - 1;
    defs.push(`<radialGradient id="${P}dm" cx=".42" cy=".15" r="1"><stop offset="0" stop-color="${d.dome.c2 || d.dome.c}"/><stop offset=".55" stop-color="${d.dome.c}"/><stop offset="1" stop-color="${d.dome.c3 || d.dome.c}"/></radialGradient>`);
    defs.push(`<linearGradient id="${P}fi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.dome.c}"/><stop offset="1" stop-color="${d.dome.c3 || d.dome.c}"/></linearGradient>`);
    dome += `<path d="M${l - 2},${RIM + 3} C${l - 4},${RIM - h * 0.55} ${l + 8},${RIM - h} 60,${RIM - h} S${r + 4},${RIM - h * 0.55} ${r + 2},${RIM + 3} Q60,${RIM + 7} ${l - 2},${RIM + 3} Z" fill="url(#${P}dm)"/>`;
    const fb = fillTop + (d.dome.inside || 0.14) * H;
    let bub = '';
    for (let i = 0; i < 18; i++) { const yy = RIM + 2 + rnd() * (fb - RIM - 4), xx = xL(yy) + 3 + rnd() * (xR(yy) - xL(yy) - 6); bub += `<circle cx="${xx}" cy="${yy}" r="${0.5 + rnd() * 0.9}" fill="#fff" opacity=".35"/>`; }
    dome += `<g clip-path="url(#${P}c)"><path d="M0,${RIM - 2} H120 V${fb} C100,${fb + 5} 92,${fb - 3} 80,${fb + 3} S58,${fb - 2} 46,${fb + 4} S22,${fb - 2} 0,${fb + 2} Z" fill="url(#${P}fi)"/>${bub}<rect x="0" y="0" width="120" height="210" fill="url(#${P}sh)"/></g>`;
    for (const tp of d.dome.toppings || []) {
      const n = tp.n || (tp.type === 'dust' ? 90 : tp.type === 'flakes' ? 14 : 22);
      for (let i = 0; i < n; i++) {
        const a = (tp.from ?? 0) + rnd() * ((tp.to ?? 1) - (tp.from ?? 0)), xx = l + 6 + a * (r - l - 12), top = RIM - h * Math.sqrt(Math.max(0, 1 - Math.pow((xx - 60) / (r - l) * 2, 2))) * 0.95;
        const yy = top + 2 + rnd() * (RIM + 2 - top - 2) * (tp.type === 'dust' ? 0.5 : 0.75);
        if (tp.type === 'dust') dome += `<circle cx="${xx}" cy="${yy}" r="${0.5 + rnd() * 0.7}" fill="${tp.c}" opacity=".8"/>`;
        else if (tp.type === 'flakes') dome += `<path d="M${xx - 3.5},${yy} q3.5,-2.5 7,0 q-3.5,1.5 -7,0" fill="${tp.c}" transform="rotate(${rnd() * 70 - 35} ${xx} ${yy})"/>`;
        else if (tp.type === 'crumbs') dome += `<rect x="${xx}" y="${yy}" width="${2 + rnd() * 2.4}" height="${1.6 + rnd() * 1.4}" rx=".5" fill="${tp.c}" transform="rotate(${rnd() * 90} ${xx} ${yy})"/>`;
      }
      if (tp.type === 'drizzle') dome += `<path d="M${l + 8},${RIM - h * 0.4} C40,${RIM - h * 1.1} 55,${RIM + 1} 70,${RIM - h * 0.9} S95,${RIM - h * 0.2} ${r - 8},${RIM - h * 0.5}" stroke="${tp.c}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    }
  }

  // condensation droplets
  let drops = '';
  for (let i = 0; i < 26; i++) { const yy = fillTop + 10 + rnd() * (H - 20), xx = xL(yy) + 3 + rnd() * (xR(yy) - xL(yy) - 6);
    drops += `<ellipse cx="${xx}" cy="${yy}" rx="${0.6 + rnd() * 0.8}" ry="${0.9 + rnd() * 1.1}" fill="#fff" opacity="${0.25 + rnd() * 0.3}"/>`; }

  const logo = logoHref ? `<image href="${logoHref}" x="22" y="${fillTop + H * 0.33}" width="76" height="${76 * 2452 / 3432}" opacity=".93"/>` : '';
  return `<defs>${defs.join('')}</defs>
    <ellipse cx="60" cy="${BASE + 4}" rx="44" ry="5" fill="#3a2614" opacity=".22"/>
    <g clip-path="url(#${P}c)">
      <rect x="0" y="${RIM - 10}" width="120" height="${BASE}" fill="#fff" opacity=".18"/>
      ${g}
      ${logo}
      <rect x="0" y="0" width="120" height="210" fill="url(#${P}sh)"/>
      ${drops}
    </g>
    <path d="${body}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.3"/>
    <path d="M${xL(RIM + 12) + 6},${RIM + 12} L${xL(BASE - 14) + 6},${BASE - 14}" stroke="#fff" stroke-width="3.2" stroke-opacity=".45" stroke-linecap="round"/>
    <path d="M${xR(RIM + 30) - 7},${RIM + 30} L${xR(RIM + 70) - 7},${RIM + 70}" stroke="#fff" stroke-width="1.6" stroke-opacity=".3" stroke-linecap="round"/>
    ${dome}
    ${d.dome ? `<path d="M${60 - RT - 1.5},${RIM} A${RT + 1.5},3.6 0 0 0 ${60 + RT + 1.5},${RIM}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.2"/>` : `<ellipse cx="60" cy="${RIM}" rx="${RT + 1.5}" ry="3.2" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2.2"/>`}`;
}
