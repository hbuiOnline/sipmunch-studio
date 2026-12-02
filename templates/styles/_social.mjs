// Shared bits for the everyday social templates (card, slide, spotlight).
// Themes, the SIPMUNCH logo-letters header, and the motion vocabulary used with `render.mjs --anim`.
import { esc } from '../parts.mjs';

export const THEMES = {
  // bg, ink (main text), accent, soft (secondary text), logo file key
  green: { bg: 'radial-gradient(120% 90% at 15% 0%,#127A44 0%,#0A3D22 72%)', ink: '#FCF8F0', accent: '#FBB861', soft: 'rgba(252,248,240,.78)', logo: 'white', rule: 'rgba(252,248,240,.3)' },
  paper: { bg: '#FCF8F0', ink: '#0A3D22', accent: '#0B8643', soft: 'rgba(10,61,34,.7)', logo: 'green', rule: 'rgba(10,61,34,.18)' },
  gold:  { bg: 'linear-gradient(160deg,#FCCB86 0%,#FBB861 55%,#F4A440 100%)', ink: '#0A3D22', accent: '#FCF8F0', eyebrow: '#0B6B36', soft: 'rgba(10,61,34,.75)', logo: 'green', rule: 'rgba(10,61,34,.2)' },
  matcha:{ bg: 'radial-gradient(110% 80% at 80% 10%,#5E8F3A 0%,#2F5A26 45%,#14301A 100%)', ink: '#FCF8F0', accent: '#D9E8A6', soft: 'rgba(252,248,240,.8)', logo: 'white', rule: 'rgba(252,248,240,.3)' },
};

export const theme = (name) => THEMES[name] || THEMES.green;

// logo letters: white on dark themes, green on light ones. Paths come in already resolved by render.mjs
// (spec.logoLetters / spec.logoLettersGreen), falling back to the white one.
export const logo = (spec, t, h, cls = 'a-logo') => {
  const src = t.logo === 'green' ? (spec.logoLettersGreen || spec.logoLetters) : spec.logoLetters;
  return src ? `<img class="${cls}" src="${src}" style="display:block;height:${h}px;width:auto">` : '';
};

// split text into word spans so the headline can rise word by word (only animates under body.anim)
export const words = (text, start = 0.5, step = 0.07) => {
  let i = 0;
  return esc(text).split('<br>').map(line => line.split(/\s+/).filter(Boolean).map(w =>
    `<span class="a-word" style="animation-delay:${(start + step * i++).toFixed(2)}s">${w}</span>`).join(' ')).join('<br>');
};

// motion vocabulary. Every animation uses fill-mode both so a paused frame at t=end is the final layout.
export const ANIM_CSS = `
.a-word{display:inline-block;vertical-align:top}
.anim .a-logo{animation:a-drop .7s cubic-bezier(.2,.8,.2,1) .1s both}
.anim .a-word{animation:a-rise .55s cubic-bezier(.2,.9,.25,1.15) both}
.anim .a-fade{animation:a-fade .6s ease both}
.anim .a-up{animation:a-up .7s cubic-bezier(.2,.8,.2,1) both}
.anim .a-pop{animation:a-pop .45s cubic-bezier(.3,1.6,.5,1) both}
.anim .a-grow{animation:a-grow 7s ease-out both}
.anim .a-line{animation:a-line .8s cubic-bezier(.6,0,.2,1) both;transform-origin:left}
.anim .a-drift{animation:a-drift 7s ease-in-out both}
@keyframes a-drop{from{opacity:0;transform:translateY(-40%)}to{opacity:1;transform:none}}
@keyframes a-rise{from{opacity:0;transform:translateY(55%) rotate(2deg)}to{opacity:1;transform:none}}
@keyframes a-fade{from{opacity:0}to{opacity:1}}
@keyframes a-up{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
@keyframes a-pop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:scale(1)}}
@keyframes a-grow{from{transform:scale(1)}to{transform:scale(1.07)}}
@keyframes a-line{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes a-drift{from{transform:translateY(0)}to{transform:translateY(-3%)}}
`;

export const delay = (s) => `animation-delay:${s}s`;
