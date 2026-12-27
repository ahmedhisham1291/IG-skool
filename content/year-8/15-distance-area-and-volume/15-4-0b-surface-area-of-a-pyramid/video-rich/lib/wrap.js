// Lines, labels and letters of the lesson, and the museum's table (scene mode,
// docs/RICH_VIDEO_LAYOUT.md). Lengths are measured ON the solid (lib/pyr.js).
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

  // A letter on a face: a white disc, so that it reads on every colour.
  const letter = (t, a, P, name, text, o = {}) => {
    const k = K.pop(t, a, 0.4),
      [x, y] = mid(P, name),
      z = o.r ?? 40;
    return k <= 0
      ? ''
      : `<g transform="translate(${f(x + (o.dx || 0))},${f(y + (o.dy || 0))}) scale(${k.toFixed(3)})"><circle r="${z}" fill="${o.hot ? '#FFE08A' : '#FFFFFF'}" stroke="${OUT}" stroke-width="5"/>${HUD.T(0, z * 0.42, text, { size: z * 1.25, fill: W.INK })}</g>`;
  };
  // The middle of a face, for its label.
  const mid = (P, name) => {
    const p = P[name],
      n = p.length;
    return [p.reduce((a, v) => a + v[0], 0) / n, p.reduce((a, v) => a + v[1], 0) / n];
  };
  return {
    J,
    OUT,
    LIGHT,
    frame,
    face,
    seg,
    right,
    label,
    pill,
    card,
    letter,
    mid,
    table,
  };
})();
