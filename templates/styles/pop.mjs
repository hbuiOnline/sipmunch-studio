// POP — "cut-out cup" drink motion for Reels/Stories (9:16; also works 4:5). Built for `render.mjs --anim`.
// One drink per video. The real cup (cut out of its studio photo by tools/cutout.py) drops into the drink's
// own colour world, the layers get called out, a zoom-through cut lands on the name, and a liquid wipe
// brings up the end card. ~7.5 s, fast cuts, no audio (music is added in Instagram).
//
// spec.pop = {
//   drink: "matcha-ube",                    // preset key: colours, particles, and cup = assets/cutouts/<drink>.png
//   cup: "../path/to/cutout.png",           // optional override
//   ratio: 0.69,                            // cup width / height (printed by cutout.py) for callout lines
//   eyebrow: "Top 10 drinks",
//   hook: "Purple on top.\nGreen underneath.",          // scene 1, 2–6 words per line
//   layersTitle: "What's inside",
//   layers: [ { label: "Ube cream foam", at: .12 }, ... ],  // at = height on the cup, 0 top … 1 bottom
//   name: "Matcha Latte + Ube Foam", line: "Shizuoka matcha latte, topped with ube cream.",
//   endTitle: "One of our Top 10", cta: "North Austin · Open 10 AM",
//   still: 1,                                // scene used for the still / cover
//   palette: { … }                           // optional overrides of the preset
// }
import { esc } from '../parts.mjs';
import { dims } from './echo.mjs';

// colour worlds. bg1 = light gradient (hook, layers, end), bg2 = deep contrast (name scene)
export const DRINKS = {
  'matcha-ube':            { bg1: ['#D9C8F7', '#9F7FDB'], bg2: '#24451E', ink: '#2B1550', ink2: '#E9DCFF', hi: '#7DB24A', parts: ['#B79BEA', '#7DB24A', '#FCF8F0'], shape: 'dot' },
  'double-shizuoka':       { bg1: ['#DDEDB4', '#8DB55E'], bg2: '#14301A', ink: '#14301A', ink2: '#D9E8A6', hi: '#FCF8F0', parts: ['#5E8F3A', '#D9E8A6', '#FCF8F0'], shape: 'leaf' },
  'strawberry-matcha':     { bg1: ['#FFD0D8', '#F07A90'], bg2: '#24451E', ink: '#5A0F22', ink2: '#FFC9D3', hi: '#E23B55', parts: ['#E23B55', '#7DB24A', '#FCF8F0'], shape: 'dot' },
  'salted-oolong':         { bg1: ['#F4E4CA', '#D2A472'], bg2: '#3F2412', ink: '#3B2210', ink2: '#F6E6CC', hi: '#8A5A2E', parts: ['#2B170C', '#FCF8F0', '#C99A63'], shape: 'pearl' },
  'kumquat-sugarcane':     { bg1: ['#FFEFA6', '#FFB52E'], bg2: '#D9561A', ink: '#5A2A00', ink2: '#FFF3C4', hi: '#E66A1F', parts: ['#FF9A1F', '#FFE58A', '#FCF8F0'], shape: 'dot' },
  'salted-coffee':         { bg1: ['#F3DFC0', '#C48F57'], bg2: '#2B170C', ink: '#2B170C', ink2: '#F6E6CC', hi: '#8A5A2E', parts: ['#5A3A22', '#FCF8F0', '#C48F57'], shape: 'bean' },
  'pandan-coffee':         { bg1: ['#E4F0BC', '#98C266'], bg2: '#3B2416', ink: '#1F3A12', ink2: '#E6F2C4', hi: '#5A3A22', parts: ['#7DB24A', '#5A3A22', '#FCF8F0'], shape: 'leaf' },
  'roasted-rice':          { bg1: ['#F6E8CC', '#D9AF74'], bg2: '#4E3119', ink: '#3B2414', ink2: '#F6E6CC', hi: '#8A5A2E', parts: ['#E8C98E', '#2B170C', '#FCF8F0'], shape: 'pearl' },
  'matcha-coco-cloud':     { bg1: ['#DDF3F1', '#86CFCB'], bg2: '#1E4A2A', ink: '#11403C', ink2: '#E0F5F3', hi: '#3E8A3A', parts: ['#FCF8F0', '#C79A5E', '#7DB24A'], shape: 'flake' },
  'avocado-coconut-cloud': { bg1: ['#E8F2BE', '#A6C757'], bg2: '#2C4518', ink: '#26360F', ink2: '#EEF6C8', hi: '#5E8F3A', parts: ['#C79A5E', '#9CC46A', '#FCF8F0'], shape: 'flake' },
};

