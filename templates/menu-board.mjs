// MENU BOARD — built for the in-store TVs: hero photo + a list of items.
// Prices show only on TV/print formats (fmt.showPrice); on social it becomes a "lineup" post.
import { brand, esc } from './parts.mjs';

export default function menuBoard(spec, fmt) {
  const land = fmt.orient === 'landscape';
  const items = spec.items || [];
  const cols = land ? (items.length > 5 ? 2 : 1) : (items.length > 8 ? 2 : 1);
  const row = (it) => `
    <div style="display:flex;flex-direction:column;gap:calc(var(--u)*.5);break-inside:avoid;margin-bottom:calc(var(--u)*2.6)">
      <div style="display:flex;align-items:baseline;gap:calc(var(--u)*1.2)">
        <span style="font-family:var(--font-head);font-weight:900;font-size:calc(var(--u)*4.2);color:#fff;line-height:1.05">${esc(it.name)}</span>
        ${it.tag ? `<span style="font-weight:700;font-size:calc(var(--u)*1.7);letter-spacing:.1em;text-transform:uppercase;background:var(--honey-gold);color:var(--deep-green);padding:.2em .6em;border-radius:999px;white-space:nowrap">${esc(it.tag)}</span>` : ''}
        ${fmt.showPrice && it.price ? `<span style="flex:1;border-bottom:calc(var(--u)*.3) dotted rgba(255,255,255,.35);transform:translateY(-.3em)"></span>
        <span style="font-family:var(--font-head);font-weight:900;font-size:calc(var(--u)*4.2);color:var(--honey-gold)">$${esc(it.price)}</span>` : ''}
      </div>
      ${it.desc ? `<span style="font-size:calc(var(--u)*2.3);color:rgba(255,255,255,.78)">${esc(it.desc)}</span>` : ''}
    </div>`;

  const photo = spec.image
    ? `<div style="position:absolute;${land ? 'top:0;left:0;bottom:0;width:40%' : 'top:0;left:0;right:0;height:38%'};overflow:hidden">
         <img class="photo" src="${spec.image}" style="object-position:${spec.focus?.default || '50% 55%'}">
         <div style="position:absolute;inset:0;background:${land ? 'linear-gradient(90deg,rgba(10,61,34,0) 60%,var(--deep-green) 100%)' : 'linear-gradient(180deg,rgba(10,61,34,0) 55%,var(--deep-green) 100%)'}"></div>
       </div>` : '';
  const listArea = spec.image
    ? (land ? 'left:calc(40% + var(--u)*4)' : 'top:calc(38% + var(--u)*1)')
    : '';

  return `
<div class="canvas theme-dark" style="background:radial-gradient(120% 80% at 30% 0%, var(--jewel-green) 0%, var(--deep-green) 70%)">
  ${photo}
  <div class="safe" style="${listArea}">
    <div style="display:flex;justify-content:space-between;align-items:center">${brand(spec)}${spec.eyebrow ? `<div class="eyebrow">${esc(spec.eyebrow)}</div>` : ''}</div>
    <h1 class="headline" data-fit style="color:#fff;margin:calc(var(--u)*3) 0 calc(var(--u)*3.5);font-size:calc(var(--u)*${land ? 9 : 10});max-height:22%">${esc(spec.headline)}</h1>
    <div data-fit-list style="column-count:${cols};column-gap:calc(var(--u)*5);flex:1;overflow:hidden">${items.map(row).join('')}</div>
    ${spec.footer ? `<div style="margin-top:calc(var(--u)*2);font-weight:600;font-size:calc(var(--u)*2.4);color:var(--honey-gold);letter-spacing:.06em">${esc(spec.footer)}</div>` : ''}
  </div>
</div>`;
}
