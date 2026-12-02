// GIFTCARD — tiered gift card promo. No product photo: a drawn Sip Munch gift card + three tier cards,
// middle tier highlighted. Landscape (side TVs): text + card left, tiers right. Portrait/square: stacked.
// spec.gift = { headline, sub, tiers:[{pay, bonus, tag}], highlight, terms[], dates, cta }
import { esc } from '../parts.mjs';
const brandIcon = (spec, h) => `<img src="${spec.logoLettersGreen}" style="height:${h * 0.7}px;width:auto;display:block">`;
import { dims } from './echo.mjs';

export default function giftcard(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const g = spec.gift;
  const land = fmt.orient === 'landscape';
  const sq = fmt.orient === 'square';
  const green = 'var(--jewel-green)', gold = 'var(--honey-gold)';
  // TV screens are read from 3–4 ft (42" panel ≈ 105 px/in): no text below ~0.45" cap height.
  const tv = fmt.kind === 'tv';
  const fs = (x) => tv ? Math.max(x, u * 3.2) : x;
  const cardLine = g.cardLine || 'MATCHA · COFFEE · MORE';

  const card = (w) => `
    <div style="position:relative;width:${w}px;height:${w * 0.62}px;border-radius:${w * 0.06}px;background:linear-gradient(135deg,#0E7A41 0%,#106B39 55%,#0A4F2A 100%);box-shadow:0 ${w * 0.04}px ${w * 0.08}px rgba(10,61,34,.28);overflow:hidden;transform:rotate(-6deg)">
      <div style="position:absolute;top:0;bottom:0;left:${w * 0.86}px;width:${w * 0.07}px;background:${gold}"></div>
      <div style="position:absolute;left:0;right:0;top:${w * 0.40}px;height:${w * 0.07}px;background:${gold}"></div>
      <div style="position:absolute;left:${w * 0.895 - w * 0.09}px;top:${w * 0.435 - w * 0.09}px;width:${w * 0.18}px;height:${w * 0.18}px;border-radius:50%;border:${w * 0.03}px solid #F7D08A"></div>
      <div style="position:absolute;left:${w * 0.07}px;top:${w * 0.07}px;font-family:Fraunces,serif;font-weight:900;color:#fff;font-size:${w * (tv ? 0.12 : 0.10)}px;line-height:1">Sip Munch</div>
      <div style="position:absolute;left:${w * 0.07}px;top:${w * (tv ? 0.21 : 0.19)}px;font-weight:700;letter-spacing:.2em;color:${gold};font-size:${w * (tv ? 0.06 : 0.04)}px">GIFT CARD</div>
      <div style="position:absolute;left:${w * 0.07}px;bottom:${w * 0.06}px;font-weight:700;letter-spacing:.06em;color:rgba(255,255,255,.92);font-size:${w * (tv ? 0.05 : 0.036)}px">${esc(cardLine)}</div>
    </div>`;

  const tier = (t, i, big) => {
    const hi = i === g.highlight;
    const pad = big ? u * 2.6 : u * 2;
    return `<div style="position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${u * 0.6}px;padding:${pad}px ${u * 1.5}px;border-radius:${u * 2}px;
        background:${hi ? green : '#fff'};color:${hi ? '#fff' : green};border:${u * 0.35}px solid ${green};${hi ? `transform:scale(1.06);box-shadow:0 ${u}px ${u * 2.5}px rgba(10,61,34,.25)` : ''}">
      ${t.tag ? `<div style="position:absolute;top:${-u * (tv ? 2.8 : 2)}px;background:${gold};color:var(--deep-green);font-weight:800;letter-spacing:.1em;text-transform:uppercase;font-size:${fs(u * 1.7)}px;padding:${u * 0.5}px ${u * 1.4}px;border-radius:999px;white-space:nowrap">${esc(t.tag)}</div>` : ''}
      <div style="font-weight:700;text-transform:uppercase;letter-spacing:.1em;font-size:${fs(u * 1.9)}px;opacity:.85">Buy</div>
      <div style="font-family:Anton,sans-serif;line-height:1;font-size:${u * (big ? 9 : 7.5)}px">$${esc(t.pay)}</div>
      <div style="font-weight:700;text-transform:uppercase;letter-spacing:.1em;font-size:${fs(u * 1.9)}px;opacity:.85">Get</div>
      <div style="font-family:Anton,sans-serif;line-height:1;font-size:${u * (big ? 6.5 : 5.5)}px;color:${hi ? gold : 'var(--munch-green)'}">+$${esc(t.bonus)}</div>
      <div style="font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:${fs(u * 1.7)}px;opacity:.85">bonus</div>
    </div>`;
  };

  const tiers = (big) => `<div style="display:flex;gap:${u * 2.2}px;align-items:stretch;width:100%">${g.tiers.map((t, i) => tier(t, i, big)).join('')}</div>`;
  const headline = (size) => `<div style="font-family:Fraunces,serif;font-weight:900;line-height:.98;letter-spacing:-.015em;color:${green};font-size:${size}px">${esc(g.headline).replace(/\n/g, '<br>')}</div>`;
  const eyebrow = `<div style="font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:var(--munch-green);font-size:${fs(u * 2.2)}px">${esc(g.eyebrow)}</div>`;
  const sub = `<div style="font-weight:500;color:var(--ink);font-size:${fs(u * 2.8)}px;line-height:1.3;max-width:${tv ? '30ch' : '32ch'}">${esc(g.sub)}</div>`;
  const terms = `<div style="font-weight:500;color:rgba(20,38,27,.8);font-size:${fs(u * 1.6)}px;line-height:1.35">${g.terms.map(esc).join(tv ? '<br>' : ' · ')}</div>`;
  const cta = `<div style="display:inline-flex;align-items:center;gap:${u}px;background:${green};color:#fff;font-weight:800;letter-spacing:.08em;text-transform:uppercase;font-size:${fs(u * 2.3)}px;padding:${u * 1.2}px ${u * 2.4}px;border-radius:999px">${esc(g.cta)}</div>`;
  const dates = `<div style="font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--deep-green);font-size:${fs(u * 2.1)}px">${esc(g.dates)}</div>`;
  const deco = `
    <div style="position:absolute;inset:0;background:radial-gradient(60% 50% at 85% 10%,rgba(251,184,97,.25),transparent 70%),radial-gradient(50% 40% at 0% 100%,rgba(11,134,67,.10),transparent 70%)"></div>`;

  if (land) {
    return `
<div class="canvas" style="background:var(--paper)">${deco}
  <div style="position:absolute;left:${safe.left}px;top:${safe.top}px;bottom:${safe.bottom}px;width:${W * 0.40}px;display:flex;flex-direction:column;justify-content:space-between">
    <div style="display:flex;flex-direction:column;gap:${u * 2}px">${eyebrow}${headline(u * 10)}${sub}</div>
    <div style="margin-left:${u * 3}px">${card(W * (tv ? 0.27 : 0.24))}</div>
    <div style="display:flex;align-items:center;gap:${u * 2}px">${brandIcon(spec, u * 8)}${dates}</div>
  </div>
  <div style="position:absolute;right:${safe.right}px;top:${safe.top}px;bottom:${safe.bottom}px;width:${W * 0.46}px;display:flex;flex-direction:column;justify-content:center;gap:${u * 4}px">
    ${tiers(true)}
    <div style="display:flex;flex-direction:column;gap:${u * 1.5}px;align-items:flex-start">${cta}${terms}</div>
  </div>
</div>`;
  }
  const tall = (H - safe.top - safe.bottom) / W > 1.45;     // story / TV portrait have room for the card
  const compact = !tall && !sq;   // 4:5 feed: tightest vertical space
  const cardW = W * (tall ? 0.5 : 0.27);
  const logoTop = `<img src="${spec.logoLettersGreen}" style="height:${u * (tv ? 9 : sq ? 6 : 7.5)}px;width:auto;display:block">`;
  const smallTerms = `<div style="font-weight:600;color:rgba(20,38,27,.8);font-size:${fs(u * (sq ? 1.9 : 2.1))}px;line-height:1.4">${g.terms.map(esc).join(compact ? ' · ' : '<br>')}</div>`;
  // Stacked layout: every block is a flex item with a fixed gap, so nothing can overlap.
  // [data-box] marks blocks that render.mjs checks for collisions.
  return `
<div class="canvas" style="background:var(--paper)">${deco}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${safe.top}px;bottom:${safe.bottom}px;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center;text-align:center;gap:${u * 2}px">
    <div data-box style="display:flex;flex-direction:column;gap:${u * (compact ? 1 : 1.4)}px;align-items:center">${logoTop}${eyebrow}${headline(u * (sq ? 7.4 : tall ? 10 : 7.8))}${sq ? '' : sub}</div>
    ${sq ? '' : `<div data-box style="padding:${u * 1}px 0 ${u * 2}px">${card(cardW)}</div>`}
    <div data-box style="width:100%;padding-top:${u * 2.5}px">${tiers(tall)}</div>
    <div data-box style="display:flex;flex-direction:column;gap:${u * 1.3}px;align-items:center">${cta}${dates}${smallTerms}</div>
  </div>
</div>`;
}
