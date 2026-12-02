// REEL — multi-scene motion graphic (9:16 Reels/Stories, also 4:5). Built for `render.mjs --anim`.
// Structure that wins on Reels: a 1-second HOOK, the MESSAGE in 1–3 beats, then an END CARD (logo + CTA).
// spec.reel = {
//   theme: "green" | "gold" | "paper" | "matcha",
//   boba: true,                      // falling boba pearls in the background
//   still: 1,                        // which scene is used for the still/cover image (0-based)
//   scenes: [
//     { type: "hook", eyebrow, text, dur: 1.8 },
//     { type: "list", title, items: ["Skip the lines", ...], dur: 3.2 },
//     { type: "photo", image, eyebrow, name, line, badge, focus, cropBottom, dur: 3.2 },
//     { type: "giftcard", title, line, dur: 2.8 },
//     { type: "notice", eyebrow, text, line, dur: 2.6 },
//     { type: "end", text, cta, foot, dur: 2.2 }
//   ]
// }
// Scene timing is absolute: each scene wipes in at its start and wipes out at its end. Animation
// delays inside a scene are offset by the scene start, so the pieces land in order.
import { esc } from '../parts.mjs';
import { dims } from './echo.mjs';
import { theme, ANIM_CSS } from './_social.mjs';

const REEL_CSS = `
.scene{position:absolute;inset:0}
.anim .scene{animation:sc-in .45s cubic-bezier(.7,0,.2,1) var(--s) both, sc-out .35s cubic-bezier(.7,0,.3,1) var(--e) forwards}
.anim .scene.first{animation:sc-out .35s cubic-bezier(.7,0,.3,1) var(--e) forwards}
.anim .scene.last{animation:sc-in .45s cubic-bezier(.7,0,.2,1) var(--s) both}
@keyframes sc-in{from{clip-path:circle(0% at 50% 55%)}to{clip-path:circle(150% at 50% 55%)}}
@keyframes sc-out{from{opacity:1;transform:none}to{opacity:0;transform:scale(1.06)}}
.anim .r-punch{animation:r-punch .55s cubic-bezier(.2,1.5,.4,1) both}
.anim .r-slide{animation:r-slide .5s cubic-bezier(.2,.9,.25,1) both}
.anim .r-tick path{stroke-dasharray:60;animation:r-tick .35s ease-out both}
.anim .r-tick{animation:r-pop .3s cubic-bezier(.3,1.6,.5,1) both}
.anim .r-card{animation:r-card .9s cubic-bezier(.2,1.1,.3,1) both}
.anim .r-float{animation:r-float 2.4s ease-in-out infinite alternate}
.anim .r-zoom{animation:r-zoom 4s ease-out both}
.anim .r-pearl{animation:r-fall linear infinite}
.anim .r-burst i{animation:r-burst .9s cubic-bezier(.1,.8,.3,1) both}
.anim .r-mark{animation:r-mark .5s cubic-bezier(.6,0,.2,1) both;transform-origin:left}
@keyframes r-punch{0%{opacity:0;transform:scale(1.9) rotate(-4deg)}60%{opacity:1}100%{opacity:1;transform:none}}
@keyframes r-slide{from{opacity:0;transform:translateX(-14%)}to{opacity:1;transform:none}}
@keyframes r-tick{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}
@keyframes r-pop{from{transform:scale(0)}to{transform:scale(1)}}
@keyframes r-card{0%{opacity:0;transform:perspective(1400px) rotateY(-75deg) translateY(25%) scale(.7)}100%{opacity:1;transform:perspective(1400px) rotateY(-12deg) rotateZ(-6deg)}}
@keyframes r-float{from{transform:translateY(0)}to{transform:translateY(-3%)}}
@keyframes r-zoom{from{transform:scale(1.12)}to{transform:scale(1)}}
@keyframes r-fall{from{transform:translateY(-12vh)}to{transform:translateY(115vh)}}
@keyframes r-burst{0%{opacity:0;transform:translate(0,0) scale(.2)}20%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1) rotate(var(--r))}}
@keyframes r-mark{from{transform:scaleX(0)}to{transform:scaleX(1)}}
`;

