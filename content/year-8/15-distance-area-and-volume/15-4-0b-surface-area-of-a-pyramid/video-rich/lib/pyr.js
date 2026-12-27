// The pyramids of the lesson, drawn to scale: with a square base or a triangular one. Each opens into
// its net: the faces move from the solid to their places flat on the table, A in the middle.
window.Pyr = (() => {
  const W = Work;
  const { J, OUT, face } = Wrap;
  const COL = { A: '#F7E6B4', B: '#EDC75F', C: '#D3A63C', D: '#D3A63C', E: '#EDC75F' };
  const PAPER = { A: '#EAF4FB', B: '#A9CBEA', C: '#7FB4E0', D: '#7FB4E0', E: '#A9CBEA' };

  // The faces as lists of corners between the solid in frame F (k 0) and the net (k 1), whose base has
  // its middle at pixel (N.x, N.y), N.u pixels a unit. q: { b, f, up }, with h too for a triangle base.
  function faces(F, q, N, k) {
    const { b, f } = q;
    const base = q.h
      ? [
          [0, 0],
          [b, 0],
          [b / 2, q.h],
        ]
      : [
          [0, 0],
          [b, 0],
          [b, b],
          [0, b],
        ];
    const n = base.length;
    const mx = b / 2,
      my = q.h ? q.h / 3 : b / 2; // where the point stands
    const up = q.up ?? Math.sqrt(f * f - my * my);
    const net = ([x, y]) => [N.x + (x - mx) * N.u, N.y - (y - my) * N.u];
    const mix = (solid, flat) => {
      const p = F.P(...solid),
        r = net(flat);
      return [K.lerp(p[0], r[0], k), K.lerp(p[1], r[1], k)];
    };
    const out = { A: base.map((v) => mix([v[0], 0, v[1]], v)) };
    base.forEach((v, i) => {
      const w = base[(i + 1) % n];
      const m = [(v[0] + w[0]) / 2, (v[1] + w[1]) / 2],
        d = Math.hypot(m[0] - mx, m[1] - my);
      const tip = [m[0] + ((m[0] - mx) / d) * f, m[1] + ((m[1] - my) / d) * f];
      out['BCDE'[i]] = [mix([v[0], 0, v[1]], v), mix([w[0], 0, w[1]], w), mix([mx, up, my], tip)];
    });
    return out;
  }
  // Draws the pyramid, back to front. o.on(name): 0..1 how strongly a face is lit; o.col: colours.
  function draw(F, q, N, k, o = {}) {
    const P = faces(F, q, N, k),
      col = o.col || COL;
    let s = '';
    for (const name of q.h ? ['D', 'A', 'C', 'B'] : ['D', 'E', 'A', 'C', 'B']) {
      s += face(P[name], col[name], { sw: o.sw ?? 5 });
      const on = o.on ? o.on(name) : 0;
      if (on > 0) s += face(P[name], '#FFF3CF', { fo: 0.6 * on, stroke: '#C23B3B', sw: 9 });
    }
    return o.op == null ? s : `<g opacity="${o.op.toFixed(3)}">${s}</g>`;
  }
  // The solid alone, for a picture that never opens.
  const solid = (F, q, o) => draw(F, q, { x: 0, y: 0, u: 1 }, 0, o);
  // A dashed line between two pixels, drawn on from time a.
  function dash(t, a, p, r, col = '#C23B3B', sw = 8, gap = '16 12') {
    const u = K.ease.io(K.prog(t, a, 0.6));
    return u <= 0
      ? ''
      : `<path d="M ${p[0].toFixed(1)} ${p[1].toFixed(1)} L ${(p[0] + (r[0] - p[0]) * u).toFixed(1)} ${(p[1] + (r[1] - p[1]) * u).toFixed(1)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${gap}"/>`;
  }
  // The museum: a wall with two columns and a picture, down to y.
  function museum(y) {
    let s = `<rect width="1920" height="${y}" fill="#EFE6D6"/><rect y="${y - 26}" width="1920" height="26" fill="#CDBB98"/>`;
    for (const x of [40, 1760])
      s += `<rect x="${x}" y="60" width="120" height="${y - 60}" fill="#FBF7EE" stroke="${OUT}" stroke-width="4"/><path d="M ${x + 35} 76 V ${y - 20} M ${x + 60} 76 V ${y - 20} M ${x + 85} 76 V ${y - 20}" stroke="#D9CFBB" stroke-width="5"/><rect x="${x - 16}" y="26" width="152" height="40" fill="#FBF7EE" stroke="${OUT}" stroke-width="4"/>`;
    return s;
  }
  // Lines of working, one under the other: [time, text, size, colour, out].
  function rows(t, x, y, list, step = 92) {
    return list
      .map(([at, text, size = 62, col = W.INK, out], i) =>
        text ? St.ink(t, at, x, y + i * step, text, { ...J(size, col), out }) : '',
      )
      .join('');
  }
  const p = (t, a, b) => W.fadeIn(t, a, 0.3) * (b == null ? 1 : 1 - W.fadeIn(t, b, 0.3));
  return { faces, draw, solid, dash, museum, rows, p, PAPER };
})();
