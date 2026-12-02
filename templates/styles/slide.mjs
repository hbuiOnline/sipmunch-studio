// SLIDE — one carousel slide (IG/FB carousel, 4:5). A carousel is a list of these; tools/carousel.mjs renders them.
// spec.slide = {
//   n: 2, total: 7, theme: "matcha" | "green" | "paper" | "gold",
//   kind: "cover" | "stat" | "text" | "cta",
//   hook: "Why most matcha tastes like grass.\nAnd why ours doesn't.",   // cover: the big hook
//   stat: "1.9%", label: "Amino acids",                                  // stat slides
//   title: "The natural sweetness", body: "…",                         // stat/text/cta
//   note: "From our Shizuoka matcha lab sheet",                          // small footnote / source
//   bg: "../assets/…jpg"  (optional photo, darkened)
// }
import { esc } from '../parts.mjs';
import { dims } from './echo.mjs';
import { theme, logo, words, ANIM_CSS, delay } from './_social.mjs';

export default function slide(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const s = spec.slide, t = theme(s.theme);
  const kind = s.kind || (s.stat ? 'stat' : 'text');
  const photo = s.bg ? `<img class="a-grow" src="${s.bg}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,61,34,.78) 0%,rgba(10,61,34,.62) 45%,rgba(8,40,22,.92) 100%);mix-blend-mode:multiply"></div>` : '';
  // faint concentric "whisk" rings, a quiet matcha motif
  const rings = `<svg viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;width:100%;height:100%">${[1, 2, 3, 4, 5].map(i =>
    `<circle class="a-fade" style="${delay(.15 * i)}" cx="${W * 1.02}" cy="${H * .2}" r="${u * 14 * i}" fill="none" stroke="${t.ink}" stroke-opacity="${.09 - i * .012}" stroke-width="${u * .5}"/>`).join('')}</svg>`;

  const head = `<div style="display:flex;justify-content:space-between;align-items:center">
      ${logo(spec, t, u * 7)}
      <div class="a-fade" style="font-weight:800;font-size:${u * 2.4}px;letter-spacing:.1em;color:${t.soft}">${s.n} / ${s.total}</div></div>`;

  let body = '';
  if (kind === 'cover') {
    body = `<div style="flex:1;display:flex;flex-direction:column;justify-content:center">
      ${s.label ? `<div class="a-up" style="${delay(.3)};font-weight:800;letter-spacing:.16em;text-transform:uppercase;font-size:${u * 2.8}px;color:${t.accent};margin-bottom:${u * 3}px">${esc(s.label)}</div>` : ''}
      <div style="font-family:Fraunces,serif;font-weight:900;line-height:1.02;letter-spacing:-.015em;font-size:${u * (s.hook.length < 45 ? 11 : s.hook.length < 70 ? 9.4 : 7.8)}px;padding:.05em 0">${words(s.hook)}</div>
      ${s.body ? `<div class="a-up" style="${delay(1.4)};margin-top:${u * 4}px;font-weight:500;font-size:${u * 3.4}px;line-height:1.4;color:${t.soft};max-width:${u * 70}px">${esc(s.body)}</div>` : ''}
    </div>
    <div class="a-up" style="${delay(1.8)};align-self:flex-end;display:flex;align-items:center;gap:${u * 1.5}px;font-weight:800;font-size:${u * 2.8}px;letter-spacing:.08em;text-transform:uppercase;color:${t.accent}">Swipe <span style="font-size:${u * 4}px">→</span></div>`;
  } else if (kind === 'stat') {
    body = `<div style="flex:1;display:flex;flex-direction:column;justify-content:center">
      <div class="a-pop" style="${delay(.3)};font-family:Fraunces,serif;font-weight:900;line-height:.9;letter-spacing:-.03em;font-size:${u * 26}px;color:${t.accent}">${esc(s.stat)}</div>
      <div class="a-up" style="${delay(.6)};margin-top:${u * 1.5}px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;font-size:${u * 3.2}px">${esc(s.label)}</div>
      <div class="a-line" style="${delay(.8)};height:${u * .4}px;width:${u * 14}px;background:${t.accent};margin:${u * 4}px 0"></div>
      <div data-fit style="font-family:Fraunces,serif;font-weight:900;line-height:1.05;font-size:${u * 7.4}px;max-height:${u * 18}px;overflow:hidden;padding:.05em 0">${words(s.title, .9)}</div>
      <div class="a-up" style="${delay(1.5)};margin-top:${u * 3}px;font-weight:500;font-size:${u * 3.3}px;line-height:1.45;color:${t.soft};max-width:${u * 74}px">${esc(s.body)}</div>
    </div>`;
  } else if (kind === 'drink') {
    // a real drink photo on its studio background, label + name + one line underneath
    body = `<div style="flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:${u * 1.6}px">
      <div class="a-up" style="${delay(.2)};font-weight:800;letter-spacing:.16em;text-transform:uppercase;font-size:${u * 3}px;color:${t.accent}">${esc(s.label)}</div>
      <div style="width:${u * 62}px;height:${H * .5}px;border-radius:${u * 4}px;overflow:hidden;background:#ECEBEA">
        <img class="a-grow" src="${s.photo}" style="width:100%;height:100%;object-fit:cover;object-position:50% 45%"></div>
      <div class="a-pop" style="${delay(.6)};font-family:Fraunces,serif;font-weight:900;line-height:1;font-size:${u * 7.4}px">${esc(s.title)}</div>
      ${s.body ? `<div class="a-up" style="${delay(.9)};font-weight:600;font-size:${u * 3.2}px;color:${t.soft}">${esc(s.body)}</div>` : ''}
    </div>`;
  } else {
    body = `<div style="flex:1;display:flex;flex-direction:column;justify-content:center">
      ${s.label ? `<div class="a-up" style="${delay(.3)};font-weight:800;letter-spacing:.16em;text-transform:uppercase;font-size:${u * 2.8}px;color:${t.accent};margin-bottom:${u * 3}px">${esc(s.label)}</div>` : ''}
      <div data-fit style="font-family:Fraunces,serif;font-weight:900;line-height:1.04;font-size:${u * 9}px;max-height:${H * .34}px;overflow:hidden;padding:.05em 0">${words(s.title)}</div>
      ${s.body ? `<div class="a-up" style="${delay(1.3)};margin-top:${u * 3.5}px;font-weight:500;font-size:${u * 3.4}px;line-height:1.45;color:${t.soft};max-width:${u * 74}px">${esc(s.body)}</div>` : ''}
      ${kind === 'cta' && s.cta ? `<div class="a-pop" style="${delay(1.7)};align-self:flex-start;margin-top:${u * 5}px;background:${t.accent};color:${t.logo === 'white' ? '#0A3D22' : '#FCF8F0'};font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:${u * 3}px;padding:${u * 2}px ${u * 4}px;border-radius:999px">${esc(s.cta)}</div>` : ''}
    </div>`;
  }

  return `<style>${ANIM_CSS}</style>
<div class="canvas" style="background:${t.bg};color:${t.ink}">
  ${photo}${s.bg ? '' : rings}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${safe.top}px;bottom:${safe.bottom}px;display:flex;flex-direction:column">
    ${head}${body}
    ${s.note ? `<div class="a-fade" style="${delay(1.8)};font-weight:600;font-size:${u * 2}px;color:${t.soft};opacity:.85">${esc(s.note)}</div>` : ''}
  </div>
</div>`;
}
