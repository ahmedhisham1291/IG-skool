// The picture of the whole lesson: round biscuits, each 1 cm thick, stacked into a cylinder. Upright
// cylinders drawn to scale (u pixels a centimetre), the see-through tin, measuring lines, and the
// timed ink lines and cards of the board.
window.Tin = (() => {
  const W = Work;
  const OUT = '#0A1A30';
  const TILT = 0.27; // how far the circles are tipped towards the viewer
  const f = (n) => n.toFixed(1);
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const grp = (k, svg) =>
    k <= 0.001 ? '' : `<g opacity="${Math.min(1, k).toFixed(3)}">${svg}</g>`;

  // An upright cylinder: the centre of its base at (x, y), radius r and height h in pixels.
  const LOOK = {
    biscuit: { side: '#C98F4E', top: '#EBC07F', edge: '#7A4A1E' },
    lit: { side: '#E8B53C', top: '#FFE08A', edge: '#7A4A1E' },
    cheese: { side: '#E9B949', top: '#FBE08C', edge: '#8A6A24' },
    mug: { side: '#5AA9DD', top: '#8B5A3A', edge: OUT },
    red: { side: '#E99090', top: '#F8C4C4', edge: '#8E2A2A' },
    green: { side: '#4DAF8D', top: '#9BE0C8', edge: '#0A5A43' },
    blue: { side: '#A9CFEA', top: '#D9ECF8', edge: OUT },
  };
  function cyl(x, y, r, h, look = 'biscuit', o = {}) {
    const c = LOOK[look],
      ry = r * TILT,
      sw = o.sw ?? 4;
    let s = `<path d="M ${f(x - r)} ${f(y - h)} V ${f(y)} A ${f(r)} ${f(ry)} 0 0 0 ${f(x + r)} ${f(y)} V ${f(y - h)} Z" fill="${c.side}" stroke="${c.edge}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<ellipse cx="${f(x)}" cy="${f(y - h)}" rx="${f(r)}" ry="${f(ry)}" fill="${c.top}" stroke="${c.edge}" stroke-width="${sw}"/>`;
    return s;
  }
  // The small holes on the top of a biscuit.
  function holes(x, y, r) {
    let s = '';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      s += `<ellipse cx="${f(x + Math.cos(a) * r * 0.55)}" cy="${f(y + Math.sin(a) * r * 0.55 * TILT)}" rx="${f(r * 0.045)}" ry="${f(r * 0.024)}" fill="#8A5A2A"/>`;
    }
    return s;
  }
  // One biscuit; its base centre at (x, y).
  const biscuit = (x, y, r, th, lit) =>
    cyl(x, y, r, th, lit ? 'lit' : 'biscuit', { sw: 3 }) + holes(x, y - th, r);
  // A stack of n biscuits. at(i) gives { dx, dy, k } for biscuit i (0 at the bottom), lit(i) a colour.
  function stack(x, y, r, th, n, o = {}) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const p = (o.at && o.at(i)) || {};
      if (p.k === 0) continue;
      s += grp(
        p.k ?? 1,
        biscuit(x + (p.dx || 0), y - i * th + (p.dy || 0), r, th, o.lit && o.lit(i)),
      );
    }
    return s;
  }
  // The tin, see-through so that the biscuits show: `back` goes behind them, `front` over them.
  function tin(x, y, r, h) {
    const q = r + 9,
      ry = q * TILT,
      top = y - h - 12;
    return {
      back: `<path d="M ${f(x - q)} ${f(top)} V ${f(y + 4)} A ${f(q)} ${f(ry)} 0 0 0 ${f(x + q)} ${f(y + 4)} V ${f(top)} Z" fill="#B9C7D6"/><ellipse cx="${f(x)}" cy="${f(top)}" rx="${f(q)}" ry="${f(ry)}" fill="#8FA2B6" stroke="${OUT}" stroke-width="4"/>`,
      front: `<path d="M ${f(x - q)} ${f(top)} V ${f(y + 4)} A ${f(q)} ${f(ry)} 0 0 0 ${f(x + q)} ${f(y + 4)} V ${f(top)} A ${f(q)} ${f(ry)} 0 0 1 ${f(x - q)} ${f(top)} Z" fill="#DCE7F1" fill-opacity="0.32" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M ${f(x - q * 0.78)} ${f(top + ry + 24)} V ${f(y - 6)}" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" opacity="0.55"/>`,
    };
  }

  // A measuring line with end ticks from (x0, y0) to (x1, y1), drawn on from time a.
  function dim(t, a, x0, y0, x1, y1, o = {}) {
    const u = K.ease.io(K.prog(t, a, o.d ?? 0.6));
    if (u <= 0) return '';
    const L = Math.hypot(x1 - x0, y1 - y0),
      nx = (-(y1 - y0) / L) * 15,
      ny = ((x1 - x0) / L) * 15,
      ex = x0 + (x1 - x0) * u,
      ey = y0 + (y1 - y0) * u,
      c = o.col || W.SKY_D;
    const tick = (x, y) => `M ${f(x - nx)} ${f(y - ny)} L ${f(x + nx)} ${f(y + ny)}`;
    return `<path d="M ${f(x0)} ${f(y0)} L ${f(ex)} ${f(ey)} ${tick(x0, y0)} ${tick(ex, ey)}" stroke="${c}" stroke-width="${o.sw || 7}" stroke-linecap="round" fill="none"/>`;
  }
  // The radius on a top circle: a dot at the centre and a line to the rim.
  function radius(t, a, x, y, r, o = {}) {
    const u = K.ease.io(K.prog(t, a, 0.6));
    if (u <= 0) return '';
    const c = o.col || W.INK;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="9" fill="${c}"/><path d="M ${f(x)} ${f(y)} H ${f(x + r * u)}" stroke="${c}" stroke-width="${o.sw || 8}" stroke-linecap="round"/>`;
  }
  const pill = (t, a, x, y, text, tone = 'plain', size = 54, out) =>
    HUD.timedPill(t, x, y, text, a, { size, tone, out });
  // Ink lines on the board, all from the same left edge.
  const lines =
    (t, x) =>
    (a, y, text, size = 70, col = W.INK, out) =>
      St.ink(t, a, x, y, text, { ...J(size, col), out });
  // A formula in its box.
  function formula(t, a, x, y, w, text, size = 120) {
    const k = W.fadeIn(t, a, 0.5);
    return grp(
      k,
      `<rect x="${x}" y="${y}" width="${w}" height="${size * 1.7}" rx="26" fill="#FBF4E6" stroke="${W.BRASS}" stroke-width="6"/>` +
        HUD.T(x + w / 2, y + size * 1.2, text, J(size, W.INK)),
    );
  }
  const split = `<path d="M 890 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;

  // The kitchen: wall, window, shelf and the table top at y.
  function kitchen(y) {
    let s = '<rect width="1920" height="1080" fill="#F3E7D3"/>';
    for (let x = 0; x < 1920; x += 160)
      s += `<path d="M ${x} 0 V ${y}" stroke="#EADBC1" stroke-width="6"/>`;
    s += `<rect x="90" y="110" width="330" height="300" rx="14" fill="#BFE3F7" stroke="#8A5A2A" stroke-width="16"/><path d="M 255 110 V 410 M 90 260 H 420" stroke="#8A5A2A" stroke-width="10"/>`;
    s += `<rect x="1430" y="330" width="420" height="22" rx="6" fill="#B9814B" stroke="${OUT}" stroke-width="4"/>`;
    ['#3498DB', '#C9A35B', '#0E7A5B'].forEach((c, i) => {
      s += `<rect x="${1480 + i * 120}" y="${230}" width="84" height="100" rx="12" fill="${c}" stroke="${OUT}" stroke-width="4"/><rect x="${1474 + i * 120}" y="212" width="96" height="24" rx="8" fill="#F5F7FA" stroke="${OUT}" stroke-width="4"/>`;
    });
    return (
      s +
      `<rect y="${y}" width="1920" height="${1080 - y}" fill="#B9814B"/><rect y="${y}" width="1920" height="26" fill="#D09A62"/>`
    );
  }
  return {
    J,
    OUT,
    TILT,
    cyl,
    biscuit,
    stack,
    tin,
    dim,
    radius,
    pill,
    lines,
    formula,
    split,
    kitchen,
    grp,
  };
})();