const CSS = `
.pscene{position:absolute;inset:0;overflow:visible}
.ptext{font-family:Anton,Impact,sans-serif;text-transform:uppercase;line-height:.92;letter-spacing:.005em}
.pw{display:inline-block}
@keyframes p-whipout{to{transform:translateX(-115%) skewX(-10deg);filter:blur(14px)}}
@keyframes p-whipin{from{transform:translateX(115%) skewX(-10deg);filter:blur(14px)}to{transform:none;filter:none}}
@keyframes p-zoomout{to{transform:scale(3.4);opacity:0}}
@keyframes p-zoomin{from{transform:scale(1.4);opacity:0}to{transform:none;opacity:1}}
@keyframes p-liquid{from{transform:translateY(112%)}to{transform:none}}
@keyframes p-drop{0%{transform:translateY(-150%) rotate(-16deg)}55%{transform:translateY(0) rotate(3deg) scale(1.05,.93)}72%{transform:translateY(-4%) rotate(-1.5deg) scale(.98,1.03)}86%{transform:translateY(0) rotate(.6deg) scale(1.01,.99)}100%{transform:none}}
@keyframes p-shadow{0%,40%{transform:scale(.2);opacity:0}58%{transform:scale(1.15);opacity:1}100%{transform:none;opacity:1}}
@keyframes p-bob{from{transform:translateY(0) rotate(-1.2deg)}to{transform:translateY(-2.4%) rotate(1.2deg)}}
@keyframes p-slam{0%{opacity:0;transform:scale(2.4) rotate(-7deg)}55%{opacity:1;transform:scale(.94) rotate(1deg)}100%{opacity:1;transform:none}}
@keyframes p-up{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes p-pop{0%{opacity:0;transform:scale(.2)}70%{opacity:1;transform:scale(1.08)}100%{opacity:1;transform:none}}
@keyframes p-line{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes p-spin{from{opacity:0;transform:translateX(70%) rotate(48deg) scale(.6)}to{opacity:1;transform:rotate(8deg)}}
@keyframes p-marq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes p-marqr{from{transform:translateX(-50%)}to{transform:translateX(0)}}
@keyframes p-rise{from{transform:translateY(0) rotate(0)}to{transform:translateY(-120vh) rotate(260deg)}}
@keyframes p-burst{0%{opacity:0;transform:translate(0,0) scale(.2)}15%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1) rotate(var(--r))}}
@keyframes p-twinkle{0%,100%{transform:scale(0) rotate(0)}50%{transform:scale(1) rotate(45deg)}}
.anim .pscene.in-whip{animation:p-whipin .38s cubic-bezier(.2,.8,.2,1) var(--s) both}
.anim .pscene.in-zoom{animation:p-zoomin .42s cubic-bezier(.2,.9,.3,1) var(--s) both}
.anim .pscene.in-liquid{animation:p-liquid .6s cubic-bezier(.65,0,.25,1) var(--s) both}
.anim .pscene.out-whip{animation:p-whipout .38s cubic-bezier(.7,0,.8,.3) var(--e) forwards}
.anim .pscene.out-zoom{animation:p-zoomout .4s cubic-bezier(.7,0,.9,.4) var(--e) forwards}
.anim .pscene.in-whip.out-zoom{animation:p-whipin .38s cubic-bezier(.2,.8,.2,1) var(--s) both,p-zoomout .4s cubic-bezier(.7,0,.9,.4) var(--e) forwards}
.anim .p-drop{animation:p-drop .95s cubic-bezier(.3,.6,.3,1) both;transform-origin:50% 100%}
.anim .p-shadow{animation:p-shadow .95s ease-out both}
.anim .p-bob{animation:p-bob 1.3s ease-in-out infinite alternate}
.anim .p-slam{animation:p-slam .5s cubic-bezier(.2,1.2,.4,1) both}
.anim .p-up{animation:p-up .45s cubic-bezier(.2,.8,.2,1) both}
.anim .p-pop{animation:p-pop .4s cubic-bezier(.3,1.5,.5,1) both}
.anim .p-line{animation:p-line .3s cubic-bezier(.6,0,.2,1) both;transform-origin:left}
.anim .p-spin{animation:p-spin .7s cubic-bezier(.2,1,.3,1) both}
.anim .p-marq{animation:p-marq 6s linear both}
.anim .p-marqr{animation:p-marqr 6s linear both}
.anim .p-rise{animation:p-rise linear infinite}
.anim .p-burst i{animation:p-burst 1s cubic-bezier(.1,.8,.3,1) both}
.anim .p-twinkle{animation:p-twinkle 1.1s ease-in-out infinite}
.p-twinkle{transform:scale(.8) rotate(45deg)}
`;

