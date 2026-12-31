/**
 * Functions and graphs worked out apart from the lab kit (docs/LAB_GUIDE.md): a rule read from the words of a
 * question, points on it, graphs with several parts, and how water rises in a jar.
 */
const tidy = (n) => Number(n.toPrecision(10)) + 0;
const value = (t) => Number(t.replace('−', '-'));
const front = (t) =>
  t === '' ? 1 : t === '−' ? -1 : t === '½' ? 0.5 : t === '−½' ? -0.5 : value(t);

/** m and c of every "*y* = 2*x* − 3", "*y* = 9 − 2*x*", "*y* = *x*" or "*y* = 4" in a text. */
export function rules(text) {
  const found = [];
  const N = '−?[\\d.]*\\d';
  const K = '(−?(?:[\\d.]*\\d|½)?)';
  const one = new RegExp(
    `\\*[a-zA-Z]\\* = (?:(${N}) ([+−]) ${K}\\*[a-z]\\*|${K}\\*[a-z]\\*(?: ([+−]) (${N}))?|(${N}))`,
    'g',
  );
  for (const [, c1, s1, m1, m2, s2, c2, flat] of text.matchAll(one)) {
    if (flat !== undefined) found.push({ m: 0, c: value(flat) });
    else if (c1 !== undefined) found.push({ m: (s1 === '−' ? -1 : 1) * front(m1), c: value(c1) });
    else found.push({ m: front(m2), c: s2 ? (s2 === '−' ? -1 : 1) * value(c2) : 0 });
  }
  return found;
}
/** The rule of a question. */
export const rule = (q) => rules(typeof q === 'string' ? q : q.q)[0];
export const at = (r, x) => tidy(r.m * x + r.c);
export const back = (r, y) => tidy((y - r.c) / r.m);

/** All points "(3, −2)" of a text. */
export const points = (text) =>
  [...text.matchAll(/\((−?[\d.]+), (−?[\d.]+)\)/g)].map((p) => [value(p[1]), value(p[2])]);
export const gradient = ([a, b], [c, d]) => tidy((d - b) / (c - a));
/** The line through two points. */
export const through = (p, q) => {
  const m = gradient(p, q);
  return { m, c: tidy(p[1] - m * p[0]) };
};

/** The height of a drawn line, { m, c } or { pts }, at x. */
export function read(line, x) {
  if (!line.pts) return at(line, x);
  const i = line.pts.findIndex((p, k) => k && x >= line.pts[k - 1][0] && x <= p[0]);
  return i < 0 ? NaN : at(through(line.pts[i - 1], line.pts[i]), x);
}
/** Each part of a drawn graph: [start, end, gradient]. */
export const pieces = (line) =>
  line.pts.slice(1).map((p, i) => [line.pts[i][0], p[0], gradient(line.pts[i], p)]);
/** Where two rules meet: [x, y]. */
export const meet = (r, s) => {
  const x = tidy((s.c - r.c) / (r.m - s.m));
  return [x, at(r, x)];
};
/** How much higher the water stands after each cup, in a jar [[width, height], ...] from the bottom. */
export function rises(w, cups) {
  const cup = w.reduce((t, [a, b]) => t + a * b, 0) / cups;
  const high = (water) => {
    let h = 0;
    for (const [wide, tall] of w) {
      const here = Math.min(water, wide * tall);
      h += here / wide;
      water -= here;
    }
    return h;
  };
  return Array.from({ length: cups }, (_, i) => tidy(high((i + 1) * cup) - high(i * cup)));
}
