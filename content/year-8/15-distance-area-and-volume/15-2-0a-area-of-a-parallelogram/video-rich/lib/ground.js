// The playground of the lesson (scene mode, docs/RICH_VIDEO_LAYOUT.md), seen from above and filling
// the screen: tarmac, a grid of 1 m squares and the giant painted parallelogram, all to one scale.
// Lengths are measured ON the shape. Also the paint pots and the white card for the working.
window.Gd = (() => {
  const W = Work;
  const OUT = '#0A1A30';
  const PAINT = '#3498DB',
    CUT = '#E3BC6E',
    LIGHT = '#FFE08A';
  const f = (n) => n.toFixed(1);
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });

  function tarmac() {
    let s = `<rect width="1920" height="1080" fill="#5B6B7E"/>`;
    const r = W3.rng(7);
    let d = '';
    for (let i = 0; i < 260; i++) d += `M ${f(r() * 1920)} ${f(r() * 950)} h 3 `;
    return s + `<path d="${d}" stroke="#6F8093" stroke-width="3"/>`;
  }
  // A frame maps metres to pixels: the corner (0, 0) at pixel (x, y), u pixels a metre, y upwards.
  const frame = (x, y, u) => ({ u, X: (m) => x + m * u, Y: (m) => y - m * u });
  const pts = (F, list) => list.map(([a, b]) => `${f(F.X(a))},${f(F.Y(b))}`).join(' ');
  const poly = (F, list, o = {}) =>
    `<polygon points="${pts(F, list)}" fill="${o.fill || PAINT}" stroke="${o.stroke || '#FFFFFF'}" stroke-width="${o.sw ?? 8}" stroke-linejoin="round" opacity="${(o.op ?? 1).toFixed(3)}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.fo != null ? ` fill-opacity="${o.fo}"` : ''}/>`;
  const shape = (b, h, k) => [
    [0, 0],
    [b, 0],
    [b + k, h],
    [k, h],
  ];
  // Grid lines every metre from (x0, y0) to (x1, y1).
  function grid(F, x0, y0, x1, y1, k) {
    if (k <= 0) return '';
    let d = '';
    for (let x = x0; x <= x1; x++) d += `M ${f(F.X(x))} ${f(F.Y(y0))} V ${f(F.Y(y1))} `;
    for (let y = y0; y <= y1; y++) d += `M ${f(F.X(x0))} ${f(F.Y(y))} H ${f(F.X(x1))} `;
    return `<path d="${d}" stroke="#FFFFFF" stroke-width="2.5" opacity="${(0.5 * k).toFixed(3)}"/>`;
  }
  // A line between two points in metres, drawn on from time a.
  function seg(t, a, F, p, q, o = {}) {
    const u = K.ease.io(K.prog(t, a, o.d ?? 0.6));
    if (u <= 0) return '';
    return `<path d="M ${f(F.X(p[0]))} ${f(F.Y(p[1]))} L ${f(F.X(p[0] + (q[0] - p[0]) * u))} ${f(F.Y(p[1] + (q[1] - p[1]) * u))}" stroke="${o.col || LIGHT}" stroke-width="${o.sw || 12}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  }
  // The right-angle mark at (x, y) metres on the base, opening up and to the right.
  function right(t, a, F, x, y, o = {}) {
    const k = W.fadeIn(t, a, 0.3),
      z = o.size ?? 40;
    if (k <= 0) return '';
    return `<path d="M ${f(F.X(x) + z)} ${f(F.Y(y))} V ${f(F.Y(y) - z)} H ${f(F.X(x))}" fill="none" stroke="${o.col || LIGHT}" stroke-width="${o.sw || 8}" opacity="${k.toFixed(3)}"/>`;
  }
  // A measure below the base from x0 to x1 (metres), with its text in the middle.
  function under(t, a, F, x0, x1, text, o = {}) {
    const k = W.fadeIn(t, a, 0.4);
    if (k <= 0) return '';
    const y = F.Y(0) + (o.gap ?? 44),
      p = F.X(x0),
      q = F.X(x1),
      col = o.col || '#FFFFFF';
    return (
      `<path d="M ${f(p)} ${y - 18} V ${y + 18} M ${f(q)} ${y - 18} V ${y + 18} M ${f(p)} ${y} H ${f(q)}" stroke="${col}" stroke-width="6" opacity="${k.toFixed(3)}"/>` +
      HUD.timedPill(t, (p + q) / 2, y, text, a, { size: o.size ?? 48, tone: o.tone || 'plain' })
    );
  }
  const label = (t, a, x, y, text, tone = 'plain', size = 48, out) =>
    HUD.timedPill(t, x, y, text, a, { size, tone, out });

  // The white card on top for the working.
  const card = (k, h = 400, x = 60, w = 1800) =>
    k <= 0
      ? ''
      : `<g opacity="${k.toFixed(3)}"><rect x="${x + 5}" y="39" width="${w}" height="${h}" rx="26" fill="${OUT}" opacity="0.25"/><rect x="${x}" y="30" width="${w}" height="${h}" rx="26" fill="#FFFFFF" stroke="#C9D3DF" stroke-width="2"/></g>`;

  // A paint pot, w wide, bottom centre at (x, y).
  function pot(x, y, w, k = 1) {
    if (k <= 0) return '';
    const z = (w / 100) * (0.6 + 0.4 * k);
    return `<g transform="translate(${f(x)},${f(y)}) scale(${z.toFixed(4)})" opacity="${Math.min(1, k * 1.5).toFixed(3)}"><path d="M -44 -84 Q 0 -150 44 -84" fill="none" stroke="${OUT}" stroke-width="5"/><path d="M -44 -90 V -8 Q 0 10 44 -8 V -90 Z" fill="#E9EEF4" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><rect x="-44" y="-64" width="88" height="36" fill="${PAINT}" stroke="${OUT}" stroke-width="4"/><ellipse cx="0" cy="-90" rx="44" ry="13" fill="${PAINT}" stroke="${OUT}" stroke-width="5"/></g>`;
  }
  // n pots in a row, popping in one by one from time a.
  const pots = (t, a, n, x, y, w, gap, step = 0.12) =>
    Array.from({ length: n }, (_, i) => pot(x + i * gap, y, w, K.pop(t, a + i * step, 0.35))).join(
      '',
    );

  // The school at the far side of the playground, down to y (the hook and the ending).
  function school(t, y) {
    let s = `<rect width="1920" height="${y}" fill="url(#sky)"/>`;
    s += Sc.cloud(250 + t * 6, 70, 0.9) + Sc.cloud(1650 + t * 5, 60, 0.8);
    s += `<rect x="0" y="${y - 50}" width="1920" height="50" fill="#4E9A6B"/>`;
    s += `<rect x="430" y="${y - 200}" width="1060" height="196" fill="#F3E3C8" stroke="${OUT}" stroke-width="5"/><rect x="410" y="${y - 222}" width="1100" height="30" fill="#B5553A" stroke="${OUT}" stroke-width="5"/>`;
    for (let i = 0; i < 8; i++)
      if (i !== 3 && i !== 4)
        s += `<rect x="${476 + i * 126}" y="${y - 160}" width="84" height="84" fill="#BFE3F7" stroke="${OUT}" stroke-width="4"/>`;
    s += `<rect x="892" y="${y - 140}" width="136" height="136" fill="#1C6FB7" stroke="${OUT}" stroke-width="5"/><path d="M 960 ${y - 140} V ${y - 4}" stroke="${OUT}" stroke-width="4"/>`;
    // sports-day flags
    s += `<path d="M 0 ${y - 236} Q 960 ${y - 190} 1920 ${y - 236}" fill="none" stroke="${OUT}" stroke-width="4"/>`;
    const C = ['#C23B3B', '#C9A35B', '#0E7A5B', '#1C6FB7'];
    for (let i = 0; i < 24; i++) {
      const x = 30 + i * 80,
        q = x / 1920,
        yy = y - 236 + 92 * q * (1 - q);
      s += `<path d="M ${x} ${f(yy)} h 36 l -18 36 Z" fill="${C[i % 4]}" stroke="${OUT}" stroke-width="3"/>`;
    }
    return s;
  }
  const ground = (y) =>
    `<rect y="${y}" width="1920" height="${1080 - y}" fill="#5B6B7E"/><rect y="${y}" width="1920" height="8" fill="#C9D3DF"/>`;
  return {
    J,
    PAINT,
    CUT,
    LIGHT,
    OUT,
    tarmac,
    frame,
    poly,
    shape,
    grid,
    seg,
    right,
    under,
    label,
    card,
    pot,
    pots,
    school,
    ground,
  };
})();
