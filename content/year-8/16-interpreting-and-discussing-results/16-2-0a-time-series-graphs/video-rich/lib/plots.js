// The time series graphs of this lesson: one pair of axes with even steps, and points and lines on it.
// The names of the axes can come later than the numbers. The caller times each part.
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
  const xs = (k, kn = k) =>
    St.g(
      k,
      o.xt
        .map(
          (v) =>
            `<path d="M ${f(X(v))} ${y} v 14" stroke="${W.INK}" stroke-width="4"/>` +
            HUD.T(X(v), y + 54, o.xn ? o.xn[v - 1] : String(v), {
              ...lab,
              size: (o.size || 36) + 4,
              fill: W.INK,
            }),
        )
        .join(''),
    ) + St.g(kn, HUD.T(x + w / 2, y + 112, o.across, { ...lab, size: 40, fill: W.INK }));
  const ys = (k, kn = k) =>
    St.g(
      k,
      o.yt
        .map(
          (v) =>
            `<path d="M ${x} ${f(Y(v))} H ${x + w}" stroke="${W.LINE}" stroke-width="2.5"/>` +
            HUD.T(x - 18, Y(v) + 12, String(v), { ...lab, anchor: 'end' }),
        )
        .join(''),
    ) +
    St.g(
      kn,
      `<g transform="translate(${x - 104} ${y - h / 2}) rotate(-90)">${HUD.T(0, 0, o.up, { ...lab, size: 40, fill: W.INK })}</g>`,
    );
  const dot = (p, k, col = W.SKY_D, r = 16) =>
    k <= 0
      ? ''
      : `<circle cx="${f(X(p[0]))}" cy="${f(Y(p[1]))}" r="${f(r * k)}" fill="${col}" stroke="${W.INK}" stroke-width="4"/>`;
  const seg = (p, q, u, col = W.SKY_D, sw = 8) =>
    u <= 0
      ? ''
      : `<path d="M ${f(X(p[0]))} ${f(Y(p[1]))} L ${f(K.lerp(X(p[0]), X(q[0]), u))} ${f(K.lerp(Y(p[1]), Y(q[1]), u))}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
  return { X, Y, across, up, xs, ys, dot, seg };
};
