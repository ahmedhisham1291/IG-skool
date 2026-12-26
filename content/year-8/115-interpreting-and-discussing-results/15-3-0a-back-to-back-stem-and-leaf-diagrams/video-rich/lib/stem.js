// A back-to-back stem-and-leaf diagram drawn from its two sets: the stem in the middle, the right
// set's leaves going right and the left set's leaves going left. Leaves are written one at a time
// in the order of the list, then slide into order, smallest nearest the stem.
window.Stem = (o) => {
  const W = Work;
  const { cx, y, rh, size, step, stems } = o;
  const SETS = { left: o.left, right: o.right };
  const COL = { left: W.SKY_D, right: W.BRASS_D };
  const half = size * 0.8; // half the width of the stem's column
  const f = (n) => n.toFixed(1);
  const rowY = (v) => y + stems.indexOf(Math.floor(v / 10)) * rh;
  const place = (side, i) => cx + (side === 'left' ? -1 : 1) * (half + step * (i + 0.62));
  // For each value: its place in its row as written (raw) and once in order.
  const PLACES = {};
  for (const side of ['left', 'right']) {
    const v = SETS[side].values;
    const rank = v
      .map((x, i) => [x, i])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .map(([, i]) => i);
    const first = o.first && o.first[side] != null ? v.indexOf(o.first[side]) : 0;
    const said = [first, ...v.map((_, i) => i).filter((i) => i !== first)]; // the order they are written in
    PLACES[side] = v.map((x, i) => {
      const same = (j) => Math.floor(v[j] / 10) === Math.floor(x / 10);
      return {
        turn: said.indexOf(i),
        raw: said.slice(0, said.indexOf(i)).filter(same).length,
        sorted: rank.slice(0, rank.indexOf(i)).filter(same).length,
        rank: rank.indexOf(i),
      };
    });
  }
  const top = y - rh * 0.72,
    bottom = y + (stems.length - 1) * rh + rh * 0.34;
  // The stem and its two lines, with the names of the sets above their sides (at `names`).
  function frame(t, a, names = {}) {
    let s = St.g(
      W.fadeIn(t, a),
      `<path d="M ${f(cx - half)} ${f(top)} V ${f(bottom)} M ${f(cx + half)} ${f(top)} V ${f(bottom)}" stroke="${W.INK}" stroke-width="5"/>` +
        stems.map((v, i) => HUD.T(cx, y + i * rh, String(v), { size })).join(''),
    );
    for (const side of ['left', 'right'])
      s += St.g(
        W.fadeIn(t, names[side] ?? a),
        HUD.T(cx + (side === 'left' ? -1 : 1) * (half + 24), top - 22, SETS[side].name, {
          anchor: side === 'left' ? 'end' : 'start',
          size: o.head || 56,
          fill: COL[side],
        }),
      );
    return s;
  }
  // The leaves of one side. p.at(turn): when the leaf written turn-th appears; p.orderAt: when they
  // slide into order (left out: in order from the start); p.hl(rank, value): a ring's colour.
  function leaves(t, side, p) {
    const u = p.orderAt == null ? 1 : K.ease.io(K.prog(t, p.orderAt, 1.3));
    return SETS[side].values
      .map((v, i) => {
        const q = PLACES[side][i];
        const k = W.fadeIn(t, p.at(q.turn), 0.3);
        if (k <= 0) return '';
        const x = place(side, K.lerp(q.raw, q.sorted, u));
        const yy =
          rowY(v) - (q.raw === q.sorted ? 0 : Math.sin(Math.PI * u) * rh * 0.2 * (i % 2 ? 1 : -1));
        const hl = p.hl && p.hl(q.rank, v);
        return St.g(
          k,
          (hl
            ? `<circle cx="${f(x)}" cy="${f(yy - size * 0.35)}" r="${f(Math.min(step, rh) * 0.47)}" fill="${hl}" fill-opacity="0.16" stroke="${hl}" stroke-width="5"/>`
            : '') + HUD.T(x, yy, String(v % 10), { size, fill: COL[side] }),
        );
      })
      .join('');
  }
  // A pale band behind one side of one row, over the stem too.
  const rowBand = (stem, side, k) => {
    const w = step * (SETS[side].row(stem).length + 0.3);
    return St.g(
      k,
      `<rect x="${f(side === 'left' ? cx - half - w : cx - half)}" y="${f(y + stems.indexOf(stem) * rh - rh * 0.74)}" width="${f(w + half * 2)}" height="${f(rh * 0.98)}" rx="16" fill="${W.BRASS_L}"/>`,
    );
  };
  return { frame, leaves, rowBand };
};
