// A graph drawn from its numbers: axes with an even scale, a grid, titles, and the parts the
// caller times: crosses, straight lines drawn on, rings and a shaded stretch.
window.Plot = (o) => {
  const W = Work;
  const f = (n) => n.toFixed(1);
  const { x, y, w, h } = o;
  const [x0, x1, xt] = o.xs,
    [y0, y1, yt] = o.ys;
  const X = (v) => x + ((v - x0) / (x1 - x0)) * w;
  const Y = (v) => y - ((v - y0) / (y1 - y0)) * h;
  const lab = { fam: 'Inter', weight: 500, size: o.ts || 32, fill: W.INK2 };
  // o.bare: a picture of a graph, two named axes with no numbers on them.
  function axes(k = 1) {
    let s = '';
    if (o.bare) {
      s = `<path d="M ${x} ${y - h - 8} V ${y} H ${x + w + 8}" fill="none" stroke="${W.INK}" stroke-width="5"/>`;
      s += HUD.T(x + w / 2, y + 50, o.xTitle, { ...lab, size: o.tts || 36, fill: W.INK });
      s += `<g transform="translate(${x - 24} ${y - h / 2}) rotate(-90)">${HUD.T(0, 0, o.yTitle, { ...lab, size: o.tts || 36, fill: W.INK })}</g>`;
      return St.g(k, s);
    }
    for (let v = y0; v <= y1 + 1e-9; v += yt) {
      s += `<path d="M ${x} ${f(Y(v))} H ${x + w}" stroke="${W.LINE}" stroke-width="2"/>`;
      s += HUD.T(x - 16, Y(v) + 11, String(v).replace('-', '−'), { ...lab, anchor: 'end' });
    }
    for (let v = x0; v <= x1 + 1e-9; v += xt) {
      s += `<path d="M ${f(X(v))} ${y - h} V ${y}" stroke="${W.LINE}" stroke-width="2"/>`;
      if (v !== 0 || !o.xlab) s += HUD.T(X(v), (o.xlab || y) + 42, String(v), lab);
    }
    s += `<path d="M ${x} ${y - h - 8} V ${y} M ${x} ${f(o.xlab ? Y(0) : y)} H ${x + w + 8}" fill="none" stroke="${W.INK}" stroke-width="4"/>`;
    s += HUD.T(x + w / 2, y + 92, o.xTitle, { ...lab, size: 36, fill: W.INK });
    s += `<g transform="translate(${x - (o.yo || 84)} ${y - h / 2}) rotate(-90)">${HUD.T(0, 0, o.yTitle, { ...lab, size: 36, fill: W.INK })}</g>`;
    if (o.title) s += HUD.T(x + w / 2, y - h - 28, o.title, { size: 42, fill: W.INK });
    return St.g(k, s);
  }
  const cross = (px, py, k = 1, col = W.SKY_D, r = 13) =>
    k <= 0
      ? ''
      : `<path transform="translate(${f(X(px))} ${f(Y(py))}) scale(${f(k)})" d="M ${-r} ${-r} L ${r} ${r} M ${-r} ${r} L ${r} ${-r}" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`;
  // Every point of a set as a cross; at(i) is when cross i appears.
  const all = (t, pts, at, col, r) =>
    pts
      .map(([a, b], i) => cross(a, b, K.pop(t, at(i)), typeof col === 'function' ? col(i) : col, r))
      .join('');
  // Straight lines through pts, drawn on from the first to the last as u goes 0 to 1.
  function join(pts, u = 1, col = W.SKY_D, p = {}) {
    if (u <= 0) return '';
    const q = pts.map(([a, b]) => [X(a), Y(b)]);
    const n = (q.length - 1) * Math.min(1, u),
      i = Math.min(q.length - 2, Math.floor(n)),
      r = n - i;
    const end = [q[i][0] + (q[i + 1][0] - q[i][0]) * r, q[i][1] + (q[i + 1][1] - q[i][1]) * r];
    const d = [...q.slice(0, i + 1), end].map(([a, b]) => `${f(a)} ${f(b)}`).join(' L ');
    return `<path d="M ${d}" fill="none" stroke="${col}" stroke-width="${p.w || 7}" stroke-linejoin="round" stroke-linecap="round"${p.dash ? ` stroke-dasharray="${p.dash}"` : ''}/>`;
  }
  // A ring round a point, to show which one the voice is on.
  const ring = (px, py, k, col = W.BRASS) =>
    k <= 0
      ? ''
      : `<circle cx="${f(X(px))}" cy="${f(Y(py))}" r="${f(30 * k)}" fill="none" stroke="${col}" stroke-width="6"/>`;
  // Shade from xa to xb over the full height.
  const band = (xa, xb, k, col = W.BRASS_L) =>
    St.g(
      k,
      `<rect x="${f(X(xa))}" y="${y - h}" width="${f(X(xb) - X(xa))}" height="${h}" fill="${col}"/>`,
    );
  return { X, Y, axes, cross, join, ring, band, all };
};
