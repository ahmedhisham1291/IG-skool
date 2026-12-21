// The stem-and-leaf diagram drawn step by step on a white sheet: the stems in a column, the
// vertical line, each leaf written in its row with the leaves lined up in columns, the key, and
// the marks used to read it (a ring round a leaf, a row picked out, the count of the values in
// order). Also the raw list of values that are crossed off as they are placed. Timed by the caller.
window.SL = (() => {
  const { ease, prog } = K;
  const { T } = HUD;
  const { INK, INK2, LINE, BRASS, SKY_D } = Work;
  const f = (n) => n.toFixed(1);
  const fi = (t, a, d = 0.35) => (a == null ? 0 : ease.out(prog(t, a, d)));
  const g = (k, body) => (k <= 0.001 ? '' : `<g opacity="${k.toFixed(3)}">${body}</g>`);

  // Where leaf i of row r sits.
  const pos = (o, r, i) => ({
    x: o.x + (o.sw ?? 70) + 34 + i * (o.cw ?? 52),
    y: o.y + r * (o.rh ?? 64),
  });

  // o: x, y (baseline of the first row), rows [{ stem, leaves }], rh, sw, cw, size,
  // at.frame (stems and line), leafAt(r, i) (null: not written yet), ring [{ r, i, a, col }],
  // rowMark { r, n, a, col }, count { a, d, upto } (the order number above each leaf, up to upto), key { a, text, x },
  // leafCol(r, i) for a leaf's colour.
  function diagram(t, o) {
    const rh = o.rh ?? 64,
      sw = o.sw ?? 70,
      size = o.size ?? 44;
    let s = '';
    const n = o.rows.length;
    if (o.rowMark && t >= o.rowMark.a)
      for (let r = o.rowMark.r; r < o.rowMark.r + (o.rowMark.n ?? 1); r++) {
        const y = o.y + r * rh;
        s += `<rect x="${o.x - 14}" y="${f(y - size * 0.95)}" width="${o.w ?? 560}" height="${f(size * 1.3)}" rx="12" fill="${o.rowMark.col}" opacity="${(0.14 * fi(t, o.rowMark.a)).toFixed(3)}"/>`;
      }
    o.rows.forEach((r, ri) => {
      const a = o.at.frame + ri * 0.15;
      s += g(
        fi(t, a),
        T(o.x + sw - 18, o.y + ri * rh, String(r.stem), { anchor: 'end', size, fill: INK }),
      );
    });
    const u = ease.io(prog(t, o.at.frame, 0.6));
    if (u > 0)
      s += `<path d="M ${o.x + sw} ${f(o.y - size * 0.95)} V ${f(o.y - size * 0.95 + (n * rh - rh * 0.2) * u)}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
    let k = 0;
    o.rows.forEach((r, ri) =>
      r.leaves.forEach((leaf, li) => {
        const a = o.leafAt(ri, li);
        const p = pos(o, ri, li);
        k++;
        if (a == null || t < a) return;
        const col = o.leafCol ? o.leafCol(ri, li) : SKY_D;
        s += g(fi(t, a), T(p.x, p.y, String(leaf), { size, fill: col }));
        if (o.count && k <= (o.count.upto ?? Infinity) && t >= o.count.a + (k - 1) * o.count.d)
          s += g(
            fi(t, o.count.a + (k - 1) * o.count.d, 0.25),
            T(p.x, p.y - size * 0.86, String(k), {
              fam: 'Inter',
              weight: 600,
              size: o.count.size ?? 20,
              fill: o.count.col || BRASS,
            }),
          );
      }),
    );
    for (const R of o.ring || []) {
      if (t < R.a) continue;
      const p = pos(o, R.r, R.i);
      const kk = fi(t, R.a, 0.4);
      s += `<circle cx="${f(p.x)}" cy="${f(p.y - size * 0.34)}" r="${f(size * 0.62 * kk)}" fill="none" stroke="${R.col}" stroke-width="${size > 60 ? 7 : 5}"/>`;
    }
    if (o.key)
      s += g(
        fi(t, o.key.a, 0.5),
        T(o.key.x ?? o.x - 10, o.y + n * rh + (o.key.dy ?? 20), o.key.text, {
          anchor: 'start',
          fam: 'Inter',
          weight: 600,
          size: o.key.size ?? 30,
          fill: INK,
        }),
      );
    return s;
  }

  // The raw values in a row (or wrapped every `per`), each crossed off at done(i).
  function list(t, o) {
    let s = '';
    o.vals.forEach((v, i) => {
      const a = o.at(i);
      if (a == null || t < a) return;
      const x = o.x + (i % o.per) * o.gap,
        y = o.y + Math.floor(i / o.per) * (o.lh ?? 56);
      const d = o.done ? o.done(i) : null;
      const used = d != null && t >= d;
      s += g(fi(t, a), T(x, y, String(v), { size: o.size ?? 38, fill: used ? '#9AA6B5' : INK }));
      if (used) {
        const w = HUD.tw(String(v), o.size ?? 38) / 2 + 6;
        const uu = ease.out(prog(t, d, 0.3));
        s += `<path d="M ${f(x - w)} ${f(y - 12)} L ${f(x - w + 2 * w * uu)} ${f(y - 12)}" stroke="${BRASS}" stroke-width="4" stroke-linecap="round"/>`;
      }
    });
    return s;
  }
  // A thin rule and a muted label, for the parts of a sheet.
  const label = (t, a, x, y, text) =>
    g(
      fi(t, a),
      T(x, y, text, { anchor: 'start', fam: 'Inter', weight: 500, size: 26, fill: INK2 }),
    );
  const rule = (x0, x1, y) => `<path d="M ${x0} ${y} H ${x1}" stroke="${LINE}" stroke-width="2"/>`;
  return { diagram, list, label, rule, pos };
})();