const rnd = (i) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };
const dl = (t) => `animation-delay:${t.toFixed(2)}s`;

// one particle in the drink's shape language
const particle = (shape, color, size) => {
  if (shape === 'leaf') return `<svg viewBox="0 0 20 34" width="${size * .6}" height="${size}"><path d="M10 0C19 9 19 25 10 34 1 25 1 9 10 0Z" fill="${color}"/><path d="M10 4V31" stroke="rgba(0,0,0,.18)" stroke-width="1.4"/></svg>`;
  if (shape === 'bean') return `<svg viewBox="0 0 24 32" width="${size * .75}" height="${size}"><ellipse cx="12" cy="16" rx="11" ry="15" fill="${color}"/><path d="M12 2C6 10 18 22 12 30" stroke="rgba(0,0,0,.35)" stroke-width="2" fill="none"/></svg>`;
  if (shape === 'pearl') return `<i style="display:block;width:${size}px;height:${size}px;border-radius:50%;background:radial-gradient(circle at 34% 30%,${color === '#2B170C' ? '#7A5236' : '#fff'} 0%,${color} 62%)"></i>`;
  if (shape === 'flake') return `<i style="display:block;width:${size * 1.3}px;height:${size * .55}px;border-radius:${size * .3}px ${size * .1}px;background:${color};transform:rotate(${(rnd(size) * 90).toFixed(0)}deg)"></i>`;
  return `<i style="display:block;width:${size}px;height:${size}px;border-radius:50%;background:${color}"></i>`;
};
const sparkle = (color, size) => `<svg viewBox="-10 -10 20 20" width="${size}" height="${size}"><path d="M0-10C1-2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z" fill="${color}"/></svg>`;

