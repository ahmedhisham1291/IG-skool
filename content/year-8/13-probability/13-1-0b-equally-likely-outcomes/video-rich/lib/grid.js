// The one picture of the lesson: the grid. The first object goes along the bottom, the second up
// the side, both counted from the bottom left, so a place is read like a point on a graph. A place
// holds a cross or a total; a loop goes round the places wanted.
window.Grid = (() => {
  const f = (n) => n.toFixed(1);
  const T = HUD.T;
  const INK = '#0F2542';
  // g: { x, y (bottom left corner), c (cell), cols, rows, bottom, side } and, for the drawing:
  // ax, ay (0..1: the bottom and the side labels), hotX, hotY (a value to ring), ringSide,
  // lines (0..1), cross(a, b) 0..1, val(a, b) [text, 0..1], fill(a, b) colour, dim(a, b) 0..1.
  const centre = (g, a, b) => [
    g.x + (g.cols.indexOf(a) + 0.5) * g.c,
    g.y - (g.rows.indexOf(b) + 0.5) * g.c,
  ];
  function draw(g) {
    const W = g.cols.length * g.c,
      H = g.rows.length * g.c;
    let s = '';
    g.cols.forEach((a, i) =>
      g.rows.forEach((b, j) => {
        const col = g.fill && g.fill(a, b);
        if (col)
          s += `<rect x="${g.x + i * g.c}" y="${g.y - (j + 1) * g.c}" width="${g.c}" height="${g.c}" fill="${col}"/>`;
      }),
    );
    const lk = g.lines ?? 1;
    if (lk > 0) {
      let d = '';
      for (let i = 0; i <= g.cols.length; i++) d += `M ${g.x + i * g.c} ${g.y} v ${-H} `;
      for (let j = 0; j <= g.rows.length; j++) d += `M ${g.x} ${g.y - j * g.c} h ${W} `;
      s += `<path d="${d}" stroke="#C3CEDB" stroke-width="3" opacity="${lk.toFixed(3)}"/>`;
    }
    const axis = (k, inner) => (k > 0 ? `<g opacity="${k.toFixed(3)}">${inner}</g>` : '');
    let bx = `<path d="M ${g.x} ${g.y} h ${W}" stroke="${INK}" stroke-width="6"/>`;
    g.cols.forEach((a) => {
      const [x] = centre(g, a, g.rows[0]);
      if (g.hotX === a)
        bx += `<circle cx="${x}" cy="${g.y + 34}" r="31" fill="#FBF0D9" stroke="#8A6A24" stroke-width="4"/>`;
      bx += T(x, g.y + 50, a, { size: 46 });
    });
    bx += T(g.x + W / 2, g.y + 108, g.bottom, { size: 46, fill: '#1C6FB7' });
    s += axis(g.ax ?? 1, bx);
    let sd = `<path d="M ${g.x} ${g.y} v ${-H}" stroke="${INK}" stroke-width="6"/>`;
    g.rows.forEach((b) => {
      const y = centre(g, g.cols[0], b)[1];
      if (g.hotY === b)
        sd += `<circle cx="${g.x - 38}" cy="${y}" r="31" fill="#FBF0D9" stroke="#8A6A24" stroke-width="4"/>`;
      sd += T(g.x - 38, y + 16, b, { size: 46 });
    });
    const sx = g.x - 100,
      sy = g.y - H / 2;
    if (g.ringSide > 0) {
      const w = HUD.tw(g.side, 46) + 60;
      sd += `<rect x="${sx - 50}" y="${sy - w / 2}" width="70" height="${w}" rx="35" fill="#FBF0D9" stroke="#8A6A24" stroke-width="5" opacity="${g.ringSide.toFixed(3)}"/>`;
    }
    sd += T(sx, sy, g.side, {
      size: 46,
      fill: '#8A6A24',
      extra: ` transform="rotate(-90 ${sx} ${sy})"`,
    });
    s += axis(g.ay ?? 1, sd);
    g.cols.forEach((a) =>
      g.rows.forEach((b) => {
        const [x, y] = centre(g, a, b);
        const op = 1 - 0.8 * (g.dim ? g.dim(a, b) : 0);
        const k = g.cross ? g.cross(a, b) : 0;
        const r = g.c * 0.17 * (0.6 + 0.4 * k);
        if (k > 0)
          s += `<path d="M ${f(x - r)} ${f(y - r)} l ${f(2 * r)} ${f(2 * r)} m 0 ${f(-2 * r)} l ${f(-2 * r)} ${f(2 * r)}" stroke="${INK}" stroke-width="9" stroke-linecap="round" opacity="${(k * op).toFixed(3)}"/>`;
        const v = g.val && g.val(a, b);
        if (v && v[1] > 0)
          s += `<g opacity="${(v[1] * op).toFixed(3)}">${T(x, y + g.c * 0.17, v[0], { size: g.c * 0.48 })}</g>`;
      }),
    );
    return s;
  }
  // A loop round every place where holds(a, b): the outline of those cells.
  function loop(g, holds, k, col = '#0E7A5B') {
    if (k <= 0) return '';
    let d = '';
    const at = (i, j) =>
      i >= 0 && j >= 0 && i < g.cols.length && j < g.rows.length && holds(g.cols[i], g.rows[j]);
    g.cols.forEach((_, i) =>
      g.rows.forEach((__, j) => {
        if (!at(i, j)) return;
        const x = g.x + i * g.c,
          y = g.y - (j + 1) * g.c;
        if (!at(i, j + 1)) d += `M ${x} ${y} h ${g.c} `;
        if (!at(i, j - 1)) d += `M ${x} ${y + g.c} h ${g.c} `;
        if (!at(i - 1, j)) d += `M ${x} ${y} v ${g.c} `;
        if (!at(i + 1, j)) d += `M ${x + g.c} ${y} v ${g.c} `;
      }),
    );
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${k.toFixed(3)}"/>`;
  }
  // A long thin loop along a line of places, drawn from the first place to the last.
  function capsule(g, from, to, u, col = '#0E7A5B') {
    if (u <= 0) return '';
    const p = centre(g, ...from),
      q = centre(g, ...to),
      r = g.c * 0.36;
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) * u,
      an = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
    return `<rect x="${f(-r)}" y="${f(-r)}" width="${f(L + 2 * r)}" height="${f(2 * r)}" rx="${f(r)}" fill="none" stroke="${col}" stroke-width="9" transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(an)})"/>`;
  }
  // The walk to a place: along the bottom (u 0..1), then up the side (v 0..1).
  function walk(g, a, b, u, v) {
    if (u <= 0) return '';
    const [x, y] = centre(g, a, b);
    const px = g.x + (x - g.x) * u,
      py = g.y + (y - g.y) * v;
    return `<path d="M ${g.x} ${g.y} H ${f(px)} V ${f(py)}" fill="none" stroke="#C23B3B" stroke-width="9" stroke-linecap="round" stroke-dasharray="4 18"/><circle cx="${f(px)}" cy="${f(py)}" r="17" fill="#C23B3B" stroke="${INK}" stroke-width="4"/>`;
  }
  const PIPS = {
    1: [[0, 0]],
    2: [
      [-1, 1],
      [1, -1],
    ],
    3: [
      [-1, 1],
      [0, 0],
      [1, -1],
    ],
    4: [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    5: [
      [-1, -1],
      [1, -1],
      [0, 0],
      [-1, 1],
      [1, 1],
    ],
    6: [
      [-1, -1],
      [1, -1],
      [-1, 0],
      [1, 0],
      [-1, 1],
      [1, 1],
    ],
  };
  // A dice face centred at (x, y); blue for the first dice, brass for the second.
  const die = (x, y, s, n, col) =>
    `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.2}" fill="#FFFFFF" stroke="${col}" stroke-width="${s * 0.07}"/>${PIPS[n].map(([a, b]) => `<circle cx="${x + a * s * 0.25}" cy="${y + b * s * 0.25}" r="${s * 0.09}" fill="${INK}"/>`).join('')}`;
  // A fraction: its bar is centred at height y - size * 0.35, like the middle of a line of text.
  function frac(x, y, n, d, size, fill = INK) {
    const w = Math.max(HUD.tw(String(n), size), HUD.tw(String(d), size)) + size * 0.3;
    const m = y - size * 0.35;
    return `${T(x + w / 2, m - size * 0.2, n, { size, fill })}<path d="M ${x} ${m} h ${w}" stroke="${fill}" stroke-width="${size * 0.09}"/>${T(x + w / 2, m + size * 0.92, d, { size, fill })}`;
  }
  // A fair spinner: n equal sectors numbered 1 to n, clockwise from the top.
  function spinner(x, y, r, n, turn) {
    const cols = ['#E6C25A', '#93D1B0', '#93C3EA', '#F0A8A2', '#C7B6EA'];
    const at = (v, q) => [x + q * Math.sin(v * 2 * Math.PI), y - q * Math.cos(v * 2 * Math.PI)];
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = at(i / n, r),
        b = at((i + 1) / n, r),
        m = at((i + 0.5) / n, r * 0.64);
      s += `<path d="M ${x} ${y} L ${f(a[0])} ${f(a[1])} A ${r} ${r} 0 0 1 ${f(b[0])} ${f(b[1])} Z" fill="${cols[i]}" stroke="${INK}" stroke-width="4"/>${T(m[0], m[1] + r * 0.13, i + 1, { size: r * 0.38 })}`;
    }
    return `${s}<g transform="rotate(${f(turn)} ${x} ${y})"><path d="M ${x} ${y - r * 0.5} l 13 26 h -26 Z M ${x} ${y - r * 0.4} V ${y}" fill="#C23B3B" stroke="#C23B3B" stroke-width="7"/></g><circle cx="${x}" cy="${y}" r="11" fill="${INK}"/>`;
  }
  return { draw, loop, capsule, walk, die, frac, spinner, centre };
})();
