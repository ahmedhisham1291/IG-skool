// A frequency diagram for measured data: the line across is a number line with the class ends
// marked, and the bars touch. The caller times each part.
window.Hist = (o) => {
  const W = Work;
  const f = (n) => n.toFixed(1);
  const { x, y, w, h, max } = o;
  const top = 20,
    lsize = o.size || 38;
  const X = (v) => x + (v / top) * w;
  const Y = (n) => y - (n / max) * h;
  const lab = { fam: 'Inter', weight: 500, size: lsize, fill: W.INK2 };
  const line = (d, k, col = W.INK, w2 = 5) =>
    St.g(k, `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w2}"/>`);
  const across = (u) => line(`M ${x} ${y} H ${f(x + (w + 34) * u)}`, u > 0 ? 1 : 0);
  const up = (u) => line(`M ${x} ${y} V ${f(y - (h + 24) * u)}`, u > 0 ? 1 : 0);
  function scale(k) {
    let s = '';
    for (let n = 0; n <= max; n++)
      s +=
        (n
          ? `<path d="M ${x} ${f(Y(n))} H ${x + w}" stroke="${W.LINE}" stroke-width="2.5"/>`
          : '') + HUD.T(x - 20, Y(n) + 13, String(n), { ...lab, anchor: 'end' });
    return St.g(k, s);
  }
  const mark = (v, k, col = W.INK) =>
    St.g(
      k,
      `<path d="M ${f(X(v))} ${y} v 16" stroke="${col}" stroke-width="5"/>` +
        HUD.T(X(v), y + 62, String(v), { size: lsize + 10, fill: col }),
    );
  const bar = (c, n, k, col = Blocks.COL) => {
    const [a, b] = D.classes[c];
    return k <= 0
      ? ''
      : `<rect x="${f(X(a))}" y="${f(y - (y - Y(n)) * k)}" width="${f(X(b) - X(a))}" height="${f((y - Y(n)) * k)}" fill="${col}" stroke="${W.INK}" stroke-width="4"/>`;
  };
  // From the top of a bar across to the frequency axis.
  const read = (c, n, u) =>
    u <= 0
      ? ''
      : `<path d="M ${f(X(D.classes[c][0]))} ${f(Y(n))} H ${f(K.lerp(X(D.classes[c][0]), x, u))}" stroke="${W.BRASS_D}" stroke-width="6" stroke-dasharray="16 11"/>` +
        St.g(u, `<circle cx="${x}" cy="${f(Y(n))}" r="12" fill="${W.BRASS_D}"/>`);
  const title = (k) =>
    St.g(k, HUD.T(x + w / 2, y - h - 44, o.title, { size: o.tsize || 46, fill: W.INK }));
  const xTitle = (k) =>
    St.g(k, HUD.T(x + w / 2, y + 122, 'Time, t (minutes)', { ...lab, size: 40, fill: W.INK }));
  const yTitle = (k) =>
    St.g(
      k,
      `<g transform="translate(${x - 82} ${y - h / 2}) rotate(-90)">${HUD.T(0, 0, 'Frequency (friends)', { ...lab, size: 40, fill: W.INK })}</g>`,
    );
  const marks = [0, 5, 10, 15, 20];
  // The finished diagram; col(c) colours a bar.
  const all = (freq, col = () => Blocks.COL) =>
    scale(1) +
    freq.map((n, c) => bar(c, n, 1, col(c))).join('') +
    across(1) +
    up(1) +
    marks.map((v) => mark(v, 1)).join('') +
    title(1) +
    xTitle(1) +
    yTitle(1);
  return { X, Y, across, up, scale, mark, marks, bar, read, title, xTitle, yTitle, all };
};
