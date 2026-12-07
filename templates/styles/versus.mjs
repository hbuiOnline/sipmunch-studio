// VERSUS — "This or That" dare (9:16 Reel/Story, ~6.5 s, render.mjs --anim). Two real cut-out cups slam in
// from the sides on a split colour world, VS badge, countdown bar, "Comment 1 or 2", mascot reacts.
// spec.versus = { hook: "THIS OR THAT?", a: { drink: "pandan-coffee", name: "Pandan Coffee" },
//                 b: { drink: "salted-coffee", name: "Salted Coffee" }, cta: "Comment 1 or 2 👇" (emoji ok here),
//                 mascot: "green-funny" }
import { esc } from '../parts.mjs';
import { dims } from './echo.mjs';
import { DRINKS } from './pop.mjs';

const CSS = `
.vt{font-family:Anton,Impact,sans-serif;text-transform:uppercase;line-height:.95}
@keyframes v-inl{0%{transform:translateX(-130%) rotate(-25deg)}70%{transform:translateX(4%) rotate(3deg)}100%{transform:rotate(-4deg)}}
@keyframes v-inr{0%{transform:translateX(130%) rotate(25deg)}70%{transform:translateX(-4%) rotate(-3deg)}100%{transform:rotate(4deg)}}
@keyframes v-vs{0%{transform:scale(0) rotate(-200deg)}70%{transform:scale(1.25) rotate(10deg)}100%{transform:scale(1) rotate(-6deg)}}
@keyframes v-slam{0%{opacity:0;transform:scale(2.2) rotate(-6deg)}60%{opacity:1;transform:scale(.95)}100%{opacity:1;transform:none}}
@keyframes v-up{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes v-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@keyframes v-bob{from{transform:translateY(0)}to{transform:translateY(-2.5%)}}
@keyframes v-peek{0%{transform:translateY(120%) rotate(-10deg)}70%{transform:translateY(-6%) rotate(4deg)}100%{transform:rotate(-3deg)}}
@keyframes v-shake{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) scale(1.08)}}
.anim .v-inl{animation:v-inl .7s cubic-bezier(.2,.9,.3,1) both}
.anim .v-inr{animation:v-inr .7s cubic-bezier(.2,.9,.3,1) both}
.anim .v-vs{animation:v-vs .6s cubic-bezier(.3,1.4,.5,1) both}
.anim .v-vs i{animation:v-shake .5s ease-in-out infinite}
.anim .v-slam{animation:v-slam .5s cubic-bezier(.2,1.2,.4,1) both}
.anim .v-up{animation:v-up .45s cubic-bezier(.2,.8,.2,1) both}
.anim .v-bar{animation:v-bar 3.6s linear both;transform-origin:left}
.anim .v-bob{animation:v-bob 1.2s ease-in-out infinite alternate}
.anim .v-peek{animation:v-peek .7s cubic-bezier(.2,1.1,.3,1) both}
`;
const dl = (t) => `animation-delay:${t.toFixed(2)}s`;

export default function versus(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const v = spec.versus, A = DRINKS[v.a.drink], B = DRINKS[v.b.drink];
  const X0 = safe.left, X1 = W - safe.right, Y0 = safe.top, Y1 = H - safe.bottom, AW = X1 - X0;
  const cupH = (Y1 - Y0) * .46;
  const side = (d, c, i) => {
    const left = i === 0;
    return `<div style="position:absolute;${left ? 'left:0' : 'right:0'};top:0;bottom:0;width:50%;background:linear-gradient(${left ? 160 : 200}deg,${c.bg1[0]},${c.bg1[1]})"></div>
      <div style="position:absolute;${left ? `left:${W * .02}px` : `right:${W * .02}px`};top:${Y0 + (Y1 - Y0) * .24}px;width:${W * .48}px;display:flex;flex-direction:column;align-items:center">
        <div class="${left ? 'v-inl' : 'v-inr'}" style="${dl(.15 + i * .25)}"><div class="v-bob" style="${dl(1.2 + i * .3)}"><img data-box="v" src="${d.cup}" style="height:${cupH}px;width:auto;display:block"></div></div>
        <div data-box="v" class="v-up" style="${dl(.7 + i * .25)};margin-top:${u * 2.5}px;display:flex;align-items:center;gap:${u * 1.6}px">
          <span class="vt" style="background:${c.ink};color:#FCF8F0;font-size:${u * 7}px;width:${u * 10}px;height:${u * 10}px;border-radius:50%;display:flex;align-items:center;justify-content:center">${i + 1}</span>
          <span class="vt" style="color:${c.ink};font-size:${Math.min(u * 6.2, (W * .32) / (Math.max(...d.name.split(' ').map(w => w.length)) * .46))}px;max-width:${W * .3}px">${esc(d.name)}</span></div>
        ${d.desc ? `<div data-box="v" class="v-up" style="${dl(.85 + i * .25)};margin-top:${u * 1}px;font:700 ${u * 3.2}px 'Plus Jakarta Sans';color:${c.ink};font-style:italic">${esc(d.desc)}</div>` : ''}</div>`;
  };
  return `<style>${CSS}</style><div class="canvas" style="background:#FCF8F0;overflow:hidden">
    ${side(v.a, A, 0)}${side(v.b, B, 1)}
    <div data-box="v" style="position:absolute;left:${X0}px;width:${AW}px;top:${Y0}px;text-align:center">
      <img class="v-up" src="${spec.logoLetters}" style="${dl(.05)};height:${u * 7}px;width:auto;display:inline-block">
      <div class="vt v-slam" style="${dl(.35)};margin-top:${u * 2}px;font-size:${Math.min(u * 15, AW / ((v.hook || 'This or that?').length * .47))}px;color:#FCF8F0;-webkit-text-stroke:${u * .5}px #0A3D22;paint-order:stroke fill">${esc(v.hook || 'This or that?')}</div>
    </div>
    <div class="v-vs" style="${dl(.75)};position:absolute;left:${W / 2 - u * 11}px;top:${Y0 + (Y1 - Y0) * .4}px;width:${u * 22}px;height:${u * 22}px">
      <i style="display:flex;width:100%;height:100%;border-radius:50%;background:#FBB861;border:${u * 1.2}px solid #0A3D22;align-items:center;justify-content:center;font:400 ${u * 10}px Anton;color:#0A3D22;font-style:normal">VS</i></div>
    <div style="position:absolute;left:${X0}px;width:${AW}px;top:${Y1 - u * 16}px">
      <div data-box="v" class="v-up" style="${dl(1.3)};background:#0A3D22;color:#FCF8F0;border-radius:${u * 3}px;padding:${u * 2.4}px ${u * 3}px;font:800 ${u * 5}px 'Plus Jakarta Sans';text-align:center">${esc(v.cta || 'Comment 1 or 2 👇')}</div>
      <div style="margin-top:${u * 1.6}px;height:${u * 1.4}px;border-radius:${u}px;background:rgba(10,61,34,.2);overflow:hidden"><div class="v-bar" style="${dl(1.6)};height:100%;background:#FBB861"></div></div>
    </div>
    ${spec.mascot ? `<img class="v-peek" src="${spec.mascot}" style="${dl(1.9)};position:absolute;left:${W / 2 - u * 15}px;top:${Y0 + (Y1 - Y0) * .66}px;width:${u * 30}px;height:auto">` : ''}
  </div>`;
}
