// The beach of the lesson (scene mode, docs/RICH_VIDEO_LAYOUT.md): sky, sea and sand across the
// screen and the sand wall, a triangular prism drawn to scale: the front triangle in its true shape,
// the length going back to the upper right. Lengths are measured ON the solid. Also the white card
// for the working and the wave of the ending.
window.Beach = (() => {
  const W = Work;
  const OUT = '#0A1A30';
  const LIGHT = '#FFE08A';
  const f = (n) => n.toFixed(1);
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });

  // Sky, sea (from y - 110 to y) and sand below.
  function land(t, y = 420) {
    let s = '<rect width="1920" height="1080" fill="url(#sky)"/>';
    s += Sc.cloud(300 + t * 6, 90, 1.1) + Sc.cloud(1500 + t * 5, 70, 0.9);
    s += `<rect y="${y - 110}" width="1920" height="140" fill="#2C86B8"/>`;
    for (let i = 0; i < 10; i++) {
      const x = 40 + i * 200 + 16 * Math.sin(t * 0.9 + i);
      s += `<path d="M ${f(x)} ${y - 84 + (i % 3) * 26} q 30 -12 60 0 q 30 12 60 0" fill="none" stroke="#BFE3F7" stroke-width="5" stroke-linecap="round"/>`;
    }
    let d = `M -40 ${y}`;
    for (let x = -40; x < 1960; x += 160)
      d += ` q 40 ${f(14 + 6 * Math.sin(t * 1.2 + x))} 80 0 t 80 0`;
    return (
      s +
      `<path d="${d} V 1120 H -40 Z" fill="#F0DDB0" stroke="#FFFFFF" stroke-width="10" stroke-linejoin="round"/>`
    );
  }
  // The wave that comes in over the sand: k 0..1, from the sea at y down to y + depth.
  function wave(t, y, depth, k) {
    if (k <= 0) return '';
    const e = y + depth * k;
    let d = '';
    for (let x = 1920; x > 0; x -= 240)
      d += ` q -60 ${f(46 + 14 * Math.sin(t * 2 + x))} -120 0 t -120 0`;
    return `<path d="M 0 ${y} H 1920 V ${f(e)} ${d} Z" fill="#2C86B8" fill-opacity="0.88"/><path d="M 1920 ${f(e)} ${d}" fill="none" stroke="#FFFFFF" stroke-width="22"/>`;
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

  // A label for the whole solid (its volume): the pill stands clear of every face, and a line with a
  // dot points into the solid, so that no face seems to carry a volume.
  const callout = (t, a, F, p, x, y, text, tone = 'green', size = 56, out) => {
    const k = W.fadeIn(t, a, 0.4) * (out == null ? 1 : 1 - W.fadeIn(t, out, 0.35));
    if (k <= 0) return '';
    const [px, py] = F.P(...p);
    return (
      `<g opacity="${k.toFixed(3)}"><path d="M ${f(x)} ${f(y)} L ${f(px)} ${f(py)}" stroke="${OUT}" stroke-width="6"/><circle cx="${f(px)}" cy="${f(py)}" r="11" fill="#FFFFFF" stroke="${OUT}" stroke-width="5"/></g>` +
      HUD.timedPill(t, x, y, text, a, { size, tone, out })
    );
  };

  const card = (k, x = 1080, y = 30, w = 800, h = 890) =>
    k <= 0
      ? ''
      : `<g opacity="${k.toFixed(3)}"><rect x="${x + 5}" y="${y + 9}" width="${w}" height="${h}" rx="26" fill="${OUT}" opacity="0.22"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#FFFFFF" stroke="#C9D3DF" stroke-width="2"/></g>`;

  // A sand wall with a triangle b by h as its cross-section, l long.
  const SAND = { front: '#E3B76E', side: '#C4914C' };
  const wall = (F, b, h, l, o = {}) => prism(F, tri(b, h), 0, l, { ...SAND, ...o });
  // A bucket of wet sand, bottom centre at (x, y), w wide at the top.
  const bucket = (x, y, w) =>
    `<g transform="translate(${x},${y}) scale(${w / 200})"><path d="M -92 -150 Q 0 -270 92 -150" fill="none" stroke="${OUT}" stroke-width="9"/><path d="M -100 -160 L -72 0 H 72 L 100 -160 Z" fill="#1C6FB7" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><ellipse cy="-160" rx="100" ry="26" fill="#E3B76E" stroke="${OUT}" stroke-width="8"/></g>`;
  return {
    J,
    OUT,
    LIGHT,
    land,
    frame,
    face,
    prism,
    tri,
    rect,
    seg,
    right,
    label,
    pill,
    callout,
    card,
    SAND,
    wall,
    bucket,
    wave,
  };
})();
