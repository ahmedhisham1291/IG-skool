// The picture of the whole lesson: the paper label that peels off a tin and opens into a rectangle.
// Upright cylinders to scale (u pixels a centimetre), a sheet of paper that bends round the tin or
// lies flat, the net (two circles and a rectangle), measuring lines and timed ink lines.
window.Tin = (() => {
  const W = Work;
  const OUT = '#0A1A30',
    BLUE = '#3F9BDD',
    PALE = '#CFE4F5';
  const TILT = 0.27; // how far the circles are tipped towards the viewer
  const f = (n) => n.toFixed(1);
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const grp = (k, svg) =>
    k <= 0.001 ? '' : `<g opacity="${Math.min(1, k).toFixed(3)}">${svg}</g>`;
  const move = (x, y, svg) => `<g transform="translate(${f(x)},${f(y)})">${svg}</g>`;

  // An upright cylinder: the centre of its base at (x, y), radius r and height h in pixels.
  const LOOK = {
    tin: { side: '#B4C1CF', top: '#D8E1EA', edge: OUT },
    blue: { side: BLUE, top: '#7CC0EF', edge: OUT },
    card: { side: '#C99E6B', top: '#8A6238', edge: OUT },
    plain: { side: '#A9CFEA', top: '#D9ECF8', edge: OUT },
  };
  function cyl(x, y, r, h, look = 'tin', o = {}) {
    const c = { ...LOOK[look], ...o },
      ry = r * TILT,
      sw = o.sw ?? 5;
    // seen from below (o.under): the bottom circle shows in place of the top one
    if (o.under)
      return `<path d="M ${f(x - r)} ${f(y)} V ${f(y - h)} A ${f(r)} ${f(ry)} 0 0 1 ${f(x + r)} ${f(y - h)} V ${f(y)} Z" fill="${c.side}" stroke="${c.edge}" stroke-width="${sw}" stroke-linejoin="round"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(ry)}" fill="${c.top}" stroke="${c.edge}" stroke-width="${sw}"/>`;
    return `<path d="M ${f(x - r)} ${f(y - h)} V ${f(y)} A ${f(r)} ${f(ry)} 0 0 0 ${f(x + r)} ${f(y)} V ${f(y - h)} Z" fill="${c.side}" stroke="${c.edge}" stroke-width="${sw}" stroke-linejoin="round"/><ellipse cx="${f(x)}" cy="${f(y - h)}" rx="${f(r)}" ry="${f(ry)}" fill="${c.top}" stroke="${c.edge}" stroke-width="${sw}"/>`;
  }

  // A sheet of paper len long and h high on a cylinder of radius r whose axis stands at (x, y).
  // flat 0: wrapped round it; 1: flat. It touches the cylinder at the angle `at` (0: the front,
  // Math.PI: the back, so its two ends meet in front). Returns { back, front }: the strips behind
  // the axis and the strips in front of it. o.edge: a colour for the whole top edge.
  function sheet(x, y, r, h, len, flat, at, o = {}) {
    const n = 72,
      kap = (1 - flat) / r;
    const A = [r * Math.sin(at), r * Math.cos(at)],
      T = [Math.cos(at), -Math.sin(at)],
      N = [-Math.sin(at), -Math.cos(at)];
    const pt = (i) => {
      const s = (i / n - 0.5) * len;
      const a = kap < 1e-6 ? s : Math.sin(s * kap) / kap,
        b = kap < 1e-6 ? 0 : (1 - Math.cos(s * kap)) / kap;
      return [A[0] + T[0] * a + N[0] * b, A[1] + T[1] * a + N[1] * b, s * kap];
    };
    const strips = [];
    for (let i = 0; i < n; i++) {
      const p = pt(i),
        q = pt(i + 1),
        z = (p[1] + q[1]) / 2;
      const nz = Math.cos(at + (p[2] + q[2]) / 2); // the outside of the paper faces the viewer
      const X0 = x + p[0],
        X1 = x + q[0],
        Y0 = y + p[1] * TILT,
        Y1 = y + q[1] * TILT;
      const inside = o.inside || PALE,
        out = o.out || BLUE;
      let s = `<path d="M ${f(X0)} ${f(Y0)} L ${f(X1)} ${f(Y1)} V ${f(Y1 - h)} L ${f(X0)} ${f(Y0 - h)} Z" fill="${nz > 0 ? out : inside}" stroke="${nz > 0 ? out : inside}" stroke-width="1.5"/>`;
      s += `<path d="M ${f(X0)} ${f(Y0)} L ${f(X1)} ${f(Y1)}" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>`;
      s += `<path d="M ${f(X0)} ${f(Y0 - h)} L ${f(X1)} ${f(Y1 - h)}" stroke="${o.edge || OUT}" stroke-width="${o.edge ? 12 : 4}" stroke-linecap="round"/>`;
      if (i === 0)
        s += `<path d="M ${f(X0)} ${f(Y0)} V ${f(Y0 - h)}" stroke="${OUT}" stroke-width="4"/>`;
      if (i === n - 1)
        s += `<path d="M ${f(X1)} ${f(Y1)} V ${f(Y1 - h)}" stroke="${OUT}" stroke-width="4"/>`;
      strips.push({ z, s });
    }
    strips.sort((a, b) => a.z - b.z);
    const side = (g) =>
      strips
        .filter(g)
        .map((q) => q.s)
        .join('');
    return { back: side((q) => q.z < 0), front: side((q) => q.z >= 0) };
  }

  // The net, flat: circles above and below a rectangle 2 pi r long, centred at (x, y). show gives the
  // opacity of 'top', 'rect' and 'bottom'; hot the part that is lit.
  function net(x, y, u, q, o = {}) {
    const r = q.r * u,
      h = q.h * u,
      L = 2 * Math.PI * r;
    const k = (p) => (o.show ? o.show(p) : 1);
    const col = (p) =>
      o.hot === p || (o.hot === 'circles' && p !== 'rect')
        ? '#FFE08A'
        : p === 'rect'
          ? PALE
          : '#D9ECF8';
    const disc = (p, cy) =>
      grp(
        k(p),
        `<circle cx="${f(x)}" cy="${f(cy)}" r="${f(r)}" fill="${col(p)}" stroke="${OUT}" stroke-width="5"/>`,
      );
    return (
      disc('top', y - h / 2 - r) +
      disc('bottom', y + h / 2 + r) +
      grp(
        k('rect'),
        `<rect x="${f(x - L / 2)}" y="${f(y - h / 2)}" width="${f(L)}" height="${f(h)}" fill="${col('rect')}" stroke="${OUT}" stroke-width="5"/>`,
      )
    );
  }

  // A measuring line with end ticks from (x0, y0) to (x1, y1), drawn on from time a.
  function dim(t, a, x0, y0, x1, y1, o = {}) {
    const u = K.ease.io(K.prog(t, a, o.d ?? 0.6));
    if (u <= 0) return '';
    const L = Math.hypot(x1 - x0, y1 - y0),
      nx = (-(y1 - y0) / L) * 15,
      ny = ((x1 - x0) / L) * 15,
      ex = x0 + (x1 - x0) * u,
      ey = y0 + (y1 - y0) * u;
    const tick = (x, y) => `M ${f(x - nx)} ${f(y - ny)} L ${f(x + nx)} ${f(y + ny)}`;
    return `<path d="M ${f(x0)} ${f(y0)} L ${f(ex)} ${f(ey)} ${tick(x0, y0)} ${tick(ex, ey)}" stroke="${o.col || W.SKY_D}" stroke-width="${o.sw || 7}" stroke-linecap="round" fill="none"/>`;
  }
  // A radius: a dot at the centre and a line to the rim.
  function radius(t, a, x, y, r, o = {}) {
    const u = K.ease.io(K.prog(t, a, 0.6));
    if (u <= 0) return '';
    const c = o.col || W.INK;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="8" fill="${c}"/><path d="M ${f(x)} ${f(y)} H ${f(x + r * u)}" stroke="${c}" stroke-width="${o.sw || 7}" stroke-linecap="round"/>`;
  }
  const pill = (t, a, x, y, text, tone = 'plain', size = 54, out) =>
    HUD.timedPill(t, x, y, text, a, { size, tone, out });
  // Ink text centred at (x, y), or lines from one left edge.
  const mid = (t, a, x, y, text, size = 50, col = W.INK, out) =>
    St.ink(t, a, x, y, text, { ...J(size, col), anchor: 'middle', out });
  const lines =
    (t, x) =>
    (a, y, text, size = 70, col = W.INK, out) =>
      St.ink(t, a, x, y, text, { ...J(size, col), out });
  function box(t, a, x, y, w, h, out) {
    const k = W.fadeIn(t, a, 0.5) * (out == null ? 1 : 1 - W.fadeIn(t, out, 0.35));
    return grp(
      k,
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#FBF4E6" stroke="${W.BRASS}" stroke-width="6"/>`,
    );
  }
  const split = `<path d="M 890 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;

  // The craft corner: a wall with a pinboard, a shelf with paint pots and the table top at y.
  function room(y) {
    let s = '<rect width="1920" height="1080" fill="#E4ECE6"/>';
    s += `<rect x="110" y="120" width="380" height="260" rx="10" fill="#C99E6B" stroke="#8A5A2A" stroke-width="14"/>`;
    [
      [160, 160, '#F6D27A'],
      [300, 180, '#F8C4C4'],
      [210, 270, '#9BE0C8'],
      [360, 280, '#FFFFFF'],
    ].forEach(([x, z, c]) => {
      s += `<rect x="${x}" y="${z}" width="90" height="72" fill="${c}" stroke="${OUT}" stroke-width="3"/>`;
    });
    s += `<rect x="1420" y="350" width="420" height="22" rx="6" fill="#B9814B" stroke="${OUT}" stroke-width="4"/>`;
    ['#C23B3B', '#C9A35B', '#0E7A5B'].forEach((c, i) => {
      s += `<rect x="${1470 + i * 125}" y="270" width="80" height="80" rx="10" fill="${c}" stroke="${OUT}" stroke-width="4"/><path d="M ${1490 + i * 125} 270 l -14 -90 M ${1530 + i * 125} 270 l 12 -76" stroke="#8A5A2A" stroke-width="9" stroke-linecap="round"/>`;
    });
    return (
      s +
      `<rect y="${y}" width="1920" height="${1080 - y}" fill="#C79A66"/><rect y="${y}" width="1920" height="24" fill="#DDB483"/>`
    );
  }
  const shadow = (x, y, r) =>
    `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 1.25)}" ry="${f(r * 0.32)}" fill="${OUT}" opacity="0.18"/>`;
  return {
    J,
    OUT,
    BLUE,
    PALE,
    TILT,
    grp,
    move,
    cyl,
    sheet,
    net,
    dim,
    radius,
    pill,
    mid,
    lines,
    box,
    split,
    room,
    shadow,
  };
})();
