// Shared helpers for the style library.
// A "cup" item comes from tools/cutout.py metadata: aligned photo + cutout PNG + cup bbox + bg colour.
// placeCup() puts the photo and its cutout at the SAME transform, so the cutout sits
// pixel-perfect over the photo and text can slide between the two layers.
import { esc } from '../parts.mjs';
export { esc };

export function placeCup(cup, fmt, { cupW, cx, bottom }) {
  const [x0, y0, x1, y1] = cup.bbox;            // cup box inside the aligned photo
  const s = cupW / (x1 - x0);                   // photo px -> canvas px
  const [iw, ih] = cup.size;
  const left = cx - ((x0 + x1) / 2) * s;
  const top = bottom - y1 * s;
  const box = `position:absolute;left:${left}px;top:${top}px;width:${iw * s}px;height:${ih * s}px`;
  return {
    cupH: (y1 - y0) * s,
    cupTop: top + y0 * s,
    // full photo (props + backdrop), edges faded into the canvas colour
    photo: (fade = true) => `<img class="qa-photo" src="${cup.image}" style="${box};${fade && !cup.bleed ? 'mask-image:radial-gradient(ellipse 50% 50% at 50% 56%,#000 58%,transparent 100%);-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 56%,#000 58%,transparent 100%)' : ''}">`,
    // cup only, for the layer that sits in front of text
    cutout: (shadow = '') => `<img src="${cup.cutout}" style="${box};${shadow ? `filter:drop-shadow(${shadow})` : ''}">`,
  };
}

export const brandMark = (color = 'var(--jewel-green)', mono = 'var(--munch-green)', monoText = '#fff') =>
  `<div class="brand"><div class="mono" style="background:${mono};color:${monoText}">SM</div><div class="wordmark" style="color:${color}">Sip Munch</div></div>`;

export const price = (spec, fmt, style = '') =>
  fmt.showPrice && spec.price ? `<div style="font-family:Anton,sans-serif;${style}">$${esc(spec.price)}</div>` : '';

// Icon-only brand mark (no wordmark) — keeps posters quiet. Uses spec.logoIcon (transparent PNG) when
// provided, otherwise the SM monogram as a stand-in.
export const brandIcon = (spec, size, bg = 'var(--munch-green)', fg = '#fff') => spec.logoIcon
  ? `<img src="${spec.logoIcon}" style="height:${size}px;width:auto">`
  : `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};color:${fg};display:grid;place-items:center;font-family:Fraunces,serif;font-weight:900;font-size:${size * 0.42}px">SM</div>`;

// A quiet tint of a colour on the paper: used for "texture" type that sits behind the cup.
export const ghost = (ink, bg, pct = 22) => `color-mix(in srgb, ${ink} ${pct}%, ${bg})`;
