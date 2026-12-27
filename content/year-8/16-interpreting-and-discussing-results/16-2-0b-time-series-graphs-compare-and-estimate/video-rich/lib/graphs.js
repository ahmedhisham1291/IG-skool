// The four graphs of this lesson, each on its own pair of axes, and one drawing for a whole line: the
// points come at the times `at`, the joins between tj and tj + d.
window.Graphs = (() => {
  const W = Work;
  const make = (o) => ({ ...o, ...Plot(o) });
  const upTo = (n, by) => Array.from({ length: n / by + 1 }, (_, i) => i * by);
  const base = { x: 230, y: 790, x0: 0, y0: 0 };
  const COL = {
    juice: '#1C6FB7',
    choc: '#8B4A1F',
    tea: '#B5521B',
    sun: '#C28A1E',
    dark: '#4A5D78',
  };
  const G = {
    drinks: make({
      ...base,
      w: 1060,
      h: 620,
      x1: 6.6,
      y1: 50,
      xt: [1, 2, 3, 4, 5, 6],
      yt: upTo(50, 10),
      across: 'Week',
      up: 'Cups sold',
    }),
    next: make({
      ...base,
      w: 1000,
      h: 620,
      x1: 7.6,
      y1: 60,
      xt: [1, 2, 3, 4, 5, 6, 7],
      yt: upTo(60, 10),
      across: 'Week',
      up: 'Cups sold',
    }),
    tea: make({
      ...base,
      w: 1020,
      h: 640,
      x1: 21,
      y1: 100,
      xt: [0, 5, 10, 15, 20],
      yt: upTo(100, 10),
      across: 'Time (minutes)',
      up: 'Temperature (°C)',
    }),
    air: make({
      ...base,
      w: 1020,
      h: 620,
      x0: 6,
      x1: 21,
      y1: 30,
      xt: [8, 12, 16, 20],
      xn: { 8: '08:00', 12: '12:00', 16: '16:00', 20: '20:00' },
      yt: upTo(30, 5),
      across: 'Time of day',
      up: 'Temperature (°C)',
    }),
    beans: make({
      ...base,
      w: 860,
      h: 620,
      x1: 5.4,
      y1: 30,
      xt: [1, 2, 3, 4, 5],
      yt: upTo(30, 5),
      across: 'Week',
      up: 'Height (cm)',
    }),
  };
  function series(t, g, pts, o) {
    let s = '';
    const n = pts.length - 1,
      u = o.tj == null ? n : K.prog(t, o.tj, o.d || 1.2) * n;
    for (let i = 0; i < n; i++) s += g.seg(pts[i], pts[i + 1], K.clamp(u - i), o.col, o.sw || 9);
    pts.forEach((p, i) => {
      s += g.dot(p, o.at ? K.pop(t, o.at[i], 0.35) : 1, o.col);
    });
    return s;
  }
  const axes = (g, k = 1) => St.g(k, g.ys(1) + g.xs(1) + g.across(1) + g.up(1));
  // The key: a short piece of line with a point, then the name.
  const key = (k, x, y, col, name) =>
    St.g(
      k,
      `<path d="M ${x} ${y} h 90" stroke="${col}" stroke-width="10" stroke-linecap="round"/><circle cx="${x + 45}" cy="${y}" r="14" fill="${col}" stroke="${W.INK}" stroke-width="4"/>` +
        HUD.T(x + 116, y + 15, name, { size: 46, anchor: 'start' }),
    );
  // A wide arrow from p to q, drawn as u goes from 0 to 1.
  const arrow = (u, x0, y0, x1, y1, col) => {
    if (u <= 0) return '';
    const x = K.lerp(x0, x1, u),
      y = K.lerp(y0, y1, u),
      r = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
    return `<path d="M ${x0} ${y0} L ${x.toFixed(1)} ${y.toFixed(1)}" stroke="${col}" stroke-width="22" stroke-linecap="round" opacity="0.85"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})"><path d="M -10 -38 L 54 0 L -10 38 Z" fill="${col}"/></g>`;
  };
  return { ...G, COL, series, axes, key, arrow };
})();