export default function pop(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const p = spec.pop;
  const c = { ...(DRINKS[p.drink] || DRINKS['double-shizuoka']), ...(p.palette || {}) };
  const ratio = p.ratio || 0.68;
  const X0 = safe.left, X1 = W - safe.right, Y0 = safe.top, Y1 = H - safe.bottom;
  const AW = X1 - X0, AH = Y1 - Y0;
  const bg1 = `radial-gradient(110% 75% at 50% 30%,${c.bg1[0]} 0%,${c.bg1[1]} 100%)`;
  const cup = (h, extra = '') => `<img src="${p.cup}" style="display:block;height:${h}px;width:auto;${extra}">`;
  const logoW = spec.logoLetters, logoG = spec.logoLettersGreen;

  // timeline: [dur, in, out]. A scene's in-transition starts while the previous one leaves.
  const plan = [
    { key: 'hook', dur: 1.55, in: '', out: 'whip' },
    { key: 'layers', dur: 2.25, in: 'whip', out: 'zoom' },
    { key: 'name', dur: 1.9, in: 'zoom', out: '' },
    { key: 'end', dur: 1.9, in: 'liquid', out: '' },
  ];
  let clock = 0;
  plan.forEach(s => { s.s = clock; clock += s.dur; s.e = clock; });
  const still = p.still ?? 1;

  // drifting particle field (loops; delays negative so the field is already full at t=0)
  const field = (n, seed, colors, alpha = .9) => Array.from({ length: n }, (_, i) => {
    const k = seed * 31 + i, size = u * (2.2 + rnd(k) * 3.6), x = rnd(k + 7) * 100, dur = 4 + rnd(k + 3) * 4;
    return `<div class="p-rise" style="position:absolute;left:${x.toFixed(1)}%;top:${(100 + rnd(k + 5) * 10).toFixed(1)}%;opacity:${alpha};animation-duration:${dur.toFixed(2)}s;animation-delay:${(-rnd(k + 9) * dur).toFixed(2)}s">${particle(c.shape, colors[i % colors.length], size)}</div>`;
  }).join('');
  const sparkles = (n, seed, color, t0) => Array.from({ length: n }, (_, i) => {
    const k = seed * 17 + i;
    return `<div class="p-twinkle" style="position:absolute;left:${(8 + rnd(k) * 84).toFixed(1)}%;top:${(18 + rnd(k + 2) * 64).toFixed(1)}%;${dl(t0 + rnd(k + 4) * .8)}">${sparkle(color, u * (3 + rnd(k + 1) * 3))}</div>`;
  }).join('');
  const burst = (x, y, t, n = 16) => `<div class="p-burst" style="position:absolute;left:${x}px;top:${y}px">${Array.from({ length: n }, (_, j) => {
    const a = (j / n) * Math.PI * 2 + rnd(j) * .4, dist = u * (22 + rnd(j + 3) * 26);
    return `<i style="position:absolute;display:block;--x:${(Math.cos(a) * dist).toFixed(0)}px;--y:${(Math.sin(a) * dist * .8).toFixed(0)}px;--r:${(rnd(j) * 300).toFixed(0)}deg;${dl(t)}">${particle(c.shape, c.parts[j % c.parts.length], u * 3.2)}</i>`;
  }).join('')}</div>`;
  const slamWords = (text, t0, step = .11) => {
    let i = 0;
    return esc(text).split('<br>').map(line => line.split(/\s+/).filter(Boolean)
      .map(w => `<span class="pw p-slam" style="${dl(t0 + step * i++)}">${w}</span>`).join(' ')).join('<br>');
  };
  // Anton is ~0.48em wide per character: size so the longest line fits the width
  const fit = (text, want, width) => Math.min(want, width / (Math.max(...text.split('\n').map(l => l.length)) * 0.44));

  const scene = (s, i) => {
    const t = s.s; let body = '', bg = bg1;
    if (s.key === 'hook') {
      const name = (p.short || p.name || '').toUpperCase();
      const row = (y, cls, op) => `<div style="position:absolute;left:0;top:${y}px;white-space:nowrap;opacity:${op}"><div class="ptext ${cls}" style="${dl(t)};font-size:${u * 22}px;color:transparent;-webkit-text-stroke:${u * .35}px ${c.ink}">${(name + ' • ').repeat(8)}</div></div>`;
      const cupH = AH * .6, hookSize = fit(p.hook, u * 13, AW);
      body = `${row(H * .3, 'p-marq', .14)}${row(H * .52, 'p-marqr', .1)}${row(H * .74, 'p-marq', .14)}
        <div style="position:absolute;inset:0;overflow:hidden">${field(10, 1, c.parts, .85)}</div>
        <div data-box="hook" style="position:absolute;left:${X0}px;width:${AW}px;top:${Y0}px;text-align:center">
          <div class="p-up" style="${dl(t + .05)};font:800 ${u * 3}px 'Plus Jakarta Sans';letter-spacing:.18em;text-transform:uppercase;color:${c.ink};opacity:.8">${esc(p.eyebrow || 'Top 10 drinks')}</div>
          <div class="ptext" style="margin-top:${u * 1.5}px;font-size:${hookSize}px;color:${c.ink}">${slamWords(p.hook, t + .55)}</div>
        </div>
        <div class="p-shadow" style="position:absolute;left:${W / 2 - cupH * ratio * .45}px;top:${Y1 - u * 4}px;width:${cupH * ratio * .9}px;height:${u * 5}px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.28),transparent);${dl(t)}"></div>
        <div style="position:absolute;left:0;right:0;top:${Y1 - cupH - u * 2}px;display:flex;justify-content:center">
          <div class="p-drop" style="${dl(t)}"><div class="p-bob" style="${dl(t + 1)}"><div data-box="hook">${cup(cupH)}</div></div></div></div>
        ${burst(W / 2, Y1 - cupH * .5, t + .5)}`;
    } else if (s.key === 'layers') {
      const cupH = AH * .6, cupW = cupH * ratio, cupX = X0 - u * 2, cupY = Y1 - cupH - u * 2;
      const pillX = cupX + cupW + u * 3, pillW = X1 + u * 4 - pillX;
      const layers = p.layers || [];
      body = `<div style="position:absolute;inset:0;overflow:hidden">${field(8, 2, c.parts, .7)}${sparkles(6, 2, '#FCF8F0', t + .3)}</div>
        <div data-box="layers" class="ptext" style="position:absolute;left:${X0}px;top:${Y0}px;width:${AW}px;font-size:${fit(p.layersTitle || "What's inside", u * 11, AW)}px;color:${c.ink}">${slamWords(p.layersTitle || "What's inside", t + .25)}</div>
        <div style="position:absolute;left:${cupX}px;top:${cupY}px"><div class="p-bob" style="${dl(t)}"><div data-box="layers">${cup(cupH)}</div></div></div>
        ${layers.map((l, j) => {
          const y = cupY + cupH * l.at, t0 = t + .45 + j * .3, x0 = cupX + cupW * .62;
          return `<div class="p-line" style="${dl(t0)};position:absolute;left:${x0}px;top:${y - u * .25}px;width:${pillX - x0 + u}px;height:${u * .5}px;background:${c.ink};border-radius:${u}px"></div>
            <div class="p-pop" style="${dl(t0)};position:absolute;left:${x0 - u * 1.2}px;top:${y - u * 1.2}px;width:${u * 2.4}px;height:${u * 2.4}px;border-radius:50%;background:${c.ink};box-shadow:0 0 0 ${u * .7}px #FCF8F0"></div>
            <div data-box="layers" class="p-pop" style="${dl(t0 + .12)};position:absolute;left:${pillX}px;top:${y - u * 4.6}px;max-width:${pillW}px;background:#FCF8F0;color:${c.ink};border-radius:${u * 2.4}px;padding:${u * 1.6}px ${u * 2.4}px;font:800 ${u * 3.4}px/1.12 'Plus Jakarta Sans';box-shadow:0 ${u * .8}px 0 ${c.ink}">${esc(l.label)}</div>`;
        }).join('')}`;
    } else if (s.key === 'name') {
      bg = c.bg2;
      const cupH = AH * .5, nameSize = fit(p.name.replace(/ \+ /, '\n+ ').replace(/ (?=\S+$)/, ' '), u * 17, AW);
      const lines = (p.nameLines || p.name).replace(/\\n/g, '\n');
      body = `<div style="position:absolute;inset:0;overflow:hidden">${field(14, 3, c.parts, .55)}${sparkles(5, 3, c.ink2, t + .5)}</div>
        <div data-box="name" style="position:absolute;left:${X0}px;top:${Y0}px;width:${AW}px">
          <div class="p-up" style="${dl(t + .1)};font:800 ${u * 3}px 'Plus Jakarta Sans';letter-spacing:.18em;text-transform:uppercase;color:${c.hi === '#FCF8F0' ? c.ink2 : c.ink2};opacity:.75">Top 10 · Sip Munch</div>
          <div class="ptext" style="margin-top:${u * 1.4}px;font-size:${Math.min(u * 17, AW / (Math.max(...lines.split('\n').map(l => l.length)) * 0.53))}px;color:#FCF8F0">${slamWords(lines, t + .2, .09)}</div>
          <div class="p-up" style="${dl(t + .75)};margin-top:${u * 3}px;max-width:${AW * .62}px;font:600 ${u * 4}px/1.35 'Plus Jakarta Sans';color:${c.ink2}">${esc(p.line)}</div>
        </div>
        <div style="position:absolute;right:${safe.right - u * 4}px;top:${Y1 - cupH + u * 4}px"><div class="p-spin" style="${dl(t + .15)}"><div class="p-bob" style="${dl(t + .9)}"><div data-box="name">${cup(cupH)}</div></div></div></div>`;
      void nameSize;
    } else {
      const cupH = AH * .44;
      body = `<svg viewBox="0 0 1000 100" preserveAspectRatio="none" style="position:absolute;left:0;top:${-u * 7}px;width:100%;height:${u * 7.2}px"><path d="M0 60C120 10 240 10 360 50S600 100 720 50 900 0 1000 40V100H0Z" fill="${c.bg1[0]}"/></svg>
        <div style="position:absolute;inset:0;overflow:hidden">${sparkles(7, 4, '#FCF8F0', t + .6)}</div>
        <div style="position:absolute;left:${X0}px;width:${AW}px;top:${Y0}px;bottom:${safe.bottom}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${u * 3.2}px;text-align:center">
          <div class="p-pop" style="${dl(t + .45)}"><div class="p-bob" style="${dl(t + .9)}"><div data-box="end">${cup(cupH)}</div></div></div>
          <img data-box="end" class="p-slam" src="${logoG}" style="${dl(t + .65)};height:${u * 13}px;width:auto;display:block">
          <div data-box="end" class="p-up" style="${dl(t + .85)};font:900 ${u * 6.4}px/1.05 Fraunces,serif;color:${c.ink}">${esc(p.endTitle || 'One of our Top 10')}</div>
          <div data-box="end" class="p-pop" style="${dl(t + 1.05)};background:${c.ink};color:#FCF8F0;font:800 ${u * 3.2}px 'Plus Jakarta Sans';letter-spacing:.06em;text-transform:uppercase;padding:${u * 1.8}px ${u * 4}px;border-radius:999px">${esc(p.cta || 'Sip Munch Cafe · North Austin')}</div>
        </div>
        ${burst(W / 2, Y0 + AH * .45, t + .5, 18)}`;
    }
    const cls = ['pscene', s.in && `in-${s.in}`, s.out && `out-${s.out}`].filter(Boolean).join(' ');
    // still: only the chosen scene shows, the others keep their layout (for QA) but stay invisible
    const vis = spec.anim ? '' : (i === still ? '' : 'visibility:hidden;');
    const next = plan[i + 1];
    return `<div class="${cls}" style="${vis}z-index:${i + 1};--s:${t.toFixed(2)}s;--e:${(next ? next.s : s.e).toFixed(2)}s;background:${bg}">${body}</div>`;
  };
  void logoW;
  return `<style>${CSS}</style><div class="canvas" style="background:${bg1};overflow:hidden">${plan.map(scene).join('')}</div>`;
}
