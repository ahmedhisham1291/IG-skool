// The number charts of this lesson: one pair of axes with even steps, and points, lines and touching
// bars on it. The caller times each part.
window.Plot = (o) => {
  const W = Work;
  const f = (n) => n.toFixed(1);
  const { x, y, w, h, x0, x1, y0, y1 } = o;
  const X = (v) => x + ((v - x0) / (x1 - x0)) * w;
  const Y = (v) => y - ((v - y0) / (y1 - y0)) * h;
  const lab = { fam: 'Inter', weight: 500, size: o.size || 36, fill: W.INK2 };
  const across = (u) =>
    St.g(
      u > 0 ? 1 : 0,
      `<path d="M ${x} ${y} H ${f(x + (w + 20) * u)}" stroke="${W.INK}" stroke-width="5"/>`,
    );
  const up = (u) =>
    St.g(
      u > 0 ? 1 : 0,
      `<path d="M ${x} ${y} V ${f(y - (h + 20) * u)}" stroke="${W.INK}" stroke-width="5"/>`,
    );
  const xs = (k) =>
    St.g(
      k,
      o.xt
        .map(
          (v) =>
            `<path d="M ${f(X(v))} ${y} v 14" stroke="${W.INK}" stroke-width="4"/>` +
            HUD.T(X(v), y + 54, String(v), { ...lab, size: (o.size || 36) + 4, fill: W.INK }),
        )
        .join('') + HUD.T(x + w / 2, y + 112, o.across, { ...lab, size: 40, fill: W.INK }),
    );
  const ys = (k) =>
    St.g(
      k,
      o.yt
        .map(
          (v) =>
            `<path d="M ${x} ${f(Y(v))} H ${x + w}" stroke="${W.LINE}" stroke-width="2.5"/>` +
            HUD.T(x - 18, Y(v) + 12, String(v), { ...lab, anchor: 'end' }),
        )
        .join('') +
        `<g transform="translate(${x - 104} ${y - h / 2}) rotate(-90)">${HUD.T(0, 0, o.up, { ...lab, size: 40, fill: W.INK })}</g>`,
    );
  // An axis that does not start at zero carries the zigzag break.
  const zig = (k) =>
    St.g(
      k,
      `<path d="M ${x + 14} ${y} l 8 -16 l 12 32 l 8 -16" fill="none" stroke="${W.INK}" stroke-width="5"/><path d="M ${x} ${y - 14} l -16 -8 l 32 -12 l -16 -8" fill="none" stroke="${W.INK}" stroke-width="5"/>`,
    );
  const dot = (p, k, col = W.SKY_D, r = 16) =>
    k <= 0
      ? ''
      : `<circle cx="${f(X(p[0]))}" cy="${f(Y(p[1]))}" r="${f(r * k)}" fill="${col}" stroke="${W.INK}" stroke-width="4"/>`;
  const seg = (p, q, u, col = W.SKY_D, sw = 8) =>
    u <= 0
      ? ''
      : `<path d="M ${f(X(p[0]))} ${f(Y(p[1]))} L ${f(K.lerp(X(p[0]), X(q[0]), u))} ${f(K.lerp(Y(p[1]), Y(q[1]), u))}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
  const bar = (a, b, v, u, col = '#BBD9F0') =>
    u <= 0
      ? ''
      : `<rect x="${f(X(a))}" y="${f(y - (y - Y(v)) * u)}" width="${f(X(b) - X(a))}" height="${f((y - Y(v)) * u)}" fill="${col}" stroke="${W.INK}" stroke-width="4"/>`;
  return { X, Y, across, up, xs, ys, zig, dot, seg, bar };
};
// The stem-and-leaf diagram of the quiz scores: leaf(i) from 0 to 1 shows the i-th score's leaf, hot
// says which leaves are gold, hi the row that is lit.
window.StemLeaf = (x, y, rh, o) => {
  const W = Work;
  let s = '',
    n = 0;
  D.stems.forEach((st, r) => {
    const yy = y + r * rh;
    if (o.hi === r)
      s += `<rect x="${x - 60}" y="${yy - rh * 0.72}" width="${o.w || 760}" height="${rh * 0.94}" rx="16" fill="#FBF4E6"/>`;
    s += St.g(o.stem ? o.stem(r) : 1, HUD.T(x, yy, String(st), { size: rh * 0.62 }));
    D.leaves[r].forEach((v, c) => {
      const k = o.leaf ? o.leaf(n) : 1;
      s += St.g(
        k,
        HUD.T(x + 120 + c * 108, yy, String(v), {
          size: rh * 0.62,
          fill: o.hot && o.hot(n) ? W.RED_D : W.SKY_D,
        }),
      );
      n++;
    });
  });
  return (
    s +
    St.g(
      o.line ?? 1,
      `<path d="M ${x + 56} ${y - rh * 0.8} V ${y + rh * 3.3}" stroke="${W.INK}" stroke-width="6"/>`,
    )
  );
};
