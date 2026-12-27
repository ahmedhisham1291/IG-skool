// The pie charts of the slides: slices in the order given, from the top, clockwise.
window.Charts = (() => {
  const W = Work;
  const f = (n) => n.toFixed(1);
  const SLICE = ['#7FB3DC', '#F2B8A0', '#F0C96A', '#A9D6A5'];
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
  return { SLICE, pt, slice, pie };
})();
