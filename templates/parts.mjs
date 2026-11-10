export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  .replace(/\n/g, '<br>');

// Logo if the spec has one (assets/logo.png), otherwise the SM monogram + wordmark.
export function brand(spec, { onPhoto = false } = {}) {
  if (spec.logo) return `<div class="brand"><img src="${spec.logo}"></div>`;
  return `<div class="brand"><div class="mono" ${onPhoto ? 'style="background:var(--munch-green);color:#fff"' : ''}>SM</div><div class="wordmark" ${onPhoto ? 'style="color:var(--jewel-green)"' : ''}>Sip Munch</div></div>`;
}

// Brand rule: prices only on TV / print. Social & ads never show a price.
export const priceTag = (spec, fmt) =>
  fmt.showPrice && spec.price ? `<div class="price">$${esc(spec.price)}</div>` : '';