const d = (t) => `animation-delay:${t.toFixed(2)}s`;


// largest font size (px) at which the text fits the content width: short lines stay on one line,
// longer ones are sized so their longest word fits.
const fitSize = (text, want, width) => {
  const chars = text.length <= 16 ? text.length : Math.max(...text.split(/\s+/).map(w => w.length));
  return Math.min(want, width / (chars * 0.64));
};

// deterministic pseudo-random so every render is identical
const rnd = (i) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };

export default function reel(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const r = spec.reel, t = theme(r.theme);
  const tall = fmt.orient === 'portrait' && H / W > 1.6;
  const k = tall ? 1.3 : 1;
  const CW = W - safe.left - safe.right;
  let clock = 0;
  const scenes = r.scenes.map(s => { const sc = { ...s, s: clock, e: clock + s.dur }; clock += s.dur; return sc; });
  const stillIdx = r.still ?? scenes.length - 1;
  const light = t.logo !== 'white';
  const btnBg = light ? '#0A3D22' : '#FBB861', btnInk = light ? '#FCF8F0' : '#0A3D22';
  const logoW = spec.logoLetters, logoG = spec.logoLettersGreen;
  const logo = (h, light = t.logo === 'white') => `<img src="${light ? logoW : logoG}" style="height:${h}px;width:auto;display:block">`;
  const box = (inner, extra = '') => `<div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${safe.top}px;bottom:${safe.bottom}px;display:flex;flex-direction:column;${extra}">${inner}</div>`;
  const eyebrow = (txt, at) => txt ? `<div class="r-slide" style="${d(at)};font-weight:800;letter-spacing:.18em;text-transform:uppercase;font-size:${u * 3 * k}px;color:${t.eyebrow || t.accent}">${esc(txt)}</div>` : '';

  const pearls = r.boba ? Array.from({ length: 16 }, (_, i) => {
    const size = u * (2.2 + rnd(i) * 2.6), x = rnd(i + 50) * 100, dur = 3.2 + rnd(i + 90) * 2.8, delay = -rnd(i + 130) * dur;
    return `<i class="r-pearl" style="position:absolute;top:0;left:${x}%;width:${size}px;height:${size}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7A5236,#2B170C 70%);opacity:${t.logo === 'white' ? .35 : .22};animation-duration:${dur.toFixed(2)}s;animation-delay:${delay.toFixed(2)}s"></i>`;
  }).join('') : '';

  const scene = (s, i) => {
    const quick = s.dur < 1.6 ? 0.35 : 1;           // fast montage scenes land their text early
    const at = (x) => s.s + x * quick;
    let body = '';
    if (s.type === 'hook') {
      body = box(`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:${u * 3}px">
        ${eyebrow(s.eyebrow, at(.15))}
        <div class="r-punch" style="${d(at(.3))};font-family:Fraunces,serif;font-weight:900;line-height:.98;letter-spacing:-.02em;font-size:${fitSize(s.text, u * (s.text.length < 18 ? 20 : 15) * k, CW)}px">${esc(s.text)}</div>
        <div class="r-mark" style="${d(at(.8))};height:${u * 1.2}px;width:${u * 30}px;background:${t.accent};border-radius:99px"></div></div>`);
    } else if (s.type === 'list') {
      const step = Math.min(.55, (s.dur - 1) / s.items.length);
      body = box(`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:${u * 3.4 * k}px">
        ${s.title ? `<div class="r-slide" style="${d(at(.15))};font-family:Fraunces,serif;font-weight:900;font-size:${u * 7 * k}px;line-height:1">${esc(s.title)}</div>` : ''}
        ${s.items.map((it, j) => `<div style="display:flex;align-items:center;gap:${u * 3}px">
          <svg class="r-tick" style="${d(at(.45 + step * j))};flex:none;width:${u * 10 * k}px;height:${u * 10 * k}px" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="${btnBg}"/><path d="M11 21l6 6 12-14" fill="none" stroke="${btnInk}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" style="${d(at(.55 + step * j))}"/></svg>
          <div class="r-slide" style="${d(at(.45 + step * j))};font-family:Fraunces,serif;font-weight:900;line-height:1.05;font-size:${u * 8 * k}px">${esc(it)}</div></div>`).join('')}
      </div>`);
    } else if (s.type === 'photo') {
      const crop = s.cropBottom ?? 0.05;
      body = `<div style="position:absolute;inset:0;overflow:hidden"><img class="r-zoom" src="${s.image}" style="${d(at(0))};position:absolute;left:0;top:0;width:100%;height:${100 / (1 - crop)}%;object-fit:cover;object-position:${s.focus || '50% 40%'}"></div>
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,61,34,0) 38%,rgba(10,61,34,.85) 60%,rgba(10,61,34,.96) 80%)"></div>
        ${s.badge ? `<div class="r-tick" style="${d(at(.9))};position:absolute;right:${safe.right}px;top:${safe.top + u * 4}px;width:${u * 22}px;height:${u * 22}px;border-radius:50%;background:#FBB861;color:#0A3D22;display:grid;place-items:center;text-align:center;font-weight:800;font-size:${u * 3.2}px;line-height:1.1;text-transform:uppercase;letter-spacing:.04em;transform:rotate(-10deg)">${esc(s.badge)}</div>` : ''}
        ${box(`<div style="flex:1"></div>${s.eyebrow ? `<div class="r-slide" style="${d(at(.4))};font-weight:800;letter-spacing:.18em;text-transform:uppercase;font-size:${u * 3 * k}px;color:#FBB861">${esc(s.eyebrow)}</div>` : ''}
          <div class="r-punch" style="${d(at(.55))};margin-top:${u * 1.5}px;font-family:Fraunces,serif;font-weight:900;line-height:1;font-size:${fitSize(s.name, u * 8 * k, CW)}px;color:#FCF8F0">${esc(s.name)}</div>
          ${s.line ? `<div class="r-slide" style="${d(at(1.1))};margin-top:${u * 2.5}px;font-weight:600;font-size:${u * 3.6 * k}px;line-height:1.35;color:rgba(252,248,240,.85)">${esc(s.line)}</div>` : ''}`)}`;
    } else if (s.type === 'giftcard') {
      const cw = W * .72, ch = cw * .62;
      body = box(`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:${u * 6}px;text-align:center">
        <div class="r-float" style="${d(at(1))}"><div class="r-card" style="${d(at(.1))};position:relative;width:${cw}px;height:${ch}px;border-radius:${u * 3.5}px;background:linear-gradient(135deg,#127A44,#0A3D22);box-shadow:0 ${u * 3}px ${u * 8}px rgba(0,0,0,.35);overflow:hidden">
          <div style="position:absolute;left:${cw * .62}px;top:0;bottom:0;width:${u * 5}px;background:linear-gradient(90deg,#F4A440,#FCCB86,#F4A440)"></div>
          <div style="position:absolute;left:0;right:0;top:${ch * .58}px;height:${u * 5}px;background:linear-gradient(180deg,#F4A440,#FCCB86,#F4A440)"></div>
          <div style="position:absolute;left:${u * 5}px;top:${u * 5}px">${logo(u * 9, true)}</div>
          <div style="position:absolute;left:${u * 5}px;bottom:${u * 4.5}px;font-weight:800;letter-spacing:.2em;font-size:${u * 3}px;color:#FCF8F0">GIFT CARD</div>
        </div></div>
        <div class="r-punch" style="${d(at(.7))};font-family:Fraunces,serif;font-weight:900;line-height:1;font-size:${u * 10 * k}px">${esc(s.title)}</div>
        ${s.line ? `<div class="r-slide" style="${d(at(1.1))};font-weight:700;font-size:${u * 3.8 * k}px;line-height:1.35;color:${t.soft}">${esc(s.line)}</div>` : ''}
      </div>`);
    } else if (s.type === 'notice') {
      body = box(`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:${u * 3.5}px">
        ${eyebrow(s.eyebrow, at(.15))}
        <div class="r-punch" style="${d(at(.3))};font-family:Fraunces,serif;font-weight:900;line-height:1;font-size:${fitSize(s.text, u * 11 * k, CW)}px">${esc(s.text)}</div>
        ${s.line ? `<div class="r-slide" style="${d(at(.8))};font-weight:700;font-size:${u * 4 * k}px;line-height:1.35;color:${t.soft}">${esc(s.line)}</div>` : ''}</div>`);
    } else if (s.type === 'end') {
      const burst = Array.from({ length: 18 }, (_, j) => {
        const a = (j / 18) * Math.PI * 2, dist = u * (22 + rnd(j + 7) * 16);
        return `<i style="position:absolute;left:50%;top:42%;width:${u * 1.8}px;height:${u * 1.8}px;border-radius:${j % 2 ? '50%' : '2px'};background:${j % 3 ? t.accent : (t.logo === 'white' ? '#FCF8F0' : '#0B8643')};--x:${(Math.cos(a) * dist).toFixed(0)}px;--y:${(Math.sin(a) * dist).toFixed(0)}px;--r:${(rnd(j) * 360).toFixed(0)}deg;${d(at(.35))}"></i>`;
      }).join('');
      body = `<div class="r-burst" style="position:absolute;inset:0">${burst}</div>` + box(`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:${u * 4}px;text-align:center">
        <div class="r-punch" style="${d(at(.2))}">${logo(u * 22 * (tall ? 1.1 : 1))}</div>
        ${s.text ? `<div class="r-slide" style="${d(at(.6))};font-family:Fraunces,serif;font-weight:900;line-height:1.05;font-size:${u * 7 * k}px">${esc(s.text)}</div>` : ''}
        ${s.cta ? `<div class="r-tick" style="${d(at(.9))};background:${btnBg};color:${btnInk};font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:${u * 3.4 * k}px;padding:${u * 2.2}px ${u * 4.6}px;border-radius:999px">${esc(s.cta)}</div>` : ''}
        <div class="r-slide" style="${d(at(1.1))};font-weight:700;font-size:${u * 3 * k}px;color:${t.soft}">${esc(s.foot || '📍 Sip Munch Cafe · North Austin')}</div></div>`);
    }
    const cls = `scene${i === 0 ? ' first' : ''}${i === scenes.length - 1 ? ' last' : ''}`;
    // static render (no --anim): only the chosen still scene is shown
    const hide = spec.anim ? '' : (i === stillIdx ? '' : 'display:none;');
    const bg = s.type === 'photo' ? '#0A3D22' : t.bg;
    return `<div class="${cls}" style="${hide}--s:${s.s.toFixed(2)}s;--e:${(s.e - .35).toFixed(2)}s;background:${bg};color:${t.ink}">${s.type === 'photo' ? '' : `<div style="position:absolute;inset:0;overflow:hidden">${pearls}</div>`}${body}
      ${s.type !== 'end' && s.type !== 'giftcard' ? `<div style="position:absolute;left:${safe.left}px;top:${safe.top - u * 1}px;">${s.type === 'photo' ? logo(u * 9, false) : logo(u * 9)}</div>` : ''}</div>`;
  };

  return `<style>${ANIM_CSS}${REEL_CSS}</style><div class="canvas" style="background:${t.bg}">${scenes.map(scene).join('')}</div>`;
}
