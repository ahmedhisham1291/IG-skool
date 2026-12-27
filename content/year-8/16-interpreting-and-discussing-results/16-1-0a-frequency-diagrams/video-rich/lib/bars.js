// A frequency diagram for counted data: bars of the same width with equal gaps, on a frequency
// axis from zero with even steps. The caller times each part.
window.Bars = (o) => {
  const W = Work;
  const f = (n) => n.toFixed(1);
  const { x, y, w, h, labels, max, step } = o;
  const slot = w / labels.length,
    bw = slot * (o.fill || 0.72);
  const X = (i) => x + slot * (i + 0.5);
  const Y = (v) => y - (v / max) * h;
  const lab = { fam: 'Inter', weight: 500, size: 34, fill: W.INK2 };
  const line = (d, k, col = W.INK, w2 = 5) =>
    St.g(k, `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w2}"/>`);
  const across = (u, col, w2) =>
    line(`M ${x} ${y} H ${f(x + (w + 10) * u)}`, u > 0 ? 1 : 0, col, w2);
  const up = (u, col, w2) => line(`M ${x} ${y} V ${f(y - (h + 14) * u)}`, u > 0 ? 1 : 0, col, w2);
  function scale(k) {
    let s = '';
    for (let v = 0; v <= max; v += step)
      s +=
        (v
          ? `<path d="M ${x} ${f(Y(v))} H ${x + w}" stroke="${W.LINE}" stroke-width="2.5"/>`
          : '') + HUD.T(x - 18, Y(v) + 12, String(v), { ...lab, anchor: 'end' });
    return St.g(k, s);
  }
  const name = (i, k, col = W.INK) =>
    St.g(k, HUD.T(X(i), y + 52, labels[i], { size: 46, fill: col }));
  const bar = (i, v, k, col = Blocks.COL) =>
    k <= 0
      ? ''
      : `<rect x="${f(X(i) - bw / 2)}" y="${f(y - (y - Y(v)) * k)}" width="${f(bw)}" height="${f((y - Y(v)) * k)}" fill="${col}" stroke="${W.INK}" stroke-width="4"/>`;
  // From the top of a bar across to the frequency axis, with the number read there.
  const read = (i, v, u, col = W.BRASS_D) =>
    u <= 0
      ? ''
      : `<path d="M ${f(X(i) - bw / 2)} ${f(Y(v))} H ${f(K.lerp(X(i) - bw / 2, x, u))}" stroke="${col}" stroke-width="6" stroke-dasharray="16 11"/>` +
        St.g(u, `<circle cx="${x}" cy="${f(Y(v))}" r="12" fill="${col}"/>`);
  const title = (k) => St.g(k, HUD.T(x + w / 2, y - h - 34, o.title, { size: 46, fill: W.INK }));
  const xTitle = (k) =>
    St.g(k, HUD.T(x + w / 2, y + 112, o.xTitle, { ...lab, size: 40, fill: W.INK }));
  const yTitle = (k) =>
    St.g(
      k,
      `<g transform="translate(${x - 96} ${y - h / 2}) rotate(-90)">${HUD.T(0, 0, o.yTitle, { ...lab, size: 40, fill: W.INK })}</g>`,
    );
  // The finished diagram; col(i) colours a bar.
  const all = (freq, col = () => Blocks.COL) =>
    scale(1) +
    freq.map((v, i) => bar(i, v, 1, col(i)) + name(i, 1)).join('') +
    across(1) +
    up(1) +
    title(1) +
    xTitle(1) +
    yTitle(1);
  return { X, Y, bw, slot, across, up, scale, name, bar, read, title, xTitle, yTitle, all };
};
