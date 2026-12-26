// The lesson's picture: a plank marked in minutes with one block on it for every morning, and the
// card that collects a route's four statistics.
window.Plank = (o) => {
  const W = Work;
  const f = (n) => n.toFixed(1);
  const { x, y, w, d, b } = o; // b: the size of a block; d: the grouped data
  const X = (v) => x + ((v - d.low) / (d.high - d.low)) * w;
  const COLS = ['#BBD9F0', '#E8CF9C', '#BFE3D2', '#E9C3C3'];
  // The plank with its scale, and thin lines where one class ends and the next begins.
  function plank(k = 1, lines = 0) {
    let s = `<rect x="${x - 26}" y="${y}" width="${w + 52}" height="34" rx="8" fill="#C58A4B" stroke="${W.INK}" stroke-width="4"/>`;
    [d.low, ...d.classes.map((c) => c[1])].forEach((v) => {
      s += `<path d="M ${f(X(v))} ${y} v 34" stroke="${W.INK}" stroke-width="4"/>`;
      s += HUD.T(X(v), y + 82, String(v), { size: 42, fill: W.INK });
      s += St.g(
        lines,
        `<path d="M ${f(X(v))} ${y - 6} v -${o.tall || 380}" stroke="#AEBBCB" stroke-width="3" stroke-dasharray="10 10"/>`,
      );
    });
    s += HUD.T(x + w / 2, y + 128, o.title || 'Delay (minutes)', {
      fam: 'Inter',
      weight: 500,
      size: 36,
      fill: W.INK,
    });
    return St.g(k, s);
  }
  const one = (cx, cy, col, k = 1, txt = '', ring = null) =>
    St.g(
      k,
      `<rect x="${f(cx - b / 2 + 2)}" y="${f(cy - b / 2 + 2)}" width="${b - 4}" height="${b - 4}" rx="7" fill="${col}" stroke="${ring || W.INK}" stroke-width="${ring ? 7 : 3}"/>` +
        (txt === '' ? '' : HUD.T(cx, cy + b * 0.2, txt, { size: b * 0.56, fill: W.INK })),
    );
  // Where block j of class i stands: in a pile over its class (4 in a row), or stacked over v(i).
  const pile = (i, j) => {
    const n = Math.min(4, d.freq[i] - 4 * Math.floor(j / 4));
    const mid = X((d.classes[i][0] + d.classes[i][1]) / 2);
    return [mid + ((j % 4) - (n - 1) / 2) * b, y - b / 2 - Math.floor(j / 4) * b];
  };
  const stack = (v, j) => [X(v), y - b / 2 - j * b];
  // Every block; pos(i, j, rank) gives [x, y], k(i, j, rank) how much of it shows, p the extras.
  function blocks(pos, k = () => 1, p = {}) {
    let s = '',
      rank = 0;
    d.freq.forEach((n, i) => {
      for (let j = 0; j < n; j++, rank++) {
        const kk = k(i, j, rank);
        if (kk <= 0) continue;
        const [cx, cy] = pos(i, j, rank);
        s += one(
          cx,
          cy - (1 - kk) * 60,
          COLS[i],
          kk,
          p.txt ? p.txt(i, j, rank) : '',
          p.ring && p.ring(i, j, rank),
        );
      }
    });
    return s;
  }
  return { X, COLS, plank, blocks, pile, stack, one };
};
// The card of one route: its four statistics, each written when the voice gives it.
window.StatCard = (t, x, y, title, col, pale, rows, o = {}) => {
  const W = Work;
  const w = o.w || 620,
    rh = o.rh || 92;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${96 + rows.length * rh}" rx="24" fill="${pale}" stroke="${col}" stroke-width="4"/>`;
  s += HUD.T(x + 32, y + 64, title, { anchor: 'start', size: 50, fill: col });
  rows.forEach(([label, value, at, hl], i) => {
    const yy = y + 96 + i * rh;
    if (hl)
      s += `<rect x="${x + 10}" y="${yy + 4}" width="${w - 20}" height="${rh - 8}" rx="14" fill="#FFFFFF" stroke="${col}" stroke-width="4"/>`;
    s += HUD.T(x + 32, yy + rh * 0.62, label, {
      anchor: 'start',
      fam: 'Inter',
      weight: 500,
      size: 34,
      fill: W.INK2,
    });
    s += St.g(
      W.fadeIn(t, at),
      HUD.T(x + w - 30, yy + rh * 0.64, value, { anchor: 'end', size: 46, fill: W.INK }),
    );
  });
  return St.g(o.k ?? 1, s);
};
