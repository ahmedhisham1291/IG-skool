// The grouped frequency table of the lesson, drawn large on the board (docs/RICH_VIDEO_LAYOUT.md):
// columns appear one by one, each cell at its own time, with a lit row, column or cell while the
// voice talks about it. Also a class drawn as a piece of number line with its midpoint.
window.Tb = (() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  // Widths while few columns are shown and after: a table that uses the board, then makes room.
  const room = (t, at, from, to) => K.lerp(from, to, K.ease.io(K.prog(t, at, 0.6)));
  // o: { x, y, rh, size, headH, rows, cols: [{ w, head: [lines], a, col, cells: [text], at(i) }],
  //      total: [[col, text, at, colour]], totalAt, lit: [{ row, col, from, to, tone }] }
  function table(t, o) {
    const size = o.size || 52,
      rh = o.rh || 90,
      hh = o.headH || 104;
    const xs = [];
    let cx = o.x;
    for (const c of o.cols) {
      xs.push(cx);
      cx += c.w;
    }
    const shown = (c) => W.fadeIn(t, c.a ?? 0, 0.4);
    const kt = o.total ? W.fadeIn(t, o.totalAt ?? 0, 0.4) : 0; // the total row grows in
    const bodyH = rh * o.rows + rh * kt;
    const yRow = (i) => o.y + hh + rh * i;
    let s = '';
    for (const l of o.lit || []) {
      if (t < l.from || t > l.to) continue;
      const k = W.fadeIn(t, l.from, 0.3) * (1 - W.fadeIn(t, l.to - 0.3, 0.3));
      const vis = o.cols.map((c, i) => (shown(c) > 0 ? i : -1)).filter((i) => i >= 0);
      const c0 = l.col ?? 0,
        c1 = l.col ?? vis[vis.length - 1];
      const y0 = l.row == null ? o.y : yRow(l.row),
        h = l.row == null ? hh + rh * o.rows : rh;
      s += `<rect x="${xs[c0]}" y="${y0}" width="${xs[c1] + o.cols[c1].w - xs[c0]}" height="${h}" fill="${l.tone || '#F6E9C9'}" opacity="${k.toFixed(3)}"/>`;
    }
    o.cols.forEach((c, j) => {
      const k = shown(c);
      if (k <= 0) return;
      const mx = xs[j] + c.w / 2;
      let g = `<rect x="${xs[j]}" y="${o.y}" width="${c.w}" height="${hh}" fill="#EAF1F8"/>`;
      c.head.forEach(
        (h, i) =>
          (g += HUD.T(mx, o.y + hh / 2 + 12 + (i - (c.head.length - 1) / 2) * 42, h, {
            fam: 'Inter',
            weight: 600,
            size: 34,
            fill: W.INK2,
          })),
      );
      g += `<rect x="${xs[j]}" y="${o.y}" width="${c.w}" height="${hh + bodyH}" fill="none" stroke="#B8C5D4" stroke-width="2.5"/>`;
      s += `<g opacity="${k.toFixed(3)}">${g}</g>`;
      c.cells.forEach((v, i) => {
        s += ink(t, c.at ? c.at(i) : (c.a ?? 0), mx, yRow(i) + rh / 2 + size * 0.35, v, {
          anchor: 'middle',
          ...J(size, c.col),
        });
      });
    });
    const vis = o.cols.filter((c) => shown(c) > 0);
    const wNow = vis.reduce((a, c) => a + c.w * shown(c), 0);
    for (let i = 0; i <= o.rows; i++)
      s += `<path d="M ${o.x} ${yRow(i)} H ${o.x + wNow}" stroke="#B8C5D4" stroke-width="2.5" opacity="${shown(o.cols[0])}"/>`;
    if (o.total)
      o.total.forEach(([j, text, at, col]) => {
        s += ink(t, at, xs[j] + o.cols[j].w / 2, yRow(o.rows) + rh / 2 + size * 0.35, text, {
          anchor: 'middle',
          ...J(size, col || W.INK),
        });
      });
    return s;
  }
  // One class as a thick piece of number line from a to b, with its two ends marked at `ends` and
  // its midpoint at `at`.
  function classLine(t, o) {
    const k = W.fadeIn(t, o.a, 0.4);
    if (k <= 0) return '';
    const { x, y, w } = o,
      m = x + w / 2;
    let s = `<g opacity="${k.toFixed(3)}"><path d="M ${x} ${y} H ${x + w}" stroke="${W.INK}" stroke-width="8"/>`;
    for (const [px, v] of [
      [x, o.from],
      [x + w, o.to],
    ])
      s += `<path d="M ${px} ${y - 24} V ${y + 24}" stroke="${W.INK}" stroke-width="6"/>${HUD.T(px, y + 78, String(v), { size: 52, fill: W.INK })}`;
    s += '</g>';
    const u = W.fadeIn(t, o.at, 0.5);
    if (u > 0)
      s += `<g opacity="${u.toFixed(3)}"><circle cx="${m}" cy="${y}" r="${(18 * u).toFixed(1)}" fill="${W.BRASS}" stroke="${W.INK}" stroke-width="4"/>${HUD.T(m, y - 40, o.midText || 'midpoint', { size: 44, fill: W.BRASS_D })}</g>`;
    return s;
  }
  return { table, classLine, room, J };
})();
