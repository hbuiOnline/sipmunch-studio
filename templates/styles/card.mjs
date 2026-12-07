// CARD — the everyday text post: funny/relatable lines, quotes, real customer reviews, poll intros, notices.
// spec.card = {
//   kind: "funny" | "quote" | "review" | "poll" | "notice",
//   theme: "green" | "paper" | "gold" | "matcha",
//   eyebrow: "Pre-Thanksgiving to-do list",      // small label above
//   text: "1. Groceries\n2. Clean\n3. Boba",       // the big line (\n = line break)
//   by: "Jessica T.",                             // review/quote author (reviews: first name + initial only)
//   source: "Google review",                      // where the review came from (must be real)
//   stars: 5,                                     // review stars
//   options: ["Mom", "Bestie", "Me"],             // poll: answer chips (the real poll sticker goes on in IG)
//   foot: "Sip Munch Cafe · North Austin"
// }
import { esc } from '../parts.mjs';
import { dims } from './echo.mjs';
import { theme, logo, words, ANIM_CSS, delay } from './_social.mjs';

const sparkle = (x, y, r, c, o, d) => `<path class="a-pop" style="${delay(d)};transform-box:fill-box;transform-origin:center" opacity="${o}" fill="${c}"
  d="M${x} ${y - r}C${x + r * .15} ${y - r * .15} ${x + r * .15} ${y - r * .15} ${x + r} ${y}C${x + r * .15} ${y + r * .15} ${x + r * .15} ${y + r * .15} ${x} ${y + r}C${x - r * .15} ${y + r * .15} ${x - r * .15} ${y + r * .15} ${x - r} ${y}C${x - r * .15} ${y - r * .15} ${x - r * .15} ${y - r * .15} ${x} ${y - r}Z"/>`;

// numbered list -> one row per item, never wrapping; render.mjs [data-fit-rows] grows/shrinks all rows to one size
const listRows = (text, size, t) => {
  let n = 0;
  const rows = text.split('\n').filter(l => l.trim()).map(l => {
    const html = words(l, 0.5 + 0.07 * n); n += l.split(/\s+/).filter(Boolean).length;
    return `<div style="white-space:nowrap;overflow:hidden;padding:.04em 0">${html}</div>`;
  }).join('');
  return `<div data-box data-fit-rows="${(size * 1.6).toFixed(0)}" style="font-family:Fraunces,serif;font-weight:900;line-height:1.12;letter-spacing:-.015em;font-size:${size}px;color:${t.ink}">${rows}</div>`;
};

