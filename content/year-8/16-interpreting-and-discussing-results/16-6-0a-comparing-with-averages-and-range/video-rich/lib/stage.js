// Small helpers for every scene: poses for the kids (P: a named pose, H: holding a prop, by: the
// pose for the time), timed ink text, a table that fills cell by cell and a stacked fraction.
window.St = (() => {
  const W = Work;
  const P = (name, face, turn, extra = {}) => ({ ...Cast.pose(name), face, turn, ...extra });
  const H = (item, face, turn, extra = {}) => ({ ...Kids.holding(item), face, turn, ...extra });
  // Pick the pose for time t from [[from, pose], ...] in order.
  const by = (t, list) => {
    let p = list[0][1];
    for (const [a, q] of list) if (t >= a) p = q;
    return p;
  };
  const op = (t, a, out, d) => W.fadeIn(t, a, d) * (out == null ? 1 : 1 - W.fadeIn(t, out, 0.35));
  const g = (k, body) => (k <= 0.001 ? '' : `<g opacity="${k.toFixed(3)}">${body}</g>`);
  // Ink text that fades in at a (and out at o.out, when given). o.j: Jost, for numbers and titles.
  function ink(t, a, x, y, s, o = {}) {
    return g(
      op(t, a, o.out, o.d || 0.4),
      HUD.T(x, y, s, {
        anchor: o.anchor || 'start',
        fam: o.j ? 'Jost' : 'Inter',
        weight: o.j ? 600 : 500,
        size: o.size || 40,
        fill: o.fill || W.INK,
      }),
    );
  }
  // A table: cols [{ w, head, at }], rows of texts; at(r, c) is when a cell appears, hl(r, c) an
  // optional fill behind it. (x, y) is the top left; rh the row height.
  function table(t, o) {
    const { x, y, cols, rows } = o;
    const rh = o.rh || 92,
      size = o.size || 54,
      hh = o.hh || 80;
    let s = '',
      cx = x;
    const wAll = cols.reduce((a, c) => a + (t >= c.at ? c.w : 0), 0);
    const H0 = hh + rows.length * rh;
    cols.forEach((c, ci) => {
      const k = W.fadeIn(t, c.at);
      if (k <= 0) return;
      let q = `<rect x="${cx}" y="${y}" width="${c.w}" height="${hh}" fill="#EEF2F7"/>`;
      q += HUD.T(cx + c.w / 2, y + hh * 0.64, c.head, {
        fam: 'Inter',
        weight: 600,
        size: o.hs || 34,
        fill: W.INK2,
      });
      rows.forEach((r, ri) => {
        const yy = y + hh + ri * rh;
        const fill = o.hl && o.hl(ri, ci);
        if (fill) q += `<rect x="${cx}" y="${yy}" width="${c.w}" height="${rh}" fill="${fill}"/>`;
        q += g(
          W.fadeIn(t, o.at(ri, ci)),
          HUD.T(cx + c.w / 2, yy + rh / 2 + size * 0.35, String(r[ci]), {
            size,
            fill: (o.col && o.col(ri, ci)) || W.INK,
          }),
        );
      });
      if (ci > 0) q += `<path d="M ${cx} ${y} V ${y + H0}" stroke="${W.LINE}" stroke-width="2.5"/>`;
      s += g(k, q);
      cx += c.w;
    });
    let lines = `<rect x="${x}" y="${y}" width="${wAll}" height="${H0}" fill="none" stroke="#AEBBCB" stroke-width="3"/>`;
    rows.forEach((r, ri) => {
      lines += `<path d="M ${x} ${y + hh + ri * rh} h ${wAll}" stroke="${W.LINE}" stroke-width="2.5"/>`;
    });
    return s + g(W.fadeIn(t, cols[0].at), lines);
  }
  // A stacked fraction centred at x, its bar on the middle line of the text at baseline y.
  function frac(t, a, x, y, n, d, o = {}) {
    const size = o.size || 60,
      w = Math.max(HUD.tw(String(n), size), HUD.tw(String(d), size)) + 16,
      my = y - size * 0.33;
    const c = { size, fill: o.fill || W.INK };
    return g(
      op(t, a, o.out),
      HUD.T(x, my - size * 0.22, String(n), c) +
        HUD.T(x, my + size * 0.95, String(d), c) +
        `<path d="M ${(x - w / 2).toFixed(1)} ${my.toFixed(1)} h ${w.toFixed(1)}" stroke="${c.fill}" stroke-width="5"/>`,
    );
  }
  // A line of working in parts, each shown when the voice says it: parts [[time, text], ...].
  function sum(t, x, y, parts, o = {}) {
    let at = x;
    return parts
      .map(([a, txt, fill]) => {
        const q = ink(t, a, at, y, txt, { j: 1, ...o, fill: fill || o.fill });
        at += HUD.tw(txt + ' ', o.size || 40);
        return q;
      })
      .join('');
  }
  return { P, H, by, ink, op, g, table, frac, sum };
})();
