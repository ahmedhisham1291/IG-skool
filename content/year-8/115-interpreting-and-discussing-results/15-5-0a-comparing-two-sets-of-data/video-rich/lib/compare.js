// The lesson's own drawings: the travel table of the two campuses, the four small charts of the
// "with me" part, and panels. North is blue and South is brass everywhere.
window.Cp = (() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const NC = Ch.COL[0],
    SC = Ch.COL[1],
    ST = W.BRASS_D; // South as text (AA on white)
  const WAY = ['#0E7A5B', '#5B6F8C', '#C9A9DB']; // walk, bus, car: the parts of a bar
  // Rows North and South, columns the ways to travel and the total; cell(r, c) -> [text, time].
  function table(t, o) {
    const { x, y, w0, w, rh, size } = o;
    const heads = [...D.ways, ...(o.total ? ['Total'] : [])];
    const k = W.fadeIn(t, o.a, 0.4);
    if (k <= 0) return '';
    const wAll = w0 + w * heads.length;
    let s = `<rect x="${x}" y="${y}" width="${wAll}" height="${rh}" fill="#EAF1F8"/>`;
    (o.lit || []).forEach(([r, c, from, to]) => {
      if (t < from || t > to) return;
      const cx = c == null ? x : x + w0 + w * c,
        cw = c == null ? wAll : w;
      const cy = r == null ? y : y + rh * (r + 1),
        ch = r == null ? rh * 3 : rh;
      s += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="#F6E9C9" opacity="${W.fadeIn(t, from, 0.3).toFixed(3)}"/>`;
    });
    for (let i = 0; i <= 3; i++)
      s += `<path d="M ${x} ${y + rh * i} H ${x + wAll}" stroke="#B8C5D4" stroke-width="2.5"/>`;
    [0, ...heads.map((_, i) => w0 + w * i), wAll].forEach(
      (dx) =>
        (s += `<path d="M ${x + dx} ${y} V ${y + rh * 3}" stroke="#B8C5D4" stroke-width="2.5"/>`),
    );
    const yy = (r) => y + rh * r + rh / 2 + size * 0.35;
    heads.forEach(
      (h, c) => (s += HUD.T(x + w0 + w * (c + 0.5), yy(0), h, { size: size * 0.85, fill: W.INK2 })),
    );
    s = `<g opacity="${k.toFixed(3)}">${s}</g>`;
    [
      ['North', NC, o.nameAt[0]],
      ['South', ST, o.nameAt[1]],
    ].forEach(([n, col, at], r) => {
      s += ink(t, at, x + 24, yy(r + 1), n, J(size, col));
      heads.forEach((_, c) => {
        const [text, a] = o.cell(r, c);
        s += ink(t, a, x + w0 + w * (c + 0.5), yy(r + 1), text, { anchor: 'middle', ...J(size) });
      });
    });
    return s;
  }
  // A rounded panel; `on` lights it up while it is being talked about.
  const panel = (x, y, w, h, k, on) =>
    k <= 0
      ? ''
      : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="${on ? '#FFFDF8' : '#F5F7FA'}" stroke="${on ? W.BRASS : W.LINE}" stroke-width="${on ? 4 : 2}" opacity="${k.toFixed(3)}"/>`;
  // A key: a coloured square and its name, in a row from (x, y).
  function key(x, y, items, k, size = 36) {
    if (k <= 0) return '';
    let cx = x,
      s = '';
    items.forEach(([n, col]) => {
      s += `<rect x="${cx}" y="${y - size * 0.8}" width="${size}" height="${size}" rx="4" fill="${col}" stroke="${W.INK}" stroke-width="2"/>`;
      s += HUD.T(cx + size * 1.35, y, n, { anchor: 'start', fam: 'Inter', weight: 500, size });
      cx += size * 2.2 + HUD.tw(n, size, 500, 'Inter');
    });
    return `<g opacity="${k.toFixed(3)}">${s}</g>`;
  }
  const small = { fam: 'Inter', weight: 500, size: 32, fill: W.INK2 };
  // Axes with numbered marks: xs and ys are [value, position] pairs.
  function axes(x, y, w, h, tx, ty, xs, ys) {
    let s = '';
    for (const [v, px] of xs)
      s += `<path d="M ${px} ${y} V ${y - h}" stroke="${W.LINE}" stroke-width="2"/>${HUD.T(px, y + 34, String(v), { ...small, size: 28 })}`;
    for (const [v, py] of ys)
      s += `<path d="M ${x} ${py} H ${x + w}" stroke="${W.LINE}" stroke-width="2"/>${HUD.T(x - 10, py + 10, String(v), { ...small, size: 28, anchor: 'end' })}`;
    s += `<path d="M ${x} ${y - h - 12} V ${y} H ${x + w + 12}" fill="none" stroke="${W.INK}" stroke-width="5"/>`;
    s += HUD.T(x + w / 2, y + 72, tx, small);
    return `${s}<g transform="translate(${x - 58} ${y - h / 2}) rotate(-90)">${HUD.T(0, 0, ty, small)}</g>`;
  }
  // A line through points in order, drawn to fraction u, with its points.
  const poly = (P, u, col) => {
    const m = (P.length - 1) * K.clamp(u),
      n = Math.floor(m),
      pts = P.slice(0, n + 1);
    if (n < P.length - 1) {
      const [a, b] = [P[n], P[n + 1]];
      pts.push([a[0] + (b[0] - a[0]) * (m - n), a[1] + (b[1] - a[1]) * (m - n)]);
    }
    return (
      `<polyline points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` +
      P.slice(0, n + 1)
        .map(
          (p) =>
            `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="10" fill="${col}" stroke="#FFFFFF" stroke-width="2"/>`,
        )
        .join('')
    );
  };
  // Two frequency polygons on one grid: points at the midpoints of the classes.
  function polygons(x, y, w, h, u) {
    const X = (v) => x + (w * v) / 50,
      Y = (v) => y - (h * v) / 28;
    const xs = [0, 10, 20, 30, 40, 50].map((v) => [v, X(v)]),
      ys = [10, 20].map((v) => [v, Y(v)]);
    const pts = (f) => D.journey.mid.map((m, i) => [X(m), Y(f[i])]);
    return (
      axes(x, y, w, h, 'time (minutes)', 'frequency', xs, ys) +
      poly(pts(D.journey.north), u, NC) +
      poly(pts(D.journey.south), u, SC)
    );
  }
  // The back-to-back stem-and-leaf diagram: North's leaves run outwards to the left.
  function backToBack(cx, y, rh, size, u) {
    const L = D.quiz.leaves('north'),
      R = D.quiz.leaves('south');
    let s = HUD.T(cx - 60, y - rh * 0.95, 'North', { anchor: 'end', size: size * 0.85, fill: NC });
    s += HUD.T(cx + 60, y - rh * 0.95, 'South', { anchor: 'start', size: size * 0.85, fill: ST });
    D.quiz.stems.forEach((st, i) => {
      const k = K.clamp(u * 4 - i),
        yy = y + i * rh;
      if (k <= 0) return;
      let r = HUD.T(cx, yy, String(st), { size, fill: W.INK });
      L[i].forEach((v, j) => (r += HUD.T(cx - 68 - j * 46, yy, String(v), { size, fill: NC })));
      R[i].forEach((v, j) => (r += HUD.T(cx + 68 + j * 46, yy, String(v), { size, fill: ST })));
      s += `<g opacity="${k.toFixed(3)}">${r}</g>`;
    });
    for (const d of [-34, 34])
      s += `<path d="M ${cx + d} ${y - rh * 0.7} V ${y + rh * 3 + 12}" stroke="${W.INK}" stroke-width="4"/>`;
    const [a, b] = [D.quiz.north[0], D.quiz.south[0]];
    return s + HUD.T(cx, y + rh * 3 + 64, `Key: ${a % 10} | 1 | ${b % 10} is ${a} and ${b}`, small);
  }
  function scatter(x, y, w, h, u) {
    const X = (v) => x + (w * v) / 8,
      Y = (v) => y - (h * v) / 48;
    const pts = D.trips.map(([a, b]) => [X(a), Y(b)]);
    const xs = [0, 2, 4, 6, 8].map((v) => [v, X(v)]),
      ys = [10, 20, 30, 40].map((v) => [v, Y(v)]);
    return (
      axes(x, y, w, h, 'distance (km)', 'time (min)', xs, ys) +
      pts
        .map(
          (p, i) =>
            `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(11 * K.clamp(u * pts.length - i)).toFixed(1)}" fill="${W.INK}"/>`,
        )
        .join('')
    );
  }
  // Two time series graphs on the same axes.
  function series(x, y, w, h, u) {
    const X = (i) => x + 30 + ((w - 50) * i) / 5;
    const pts = (f) => f.map((v, i) => [X(i), y - (h * v) / 40]);
    const ys = [10, 20, 30, 40].map((v) => [v, y - (h * v) / 40]);
    let s = axes(x, y, w, h, '', 'riders', [], ys);
    D.riders.months.forEach((m, i) => (s += HUD.T(X(i), y + 40, m, { ...small, size: 28 })));
    return s + poly(pts(D.riders.north), u, NC) + poly(pts(D.riders.south), u, SC);
  }
  return { J, NC, SC, ST, WAY, table, panel, key, polygons, backToBack, scatter, series };
})();
