// POV — meme-style kinetic caption Reel (9:16, ~6.8 s, render.mjs --anim). Big "POV:" set-up line over the drink's
// colour world, the real cut-out cup slides up, the mascot reacts, the punchline slams, then a name band.
// spec.pov = { drink: "salted-oolong", setup: "POV: you said\n'just one sip'", punch: "of my\nSalted Oolong",
//              after: "Now I need my own", name: "Salted Oolong Milk Tea", line: "…", mascot: "white-funny" }
import { esc } from '../parts.mjs';
import { dims } from './echo.mjs';
import { DRINKS } from './pop.mjs';

const CSS = `
.pt{font-family:Anton,Impact,sans-serif;text-transform:uppercase;line-height:.95}
@keyframes q-slam{0%{opacity:0;transform:scale(2.3) rotate(-6deg)}60%{opacity:1;transform:scale(.95)}100%{opacity:1;transform:none}}
@keyframes q-rise{0%{transform:translateY(120%) rotate(6deg)}70%{transform:translateY(-4%) rotate(-2deg)}100%{transform:none}}
@keyframes q-bob{from{transform:translateY(0) rotate(-1.5deg)}to{transform:translateY(-2.5%) rotate(1.5deg)}}
@keyframes q-peek{0%{transform:translate(-120%,20%) rotate(-25deg)}70%{transform:translate(4%,-3%) rotate(6deg)}100%{transform:rotate(-4deg)}}
@keyframes q-out{to{opacity:0;transform:translateY(-30%)}}
@keyframes q-band{from{transform:translateY(260%)}to{transform:none}}
@keyframes q-up{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
@keyframes q-shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}
.anim .q-slam{animation:q-slam .5s cubic-bezier(.2,1.2,.4,1) both}
.anim .q-rise{animation:q-rise .8s cubic-bezier(.2,1,.3,1) both}
.anim .q-bob{animation:q-bob 1.2s ease-in-out infinite alternate}
.anim .q-peek{animation:q-peek .7s cubic-bezier(.2,1.1,.3,1) both}
.anim .q-out{animation:q-out .35s ease-in forwards}
.anim .q-band{animation:q-band .55s cubic-bezier(.2,.9,.25,1) both}
.anim .q-up{animation:q-up .45s cubic-bezier(.2,.8,.2,1) both}
.anim .q-shake{animation:q-shake .4s ease-in-out 3 both}
`;
const dl = (t) => `animation-delay:${t.toFixed(2)}s`;

export default function pov(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const p = spec.pov, c = DRINKS[p.drink];
  const X0 = safe.left, X1 = W - safe.right, Y0 = safe.top, Y1 = H - safe.bottom, AW = X1 - X0;
  const fit = (t, want) => Math.min(want, AW / (Math.max(...t.split('\n').map(l => l.length)) * 0.47));
  const lines = (t) => esc(t).split('<br>').join('<br>');
  const cupH = (Y1 - Y0) * .5;
  const bandH = u * 30;
  return `<style>${CSS}</style><div class="canvas" style="background:radial-gradient(110% 75% at 50% 30%,${c.bg1[0]},${c.bg1[1]});overflow:hidden">
    <div data-box="p" style="position:absolute;left:${X0}px;width:${AW}px;top:${Y0}px;text-align:center">
      <div class="q-out" style="${dl(2.3)}"><div class="pt q-slam" style="${dl(.15)};font-size:${fit(p.setup, u * 13)}px;color:#FCF8F0;-webkit-text-stroke:${u * .45}px ${c.ink};paint-order:stroke fill">${lines(p.setup)}</div></div>
    </div>
    <div style="position:absolute;left:${X0}px;width:${AW}px;top:${Y0}px;text-align:center">
      <div class="q-out" style="${dl(4.5)}"><div class="pt q-slam" style="${dl(2.5)};font-size:${fit(p.punch, u * 14)}px;color:${c.ink}">${lines(p.punch)}</div></div>
    </div>
    <div style="position:absolute;left:${X0}px;width:${AW}px;top:${Y0}px;text-align:center">
      <div class="pt q-slam" style="${dl(4.7)};font-size:${fit(p.after, u * 12)}px;color:#FCF8F0;-webkit-text-stroke:${u * .45}px ${c.ink};paint-order:stroke fill">${lines(p.after)}</div>
    </div>
    <div style="position:absolute;left:0;right:0;top:${Y0 + (Y1 - Y0) * .3}px;display:flex;justify-content:center">
      <div class="q-rise" style="${dl(.5)}"><div class="q-bob" style="${dl(1.3)}"><img data-box="p" src="${spec.cup}" style="height:${cupH}px;width:auto;display:block"></div></div></div>
    ${spec.mascot ? `<img class="q-peek" src="${spec.mascot}" style="${dl(2.6)};position:absolute;left:${X0 - u * 2}px;top:${Y0 + (Y1 - Y0) * .55}px;width:${u * 30}px;height:auto">` : ''}
    <div class="q-band" style="${dl(5.0)};position:absolute;left:0;right:0;bottom:${safe.bottom - u * 2}px;height:${bandH}px;background:${c.bg2};display:flex;flex-direction:column;justify-content:center;padding:0 ${X0}px;gap:${u * 1}px">
      <div class="pt q-up" style="${dl(5.3)};font-size:${Math.min(u * 8, AW / (p.name.length * .44))}px;color:#FCF8F0">${esc(p.name)}</div>
      <div class="q-up" style="${dl(5.5)};font:600 ${u * 3.2}px/1.3 'Plus Jakarta Sans';color:${c.ink2}">${esc(p.line)}</div>
      <img class="q-up" src="${spec.logoLetters}" style="${dl(5.7)};height:${u * 5}px;width:auto;align-self:flex-start;margin-top:${u}px">
    </div>
  </div>`;
}
