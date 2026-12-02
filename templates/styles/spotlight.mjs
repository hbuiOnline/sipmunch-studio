// SPOTLIGHT — one drink, real/approved photo on top, deep-green name band below. Works as a still post or,
// with --anim, as a Reel/Story (slow photo push-in, band slides up, name rises word by word).
// spec.image = photo; spec.spot = { eyebrow, name, line, tag, focus: "50% 40%", cropBottom: 0.06 }
import { esc } from '../parts.mjs';
import { dims } from './echo.mjs';
import { theme, logo, words, ANIM_CSS, delay } from './_social.mjs';

export default function spotlight(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const s = spec.spot, t = theme('green');
  const tall = fmt.orient === 'portrait' && H / W > 1.6;
  // the band sits above the story/reel caption zone; on feed it takes the bottom ~30%
  const bandTop = tall ? H * 0.6 : fmt.orient === 'landscape' ? H * 0.6 : H * 0.69;
  const photoH = bandTop + u * 6;  // photo runs under the band's rounded top
  const crop = s.cropBottom ?? 0.06; // hide AI watermark strip at the bottom of the source
  const nameLen = (s.name || '').length;
  const nameSize = u * (nameLen < 14 ? 11 : nameLen < 22 ? 9 : 7.4) * (tall ? 1.1 : 1);
  return `<style>${ANIM_CSS}</style>
<div class="canvas" style="background:#0A3D22">
  <div style="position:absolute;left:0;top:0;width:${W}px;height:${photoH}px;overflow:hidden">
    <img class="a-grow" src="${spec.image}" style="position:absolute;left:0;top:0;width:100%;height:${100 / (1 - crop)}%;object-fit:cover;object-position:${s.focus || '50% 45%'};transform-origin:50% 40%">
  </div>
  ${s.tag ? `<div class="a-pop" style="${delay(1.2)};position:absolute;right:${safe.right}px;top:${safe.top + u * 2}px;background:#FBB861;color:#0A3D22;font-weight:800;letter-spacing:.1em;text-transform:uppercase;font-size:${u * 2.6}px;padding:${u * 1.2}px ${u * 2.6}px;border-radius:999px">${esc(s.tag)}</div>` : ''}
  <div class="a-up" style="${delay(.2)};position:absolute;left:0;right:0;top:${bandTop}px;bottom:0;background:radial-gradient(120% 120% at 10% 0%,#127A44 0%,#0A3D22 70%);border-radius:${u * 6}px ${u * 6}px 0 0;color:${t.ink}">
    <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${u * 5}px;bottom:${tall ? safe.bottom - (H - bandTop) * 0 : safe.bottom}px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div class="a-fade" style="${delay(.5)};font-weight:800;letter-spacing:.18em;text-transform:uppercase;font-size:${u * 2.6}px;color:${t.accent}">${esc(s.eyebrow || '')}</div>
        ${logo(spec, t, u * 6.5)}
      </div>
      <div data-fit style="margin-top:${u * 2}px;font-family:Fraunces,serif;font-weight:900;line-height:1;letter-spacing:-.015em;font-size:${nameSize}px;white-space:nowrap;overflow:hidden;padding:.06em 0">${words(s.name, .7)}</div>
      ${s.line ? `<div class="a-up" style="${delay(1.3)};margin-top:${u * 2.4}px;font-weight:600;font-size:${u * 3.3}px;line-height:1.35;color:${t.soft};max-width:${u * 80}px">${esc(s.line)}</div>` : ''}
    </div>
  </div>
</div>`;
}
