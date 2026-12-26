// The camp of the lesson (scene mode, docs/RICH_VIDEO_LAYOUT.md): sky, hills and grass across the
// screen and one big tent, a triangular prism drawn to scale: the front triangle in its true shape,
// the length going back to the upper right. Lengths are measured ON the solid. Also the white card
// for the working and the night at the camp.
window.Camp = (() => {
  const W = Work;
  const OUT = '#0A1A30';
  const LIGHT = '#FFE08A';
  const f = (n) => n.toFixed(1);
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });

  // Day or night at the camp: horizon at y.
  function land(t, y = 520, night = false) {
    let s = night
      ? '<rect width="1920" height="1080" fill="#14233F"/>'
      : '<rect width="1920" height="1080" fill="url(#sky)"/>';
    if (night) {
      const r = W3.rng(5);
      for (let i = 0; i < 60; i++)
        s += `<circle cx="${f(r() * 1920)}" cy="${f(r() * (y - 90))}" r="${f(1.5 + r() * 2.5)}" fill="#FFF3CF" opacity="${f(0.5 + 0.5 * Math.abs(Math.sin(t + i)))}"/>`;
      s += '<circle cx="1660" cy="150" r="62" fill="#FFF3CF"/>';
    } else s += Sc.cloud(300 + t * 6, 90, 1.1) + Sc.cloud(1500 + t * 5, 70, 0.9);
    const G = night ? ['#1E4A3C', '#24573F', '#1B4434'] : ['#5FA777', '#4E9A6B', '#3E8A5C'];
    for (let i = 0; i < 5; i++)
      s += `<ellipse cx="${i * 480}" cy="${y + 40}" rx="400" ry="${110 + (i % 3) * 30}" fill="${G[i % 2]}"/>`;
    return s + `<rect y="${y}" width="1920" height="${1080 - y}" fill="${G[2]}"/>`;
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

  // The tent: orange canvas, the front with a closed door slit.
  const TENT = { front: '#F3B562', side: '#D98A3D' };
  function tent(F, q, o = {}) {
    let s = prism(F, tri(q.b, q.h), 0, q.l, { ...TENT, ...o });
    const [ax, ay] = F.P(q.b / 2, q.h * 0.86),
      [bx, by] = F.P(q.b / 2, 0);
    if (o.door)
      s += `<path d="M ${f(ax)} ${f(ay)} L ${f(bx - F.u * 0.42)} ${f(by)} H ${f(bx + F.u * 0.42)} Z" fill="#7A4A1E" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
    return s;
  }
  // n small people in rows of `per`, popping in from time a; col for each.
  function people(t, a, n, x, y, o = {}) {
    let s = '';
    const gap = o.gap ?? 76,
      z = o.size ?? 1;
    for (let i = 0; i < n; i++) {
      const k = K.pop(t, a + i * 0.1, 0.35);
      if (k <= 0) continue;
      const px = x + (i % (o.per ?? n)) * gap,
        py = y + Math.floor(i / (o.per ?? n)) * (o.row ?? 120);
      s += `<g transform="translate(${f(px)},${f(py)}) scale(${(z * k).toFixed(3)})"><circle cy="-62" r="19" fill="${o.col || '#1C6FB7'}" stroke="${OUT}" stroke-width="4"/><path d="M -26 0 V -20 Q -26 -40 0 -40 Q 26 -40 26 -20 V 0 Z" fill="${o.col || '#1C6FB7'}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/></g>`;
    }
    return s;
  }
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
    tent,
    people,
  };
})();