export default function card(spec, fmt) {
  const { W, H, u, safe } = dims(fmt);
  const c = spec.card, t = theme(c.theme);
  const tall = fmt.orient === 'portrait' && H / W > 1.6;
  const kind = c.kind || 'funny';
  const isReview = kind === 'review' || kind === 'quote';
  const textLen = (c.text || '').length;
  // headline size scales down with copy length; data-fit shrinks further if needed
  const base = textLen < 40 ? 11 : textLen < 80 ? 8.6 : textLen < 140 ? 6.6 : 5.2;
  const size = u * base * (tall ? 1.4 : 1) * (/^\s*\d\./m.test(c.text || '') ? 0.82 : 1);
  const listy = !!c.rows || /^\s*\d\./m.test(c.text || '');   // rows:true = one line per \n line, like a list
  const n = (c.text || '').split(/\s+/).length;
  const after = 0.5 + 0.07 * n + 0.2;   // when the headline finishes rising

  const stars = c.stars ? `<div class="a-pop" style="${delay(after)};font-size:${u * 5}px;letter-spacing:.12em;color:${t.accent};margin-bottom:${u * 2}px">${'★'.repeat(c.stars)}</div>` : '';
  const quoteMark = isReview ? `<div class="a-pop" style="${delay(.35)};font-family:Fraunces,serif;font-weight:900;line-height:.7;font-size:${u * 22}px;color:${t.accent};height:${u * 10}px">“</div>` : '';
  const by = c.by ? `<div class="a-up" style="${delay(after + .15)};margin-top:${u * 3}px;font-weight:800;font-size:${u * 3.2}px;color:${t.ink}">— ${esc(c.by)}${c.source ? `<span style="font-weight:600;color:${t.soft}">, ${esc(c.source)}</span>` : ''}</div>` : '';
  const options = c.options ? `<div style="display:flex;flex-wrap:wrap;gap:${u * 2}px;margin-top:${u * 4}px">${c.options.map((o, i) =>
    `<div class="a-pop" style="${delay(after + .1 * i)};padding:${u * (tall ? 2.2 : 1.6)}px ${u * (tall ? 4.4 : 3.4)}px;border-radius:999px;border:${u * .35}px solid ${t.ink};font-weight:800;font-size:${u * (tall ? 4.6 : 3.4)}px;color:${t.ink}">${esc(o)}</div>`).join('')}</div>` : '';
  const sparks = kind === 'funny' || kind === 'poll'
    ? `<svg viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">
        ${sparkle(W * .86, H * (tall ? .3 : .24), u * 4, t.accent, .9, after)}${sparkle(W * .93, H * (tall ? .35 : .31), u * 2, t.accent, .7, after + .1)}${sparkle(W * .1, H * .78, u * 2.6, t.accent, .6, after + .2)}</svg>` : '';

  // optional mascot sticker (spec.mascot resolved by render.mjs), pops in after the headline, bottom-right
  const mascot = spec.mascot ? `<img data-box class="a-pop" src="${spec.mascot}" style="${delay(after + .25)};position:absolute;right:${safe.right - u * 2}px;bottom:${safe.bottom + u * (tall ? 8 : 6)}px;width:${u * (tall ? (listy ? 23 : 28) : (listy ? 17 : 20))}px;height:auto;z-index:2">` : '';
  return `<style>${ANIM_CSS}</style>
<div class="canvas" style="background:${t.bg};color:${t.ink}">
  ${sparks}${mascot}
  <div style="position:absolute;left:${safe.left}px;right:${safe.right}px;top:${safe.top}px;bottom:${safe.bottom}px;display:flex;flex-direction:column">
    <div style="display:flex;justify-content:${tall ? 'center' : 'flex-start'}">${logo(spec, t, u * (tall ? 15 : 9))}</div>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:${u * 4}px ${spec.mascot && !listy ? u * (tall ? 30 : 22) : u * 2}px ${u * 4}px ${u * 2}px">
      ${quoteMark}${stars}
      ${c.eyebrow ? `<div class="a-up" style="${delay(.3)};font-weight:800;letter-spacing:.16em;text-transform:uppercase;font-size:${u * (tall ? 3.6 : 2.8)}px;color:${t.eyebrow || t.accent};margin-bottom:${u * 3}px">${esc(c.eyebrow)}</div>` : ''}
      ${listy ? '' : `<div data-fit style="font-family:${isReview ? "'Plus Jakarta Sans'" : 'Fraunces,serif'};font-weight:${isReview ? 700 : 900};line-height:${listy ? 1.18 : isReview ? 1.28 : 1.05};letter-spacing:${isReview ? '0' : '-.015em'};
           font-size:${isReview ? size * .62 : size}px;max-height:${H * (tall ? .5 : .52)}px;overflow:hidden;padding:.06em 0">${words(c.text || '')}</div>`}
      ${listy ? listRows(c.text, size, t) : ''}
      ${by}${options}
    </div>
    <div class="a-fade" style="${delay(after + .3)};display:flex;align-items:center;gap:${u * 2}px;font-weight:700;font-size:${u * (tall ? 3.2 : 2.4)}px;color:${t.soft};letter-spacing:.04em">
      <div style="height:${u * .3}px;width:${u * 8}px;background:${t.accent}"></div>${esc(c.foot || 'Sip Munch Cafe · North Austin')}
    </div>
  </div>
</div>`;
}
