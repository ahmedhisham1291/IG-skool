// The four charts of the same votes. The bars are one drawing that moves: the total bar is the 8A
// part with the 8B part on top of it, the dual chart puts the parts side by side, and the compound
// chart puts them back, each part in its own colour.
window.Charts = (() => {
  const W = Work;
  const f = (n) => n.toFixed(1);
  const ONE = '#BBD9F0', // one colour for the total
    CA = '#7FB3DC', // 8A
    CB = '#F0C96A'; // 8B
  const SLICE = ['#7FB3DC', '#F2B8A0', '#F0C96A', '#A9D6A5'];
  const mixHex = (p, q, k) => {
    const c = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const [x, y] = [c(p), c(q)];
    return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`;
  };
  const rect = (x, y, w, h, fill, sw = 4) =>
    h <= 0.5
      ? ''
      : `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" stroke="${W.INK}" stroke-width="${sw}"/>`;
  // o: x, y (the corner of the axes), w, h, max, step, names, size, title of the axis up.
  function frame(o, k = 1) {
    const lab = { fam: 'Inter', weight: 500, size: o.size || 34, fill: W.INK2 };
    let s = '';
    for (let v = 0; v <= o.max; v += o.step) {
      const y = o.y - (v / o.max) * o.h;
      s +=
        (v
          ? `<path d="M ${o.x} ${f(y)} H ${o.x + o.w}" stroke="${W.LINE}" stroke-width="2.5"/>`
          : '') + HUD.T(o.x - 18, y + 12, String(v), { ...lab, anchor: 'end' });
    }
    if (o.up)
      s += `<g transform="translate(${o.x - 92} ${o.y - o.h / 2}) rotate(-90)">${HUD.T(0, 0, o.up, { ...lab, size: 38, fill: W.INK })}</g>`;
    return St.g(k, s);
  }
  const axes = (o, k = 1) =>
    St.g(
      k,
      `<path d="M ${o.x} ${o.y - o.h - 16} V ${o.y} H ${o.x + o.w + 12}" fill="none" stroke="${W.INK}" stroke-width="5"/>`,
    );
  // grow(i) and side(i) go from 0 to 1 for each club; colour goes from one colour to two.
  function bars(o, p) {
    const n = o.a.length,
      slot = o.w / n,
      bw = slot * (o.fill || 0.62);
    let s = '';
    for (let i = 0; i < n; i++) {
      const cx = o.x + slot * (i + 0.5),
        g = p.grow ? p.grow(i) : 1,
        u = p.side ? p.side(i) : 0,
        c = p.colour ? p.colour(i) : 0;
      const ha = (o.a[i] / o.max) * o.h * g,
        hb = (o.b[i] / o.max) * o.h * g;
      const w = K.lerp(bw, bw / 2, u);
      const lift = 70 * Math.sin(Math.PI * u);
      const x0 = cx - bw / 2;
      if (c <= 0) s += rect(x0, o.y - ha - hb, bw, ha + hb, p.hi && p.hi(i) ? W.BRASS : ONE);
      else {
        s += rect(x0, o.y - ha, w, ha, mixHex(ONE, CA, c));
        s += rect(K.lerp(x0, cx, u), o.y - hb - K.lerp(ha, 0, u) - lift, w, hb, mixHex(ONE, CB, c));
      }
      if (o.names)
        s += St.g(
          p.name ? p.name(i) : 1,
          HUD.T(cx, o.y + 54, o.names[i], { size: o.nsize || 46, fill: W.INK }),
        );
    }
    return s;
  }
  // The place of a club's bar: its middle, its two halves and the height of a value.
  const spot = (o, i) => {
    const slot = o.w / o.a.length,
      bw = slot * (o.fill || 0.62),
      cx = o.x + slot * (i + 0.5);
    return { cx, bw, left: cx - bw / 4, right: cx + bw / 4, y: (v) => o.y - (v / o.max) * o.h };
  };
  const pt = (cx, cy, r, deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  function slice(cx, cy, r, from, to, fill, sw = 5) {
    if (to - from <= 0.05) return '';
    if (to - from >= 359.9)
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${W.INK}" stroke-width="${sw}"/>`;
    const [x0, y0] = pt(cx, cy, r, from),
      [x1, y1] = pt(cx, cy, r, to);
    return `<path d="M ${f(cx)} ${f(cy)} L ${f(x0)} ${f(y0)} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)} Z" fill="${fill}" stroke="${W.INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  // A pie of shares, in the order given; k(i) opens each slice from 0 to 1.
  function pie(cx, cy, r, shares, o = {}) {
    const all = D.sum(shares);
    let at = 0,
      s = '';
    shares.forEach((v, i) => {
      const d = (v / all) * 360,
        k = o.k ? o.k(i) : 1;
      s += slice(cx, cy, r, at, at + d * k, (o.cols || SLICE)[i % 5], o.sw || 5);
      at += d;
    });
    return s;
  }
  const key = (x, y, k, parts) =>
    St.g(
      k,
      parts
        .map(
          ([c, t], i) =>
            `<rect x="${x}" y="${y - 36 + i * 74}" width="52" height="48" rx="6" fill="${c}" stroke="${W.INK}" stroke-width="4"/>` +
            HUD.T(x + 74, y + 4 + i * 74, t, { size: 50, anchor: 'start' }),
        )
        .join(''),
    );
  return { ONE, CA, CB, SLICE, frame, axes, bars, spot, pt, slice, pie, key, rect };
})();
