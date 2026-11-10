// HERO — full-bleed product photo, headline in the open space, CTA at the bottom.
// Portrait/square: text sits in the top ~30% (the brand photos leave that space open).
// Landscape: text column on the left, photo in the right 58%.
// spec.photoTop ("30%") pushes the photo down in portrait/square when the shot has no open space up top.
import { brand, esc, priceTag } from './parts.mjs';

export default function hero(spec, fmt) {
  const dark = spec.theme === 'dark';
  const land = fmt.orient === 'landscape';
  const scrim = dark
    ? (land ? 'linear-gradient(90deg, rgba(6,30,17,.85) 0%, rgba(6,30,17,.55) 38%, rgba(6,30,17,0) 62%)'
            : 'linear-gradient(180deg, rgba(6,30,17,.80) 0%, rgba(6,30,17,.35) 32%, rgba(6,30,17,0) 50%, rgba(6,30,17,0) 75%, rgba(6,30,17,.55) 100%)')
    : (land ? 'linear-gradient(90deg, rgba(252,248,240,.96) 0%, rgba(252,248,240,.75) 38%, rgba(252,248,240,0) 60%)'
            : 'linear-gradient(180deg, rgba(252,248,240,.92) 0%, rgba(252,248,240,.55) 30%, rgba(252,248,240,0) 46%)');
  const focus = spec.focus?.[fmt.orient] || spec.focus?.default || (land ? '75% 50%' : '50% 65%');

  return `
<div class="canvas theme-${dark ? 'dark' : 'light'}">
  ${spec.image ? `<div style="position:absolute;${land ? 'top:0;bottom:0;right:0;width:58%' : `left:0;right:0;bottom:0;top:${spec.photoTop || "0%"};${spec.photoTop ? "-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 18%)" : ""}`}">
    <img class="photo ${spec.fit === 'contain' ? 'contain' : ''}" src="${spec.image}" style="object-position:${focus}"></div>` : ''}
  <div style="position:absolute;inset:0;background:${scrim}"></div>
  <div class="safe" style="${land ? 'right:auto;width:calc((var(--W) - var(--s-left)) * .45);' : ''}">
    ${brand(spec)}
    <div style="display:flex;flex-direction:column;gap:calc(var(--u)*2);margin-top:calc(var(--u)*4);${land ? 'flex:1;justify-content:center;margin-top:0' : 'max-height:42%'}">
      ${spec.eyebrow ? `<div class="eyebrow">${esc(spec.eyebrow)}</div>` : ''}
      <h1 class="headline" data-fit style="${land ? 'max-height:55%' : 'flex:0 1 auto;max-height:70%'}">${esc(spec.headline)}</h1>
      ${spec.sub ? `<p class="sub">${esc(spec.sub)}</p>` : ''}
    </div>
    <div style="margin-top:auto;display:flex;align-items:center;gap:calc(var(--u)*2.5);flex-wrap:wrap">
      ${spec.cta ? `<div class="cta ${dark ? 'gold' : ''}">${esc(spec.cta)}</div>` : ''}
      ${priceTag(spec, fmt)}
    </div>
  </div>
</div>`;
}
