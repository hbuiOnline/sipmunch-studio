// SPLIT — product photo card on paper + a Jewel Green text panel. Good for announcements
// and photos that don't have open space for text.
import { brand, esc, priceTag } from './parts.mjs';

export default function split(spec, fmt) {
  const land = fmt.orient === 'landscape';
  const photoBox = land
    ? 'position:absolute;top:0;right:0;bottom:0;width:55%'
    : `position:absolute;top:0;left:0;right:0;height:${fmt.orient === 'square' ? 52 : 56}%`;
  const panel = land
    ? 'position:absolute;top:0;left:0;bottom:0;width:45%'
    : `position:absolute;left:0;right:0;bottom:0;height:${fmt.orient === 'square' ? 48 : 44}%`;
  // keep the panel's own padding inside the format's safe zone
  const pad = land
    ? 'padding:var(--s-top) calc(var(--u)*5) var(--s-bottom) var(--s-left)'
    : 'padding:calc(var(--u)*6) var(--s-right) var(--s-bottom) var(--s-left)';

  return `
<div class="canvas theme-dark" style="background:var(--studio)">
  <div style="${photoBox};overflow:hidden">
    ${spec.image ? `<img class="photo ${spec.fit === 'contain' ? 'contain' : ''}" src="${spec.image}" style="object-position:${spec.focus?.default || '50% 50%'}">` : ''}
    ${land ? '' : `<div style="position:absolute;top:var(--s-top);left:var(--s-left)">${brand(spec, { onPhoto: true })}</div>`}
  </div>
  <div style="${panel};background:var(--jewel-green);${pad};display:flex;flex-direction:column;gap:calc(var(--u)*2.2)">
    ${land ? brand(spec) : ''}
    ${spec.eyebrow ? `<div class="eyebrow" style="${land ? 'margin-top:auto' : ''}">${esc(spec.eyebrow)}</div>` : ''}
    <h1 class="headline" data-fit style="flex:0 1 auto;max-height:60%;color:#fff">${esc(spec.headline)}</h1>
    ${spec.sub ? `<p class="sub" style="color:rgba(255,255,255,.9)">${esc(spec.sub)}</p>` : ''}
    <div style="margin-top:auto;display:flex;align-items:center;gap:calc(var(--u)*2.5);flex-wrap:wrap">
      ${spec.cta ? `<div class="cta gold">${esc(spec.cta)}</div>` : ''}
      ${priceTag(spec, fmt)}
    </div>
  </div>
</div>`;
}
