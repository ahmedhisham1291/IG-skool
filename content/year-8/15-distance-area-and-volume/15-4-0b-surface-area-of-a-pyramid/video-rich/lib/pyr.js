// The project room of the lesson (scene mode, docs/RICH_VIDEO_LAYOUT.md): a wooden table that fills the
// screen and the model pyramid on it, drawn to scale, which opens out into its net: the five faces
// move from the solid to their places flat on the table. Lengths are measured ON it.
window.Pyr = (() => {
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
  // The classroom behind the table, down to y: a wall, a board with a drawing and a shelf of books.
  function room(t, y) {
    let s = `<rect width="1920" height="${y}" fill="#DCE8F2"/>`;
    s += `<rect x="70" y="40" width="470" height="${y - 90}" rx="8" fill="#2F6B52" stroke="#8A5F3C" stroke-width="14"/><path d="M 190 ${y - 90} L 300 90 L 410 ${y - 90} Z M 300 90 L 460 ${y - 100}" fill="none" stroke="#E8F1E4" stroke-width="5"/>`;
    s += `<rect x="1430" y="${y - 70}" width="430" height="14" fill="#8A5F3C" stroke="${OUT}" stroke-width="4"/>`;
    const C = ['#C23B3B', '#C9A35B', '#0E7A5B', '#1C6FB7', '#7A4E9C'];
    for (let i = 0; i < 12; i++)
      s += `<rect x="${1450 + i * 32}" y="${y - 70 - 84 - (i % 3) * 14}" width="28" height="${84 + (i % 3) * 14}" fill="${C[i % 5]}" stroke="${OUT}" stroke-width="3"/>`;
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

  // The five faces of a square-based pyramid, side a, straight up `up`, height of a sloping face h: on
  // the solid (frame F) and flat in the net (front-left base corner at pixel (N.x, N.y), N.u pixels a
  // unit). k: 0 the solid, 1 the net.
  const SIDES = ['front', 'right', 'back', 'left'];
  const COL = {
    base: '#C9A35B',
    front: '#F0D08A',
    right: '#D9B05E',
    back: '#E6C47A',
    left: '#E6C47A',
  };
  function faces(F, q, N, k) {
    const { a, up, h } = q,
      m = a / 2,
      top = [m, up, m];
    const at = (x, y) => [N.x + x * N.u, N.y - y * N.u];
    const raw = {
      base: [[0, 0, 0], [a, 0, 0], [a, 0, a], [0, 0, a], at(0, 0), at(a, 0), at(a, a), at(0, a)],
      front: [[0, 0, 0], [a, 0, 0], top, at(0, 0), at(a, 0), at(m, -h)],
      right: [[a, 0, 0], [a, 0, a], top, at(a, 0), at(a, a), at(a + h, m)],
      back: [[a, 0, a], [0, 0, a], top, at(a, a), at(0, a), at(m, a + h)],
      left: [[0, 0, a], [0, 0, 0], top, at(0, a), at(0, 0), at(-h, m)],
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
  // Draws the faces, hidden ones first; o.on(name): 0..1 how strongly a face is lit; o.hide: faces left
  // out; o.col: colours; o.fo: see-through sloping faces.
  function solid(F, q, N, k, o = {}) {
    const P = faces(F, q, N, k);
    let s = '';
    for (const name of ['base', 'back', 'left', 'front', 'right']) {
      if (o.hide && o.hide.includes(name)) continue;
      s += face(P[name], (o.col && o.col[name]) || COL[name], {
        sw: 5,
        fo: name === 'base' ? 1 : (o.fo ?? 1),
      });
      const on = o.on ? o.on(name) : 0;
      if (on > 0) s += face(P[name], '#FFF3CF', { fo: 0.55 * on, stroke: '#C23B3B', sw: 9 });
    }
    return s;
  }
  const NONE = { x: 0, y: 0, u: 1 };
  const mid = (P, name) => {
    const p = P[name],
      n = p.length;
    return [p.reduce((a, v) => a + v[0], 0) / n, p.reduce((a, v) => a + v[1], 0) / n];
  };
  // A right-angle mark at the point p of the solid, along the directions d1 and d2 (unit steps).
  function corner(t, a, F, p, d1, d2, z, col = OUT) {
    const k = W.fadeIn(t, a, 0.3);
    if (k <= 0) return '';
    const at = (i, j) => F.P(...p.map((v, n) => v + z * (i * d1[n] + j * d2[n])));
    return `<path d="M ${path([at(1, 0)])} L ${path([at(1, 1)])} L ${path([at(0, 1)])}" fill="none" stroke="${col}" stroke-width="6" opacity="${k.toFixed(3)}"/>`;
  }
  // The two heights: up the middle of the front face, and straight up inside.
  const slope = (t, a, F, q, o) => seg(t, a, F, [q.a / 2, 0, 0], [q.a / 2, q.up, q.a / 2], o);
  const inside = (t, a, F, q, o) =>
    seg(t, a, F, [q.a / 2, 0, q.a / 2], [q.a / 2, q.up, q.a / 2], { dash: '20 14', ...o });
  const slopeMark = (t, a, F, q, z) =>
    corner(t, a, F, [q.a / 2, 0, 0], [1, 0, 0], [0, q.up / q.h, q.a / 2 / q.h], z);
  // A bag of sand, w wide, bottom centre at (x, y), and n of them in rows.
  const bag = (x, y, w, k = 1) =>
    k <= 0
      ? ''
      : `<g transform="translate(${f(x)},${f(y)}) scale(${((w / 100) * (0.6 + 0.4 * k)).toFixed(4)})" opacity="${Math.min(1, k * 1.5).toFixed(3)}"><path d="M -40 0 Q -56 -50 -26 -84 H 26 Q 56 -50 40 0 Z" fill="#D9BE8E" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M -30 -84 L -38 -110 H 38 L 30 -84 Z" fill="#E9D3A8" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M -30 -84 H 30" stroke="#C23B3B" stroke-width="8"/></g>`;
  const bags = (t, a, n, x, y, w, gap, per = n, row = 120) =>
    Array.from({ length: n }, (_, i) =>
      bag(x + (i % per) * gap, y + Math.floor(i / per) * row, w, K.pop(t, a + i * 0.1, 0.35)),
    ).join('');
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
    SIDES,
    NONE,
    faces,
    solid,
    mid,
    corner,
    slope,
    inside,
    slopeMark,
    bag,
    bags,
    table,
    room,
  };
})();
