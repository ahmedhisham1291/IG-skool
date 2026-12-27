// The party room of the lesson (scene mode, docs/RICH_VIDEO_LAYOUT.md): a wooden table that fills the
// screen and the present on it, a triangular prism drawn to scale, which opens out into its net: the
// five faces move from the solid to their places flat on the table. Lengths are measured ON it.
window.Wrap = (() => {
  const W = Work;
  const OUT = '#0A1A30';
  const LIGHT = '#FFE08A';
  const f = (n) => n.toFixed(1);
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });

  // The table from above: long boards.
  function table(y = 0) {
    let s = `<rect y="${y}" width="1920" height="${1080 - y}" fill="#8A5F3C"/>`;
    let d = '';
    for (let i = 1; y + i * 118 < 1080; i++) d += `M 0 ${y + i * 118} H 1920 `;
    return s + `<path d="${d}" stroke="#744E30" stroke-width="4"/>`;
  }
  // The room behind the table, down to y: a wall, party flags and balloons.
  function room(t, y) {
    let s = `<rect width="1920" height="${y}" fill="#DCE8F2"/>`;
    const C = ['#C23B3B', '#C9A35B', '#0E7A5B', '#1C6FB7'];
    s += `<path d="M 0 30 Q 960 130 1920 30" fill="none" stroke="${OUT}" stroke-width="4"/>`;
    for (let i = 0; i < 24; i++) {
      const x = 24 + i * 80,
        q = x / 1920,
        yy = 30 + 200 * q * (1 - q);
      s += `<path d="M ${x} ${f(yy)} h 40 l -20 40 Z" fill="${C[i % 4]}" stroke="${OUT}" stroke-width="3"/>`;
    }
    [
      [90, 200, 0],
      [180, 160, 1],
      [1760, 170, 2],
      [1850, 210, 3],
    ].forEach(([x, by, c]) => {
      const u = by + 6 * Math.sin(t * 1.3 + x);
      s += `<path d="M ${x} ${f(u + 50)} Q ${x + 14} ${f(u + 90)} ${x} ${y}" fill="none" stroke="${OUT}" stroke-width="3"/><ellipse cx="${x}" cy="${f(u)}" rx="40" ry="50" fill="${C[c]}" stroke="${OUT}" stroke-width="4"/>`;
    });
    return s;
  }

  // An oblique frame: the corner (0, 0, 0) at pixel (x, y), u pixels a unit; z goes back.
  const frame = (x, y, u, dx = 0.62, dy = 0.28) => ({
    u,
    dx,
    dy,
    P: (a, b, c = 0) => [x + (a + c * dx) * u, y - (b + c * dy) * u],
  });
  const path = (list) => list.map(([a, b]) => `${f(a)},${f(b)}`).join(' ');
  const face = (list, fill, o = {}) =>
    `<polygon points="${path(list)}" fill="${fill}" fill-opacity="${o.fo ?? 1}" stroke="${o.stroke || OUT}" stroke-width="${o.sw ?? 5}" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;

  // A prism with the cross-section `pts` (anticlockwise) from depth z0 to z1. The faces that point
  // to the viewer are drawn; sides: one colour per edge, or one for all.
  function prism(F, pts, z0, z1, o = {}) {
    let s = '';
    const n = pts.length;
    if (o.hidden)
      pts.forEach((p) => {
        s += `<path d="M ${path([F.P(p[0], p[1], z0)])} L ${path([F.P(p[0], p[1], z1)])}" stroke="${OUT}" stroke-width="3" stroke-dasharray="10 9" opacity="0.6"/>`;
      });
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % n];
      if ((q[1] - p[1]) * F.dx + (p[0] - q[0]) * F.dy <= 1e-9) return;
      const c = Array.isArray(o.side) ? o.side[i] : o.side || '#D98A3D';
      s += face([F.P(...p, z0), F.P(...q, z0), F.P(...q, z1), F.P(...p, z1)], c, {
        fo: o.fo,
        sw: o.sw,
      });
    });
    s += face(
      pts.map((p) => F.P(...p, z0)),
      o.front || '#F3B562',
      { fo: o.fo, sw: o.sw },
    );
    return o.op == null ? s : `<g opacity="${o.op.toFixed(3)}">${s}</g>`;
  }
  const tri = (b, h, top = b / 2) => [
    [0, 0],
    [b, 0],
    [top, h],
  ];
  const rect = (b, h) => [
    [0, 0],
    [b, 0],
    [b, h],
    [0, h],
  ];

  // A line between two points [x, y, z], drawn on from time a.
  function seg(t, a, F, p, q, o = {}) {
    const u = K.ease.io(K.prog(t, a, o.d ?? 0.6));
    if (u <= 0) return '';
    const A = F.P(...p),
      B = F.P(...q);
    return `<path d="M ${f(A[0])} ${f(A[1])} L ${f(A[0] + (B[0] - A[0]) * u)} ${f(A[1] + (B[1] - A[1]) * u)}" stroke="${o.col || LIGHT}" stroke-width="${o.sw || 12}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  }
  // The right-angle mark on the front face at (x, y), opening to the right (or left).
  function right(t, a, F, x, y, o = {}) {
    const k = W.fadeIn(t, a, 0.3),
      z = o.size ?? 34;
    if (k <= 0) return '';
    const [px, py] = F.P(x, y),
      v = o.down ? 1 : -1;
    return `<path d="M ${f(px + z)} ${f(py)} V ${f(py + v * z)} H ${f(px)}" fill="none" stroke="${o.col || OUT}" stroke-width="${o.sw || 6}" opacity="${k.toFixed(3)}"/>`;
  }
  // A label pill at the point p, moved by (dx, dy) pixels.
  const label = (t, a, F, p, dx, dy, text, tone = 'plain', size = 50, out) => {
    const [x, y] = F.P(...p);
    return HUD.timedPill(t, x + dx, y + dy, text, a, { size, tone, out });
  };
  const pill = (t, a, x, y, text, tone = 'plain', size = 50, out) =>
    HUD.timedPill(t, x, y, text, a, { size, tone, out });

  const card = (k, x = 1080, y = 30, w = 800, h = 890) =>
    k <= 0
      ? ''
      : `<g opacity="${k.toFixed(3)}"><rect x="${x + 5}" y="${y + 9}" width="${w}" height="${h}" rx="26" fill="${OUT}" opacity="0.22"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#FFFFFF" stroke="#C9D3DF" stroke-width="2"/></g>`;

  // The five faces of the prism, base b, height h, sloping sides e, l long: each a list of corners,
  // on the solid (frame F) and flat in the net (its front-left base corner at pixel (nx, ny), u
  // pixels a unit). k: 0 the solid, 1 the net.
  const COL = {
    base: '#C9A35B',
    left: '#E3BC6E',
    right: '#E3BC6E',
    front: '#7CC4F2',
    back: '#7CC4F2',
  };
  function faces(F, q, N, k) {
    const { b, h, l } = q,
      eL = q.eL ?? q.e, // the side of the triangle on the left, and on the right
      eR = q.eR ?? q.e;
    const at = (x, y) => [N.x + x * N.u, N.y - y * N.u];
    const c = q.top ?? b / 2; // where the triangle's top stands: 0 for a right angle on the left
    const raw = {
      base: [[0, 0, 0], [b, 0, 0], [b, 0, l], [0, 0, l], at(0, 0), at(b, 0), at(b, l), at(0, l)],
      left: [
        [c, h, 0],
        [0, 0, 0],
        [0, 0, l],
        [c, h, l],
        at(-eL, 0),
        at(0, 0),
        at(0, l),
        at(-eL, l),
      ],
      right: [
        [b, 0, 0],
        [c, h, 0],
        [c, h, l],
        [b, 0, l],
        at(b, 0),
        at(b + eR, 0),
        at(b + eR, l),
        at(b, l),
      ],
      front: [[0, 0, 0], [b, 0, 0], [c, h, 0], at(0, 0), at(b, 0), at(c, -h)],
      back: [[0, 0, l], [b, 0, l], [c, h, l], at(0, l), at(b, l), at(c, l + h)],
    };
    const out = {};
    for (const [name, p] of Object.entries(raw)) {
      const n = p.length / 2;
      out[name] = p.slice(0, n).map((v, i) => {
        const [x, y] = F.P(...v);
        return [K.lerp(x, p[n + i][0], k), K.lerp(y, p[n + i][1], k)];
      });
    }
    return out;
  }
  // The six faces of a cuboid b by h, l long, from the solid (k 0) to its net (k 1).
  function cuboid(F, q, N, k, fill) {
    const { b, h, l } = q;
    const at = (x, y) => [N.x + x * N.u, N.y - y * N.u];
    const flat = (x, y, w, d) => [at(x, y), at(x + w, y), at(x + w, y + d), at(x, y + d)];
    const raw = [
      [
        [
          [0, 0, l],
          [b, 0, l],
          [b, h, l],
          [0, h, l],
        ],
        flat(0, l, b, h),
        1,
      ],
      [
        [
          [0, 0, 0],
          [b, 0, 0],
          [b, 0, l],
          [0, 0, l],
        ],
        flat(0, 0, b, l),
        0,
      ],
      [
        [
          [0, h, 0],
          [0, 0, 0],
          [0, 0, l],
          [0, h, l],
        ],
        flat(-h, 0, h, l),
        2,
      ],
      [
        [
          [0, h, 0],
          [b, h, 0],
          [b, h, l],
          [0, h, l],
        ],
        flat(b + h, 0, b, l),
        0,
      ],
      [
        [
          [b, 0, 0],
          [b, h, 0],
          [b, h, l],
          [b, 0, l],
        ],
        flat(b, 0, h, l),
        2,
      ],
      [
        [
          [0, h, 0],
          [b, h, 0],
          [b, 0, 0],
          [0, 0, 0],
        ],
        [at(0, -h), at(b, -h), at(b, 0), at(0, 0)],
        1,
      ],
    ];
    return raw
      .map(([solid, net, c]) =>
        face(
          solid.map((v, i) => {
            const p = F.P(...v);
            return [K.lerp(p[0], net[i][0], k), K.lerp(p[1], net[i][1], k)];
          }),
          fill[c],
        ),
      )
      .join('');
  }
  // A letter on a face: a white disc, so that it reads on every colour.
  const letter = (t, a, P, name, text, o = {}) => {
    const k = K.pop(t, a, 0.4),
      [x, y] = mid(P, name),
      z = o.r ?? 40;
    return k <= 0
      ? ''
      : `<g transform="translate(${f(x + (o.dx || 0))},${f(y + (o.dy || 0))}) scale(${k.toFixed(3)})"><circle r="${z}" fill="${o.hot ? '#FFE08A' : '#FFFFFF'}" stroke="${OUT}" stroke-width="5"/>${HUD.T(0, z * 0.42, text, { size: z * 1.25, fill: W.INK })}</g>`;
  };
  // Draws the faces, back to front; o.on(name): 0..1 how strongly the face is lit; o.hide: faces left
  // out; o.col: colours.
  function box(F, q, N, k, o = {}) {
    const P = faces(F, q, N, k);
    let s = '';
    for (const name of ['back', 'base', 'left', 'front', 'right']) {
      if (o.hide && o.hide.includes(name)) continue;
      s += face(P[name], (o.col && o.col[name]) || COL[name], { sw: 5 });
      const on = o.on ? o.on(name) : 0;
      if (on > 0) s += face(P[name], '#FFF3CF', { fo: 0.6 * on, stroke: '#C23B3B', sw: 9 });
    }
    return s;
  }
  // The middle of a face, for its label.
  const mid = (P, name) => {
    const p = P[name],
      n = p.length;
    return [p.reduce((a, v) => a + v[0], 0) / n, p.reduce((a, v) => a + v[1], 0) / n];
  };
  // A ribbon with a bow on top of the closed box.
  function ribbon(F, q) {
    const { b, h, l } = q,
      c = b / 2;
    let s = face(
      [F.P(b, 0, l * 0.44), F.P(b, 0, l * 0.56), F.P(c, h, l * 0.56), F.P(c, h, l * 0.44)],
      '#C23B3B',
      { sw: 4 },
    );
    const [x, y] = F.P(c, h, l * 0.5);
    for (const m of [-1, 1])
      s += `<path d="M ${f(x)} ${f(y - 6)} q ${m * 30} -56 ${m * 72} -38 q ${m * 14} 40 ${-m * 72} 38 Z" fill="#C23B3B" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
    return (
      s +
      `<circle cx="${f(x)}" cy="${f(y - 6)}" r="13" fill="#D9575F" stroke="${OUT}" stroke-width="4"/>`
    );
  }
  return {
    J,
    OUT,
    LIGHT,
    frame,
    face,
    prism,
    tri,
    rect,
    seg,
    right,
    label,
    pill,
    card,
    COL,
    faces,
    box,
    cuboid,
    letter,
    mid,
    ribbon,
    table,
    room,
  };
})();
