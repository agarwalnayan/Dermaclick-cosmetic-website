// Small, pure text helpers shared by the SEO layer and the page copy. Everything here derives wording from the
// catalogue itself, so nothing is claimed that the product records do not already state.
export const plain = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

// Trim to a SERP-friendly length on a word boundary.
export function fit(text, max = 158) {
  const t = plain(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6)).replace(/[\s,;:.\u2013-]+$/, '')}\u2026`;
}

// "Dermaclick Face Wash" -> "Face Wash" (used to save characters in generated descriptions).
export const shortName = (name) => plain(name).replace(/^dermaclick\s+/i, '');

// "2% Kojic Acid" / "Kojic Acid (2%)" / "10% Niacinamide" -> a plain ingredient name.
export const ingredientLabel = (name) => plain(name).replace(/^\d+(\.\d+)?\s*%\s*/, '').replace(/\s*\(\s*\d+(\.\d+)?\s*%\s*\)\s*$/, '').replace(/\s+Protein$/i, '');

// Most frequent ingredient names across a list of products (ties keep catalogue order).
export function topIngredients(list, n = 5) {
  const counts = new Map();
  list.forEach((p) => (p.ingredients || []).forEach((g) => {
    const label = ingredientLabel(g?.name);
    if (label) counts.set(label, (counts.get(label) || 0) + 1);
  }));
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, n).map(([label]) => label);
}
