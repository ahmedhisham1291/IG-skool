// The school hall of the lesson (scene mode, docs/RICH_VIDEO_LAYOUT.md): the stage seen from above,
// a trapezium drawn to one scale, filling the screen. Lengths are measured ON the stage. Also the
// curtains, the carpet rolls and the white card for the working.
window.Hall = (() => {
  const W = Work;
  const OUT = '#0A1A30';
  const CARPET = '#B23A48',
    CUT = '#E3BC6E',
    WOOD = '#D9B98C',
    LIGHT = '#FFE08A';
  const f = (n) => n.toFixed(1);
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });

  // The hall floor from above, round the stage: dark boards.
  function floor(y = 0) {
    let s = `<rect y="${y}" width="1920" height="${1080 - y}" fill="#46536A"/>`;
    let d = '';
    for (let i = 0; y + i * 74 < 960; i++) d += `M 0 ${y + i * 74} H 1920 `;
    return s + `<path d="${d}" stroke="#3E4A60" stroke-width="3"/>`;
  }
  // A frame maps metres to pixels: the corner (0, 0) at pixel (x, y), u pixels a metre, y upwards.
  const frame = (x, y, u) => ({ u, X: (m) => x + m * u, Y: (m) => y - m * u });
  const pts = (F, list) => list.map(([a, b]) => `${f(F.X(a))},${f(F.Y(b))}`).join(' ');
  const poly = (F, list, o = {}) =>
    `<polygon points="${pts(F, list)}" fill="${o.fill || WOOD}" stroke="${o.stroke || '#FFFFFF'}" stroke-width="${o.sw ?? 8}" stroke-linejoin="round" opacity="${(o.op ?? 1).toFixed(3)}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.fo != null ? ` fill-opacity="${o.fo}"` : ''}/>`;
  // A trapezium with parallel sides a (top) and b (bottom), the top starting `lean` along.
  const trap = (a, b, h, lean = (b - a) / 2) => [
    [0, 0],
    [b, 0],
    [lean + a, h],
    [lean, h],
  ];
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

  // A second trapezium of shape `q` against the first: turn 0..1 (upright to upside down), push 0..1
  // (apart to joined). Joined, the two make a parallelogram with base a + b.
  function copy(F, q, turn, push, o = {}) {
    const { a, b, h, lean } = q;
    const joined = (3 * (a + b) + 2 * lean) / 4; // middle of the joined copy, metres
    const cx = F.X(joined + 3.5 * (1 - push)),
      cy = F.Y(h / 2);
    const G = frame(0, 0, F.u);
    const list = trap(a, b, h, lean).map(([x, y]) => [x - (2 * lean + a + b) / 4, y - h / 2]);
    return `<g transform="translate(${f(cx)},${f(cy)}) rotate(${(180 * turn).toFixed(2)})" opacity="${(o.op ?? 1).toFixed(3)}">${poly(G, list, { fill: CUT, ...o, op: 1 })}</g>`;
  }
  // The outline of the parallelogram that the two make.
  const pair = (F, q, k, o = {}) =>
    k <= 0
      ? ''
      : poly(
          F,
          [
            [0, 0],
            [q.a + q.b, 0],
            [q.a + q.b + q.lean, q.h],
            [q.lean, q.h],
          ],
          { fo: 0, stroke: LIGHT, sw: 14, op: k, ...o },
        );

  // The boat of the next play: its painted side is the trapezium q (deck a on top, keel b below).
  function boat(F, q, o = {}) {
    let s = poly(F, trap(q.a, q.b, q.h, q.lean), { fill: '#7CC4F2', sw: 8, stroke: OUT, ...o });
    if (o.plain) return s;
    const y = F.Y(q.h);
    s += `<rect x="${f(F.X(q.lean) - 14)}" y="${f(y - 14)}" width="${f(q.a * F.u + 28)}" height="24" rx="10" fill="#9A6A3E" stroke="${OUT}" stroke-width="5"/>`;
    for (const d of [0.3, 0.5, 0.7])
      s += `<circle cx="${f(F.X(q.lean + q.a * d))}" cy="${f(F.Y(q.h * 0.6))}" r="${f(0.15 * F.u)}" fill="#FFF3CF" stroke="${OUT}" stroke-width="6"/>`;
    return s;
  }

  // The white card on top for the working.
  const card = (k, h = 400, x = 60, w = 1800) =>
    k <= 0
      ? ''
      : `<g opacity="${k.toFixed(3)}"><rect x="${x + 5}" y="39" width="${w}" height="${h}" rx="26" fill="${OUT}" opacity="0.25"/><rect x="${x}" y="30" width="${w}" height="${h}" rx="26" fill="#FFFFFF" stroke="#C9D3DF" stroke-width="2"/></g>`;

  // A roll of carpet, w long, centred at (x, y), and n of them in a row from time a.
  const roll = (x, y, w, k = 1) =>
    k <= 0
      ? ''
      : `<g transform="translate(${f(x)},${f(y)}) scale(${((w / 100) * (0.6 + 0.4 * k)).toFixed(4)})" opacity="${Math.min(1, k * 1.5).toFixed(3)}"><rect x="-50" y="-20" width="92" height="40" rx="8" fill="${CARPET}" stroke="${OUT}" stroke-width="5"/><ellipse cx="42" cy="0" rx="11" ry="20" fill="#D9707C" stroke="${OUT}" stroke-width="5"/><path d="M 42 -9 q 5 9 0 17" fill="none" stroke="${OUT}" stroke-width="4"/></g>`;
  const rolls = (t, a, n, x, y, w, gap, step = 0.12) =>
    Array.from({ length: n }, (_, i) => roll(x + i * gap, y, w, K.pop(t, a + i * step, 0.35))).join(
      '',
    );

  // The curtains at the back of the stage, down to y; open 0..1 draws them to the sides.
  function curtains(y, open = 0) {
    let s = `<rect width="1920" height="${y}" fill="#22304A"/>`;
    if (open > 0)
      s += `<g opacity="${open.toFixed(3)}"><circle cx="1500" cy="110" r="46" fill="#FFF3CF"/><path d="M 0 ${y} Q 480 ${y - 120} 960 ${y - 34} T 1920 ${y - 60} V ${y} Z" fill="#2F6B52"/></g>`;
    const w = 960 - 700 * open;
    for (const side of [0, 1])
      for (let i = 0; i < 10; i++) {
        const x = side ? 1920 - ((i + 1) * w) / 10 : (i * w) / 10;
        s += `<rect x="${f(x)}" y="0" width="${f(w / 10 + 1)}" height="${y}" fill="${i % 2 ? '#8E2B39' : '#A83645'}"/>`;
      }
    s += `<rect width="1920" height="34" fill="#C9A35B" stroke="${OUT}" stroke-width="4"/>`;
    return s + `<rect y="${y - 8}" width="1920" height="12" fill="${OUT}"/>`;
  }
  return {
    J,
    CARPET,
    CUT,
    WOOD,
    LIGHT,
    OUT,
    floor,
    frame,
    poly,
    trap,
    seg,
    right,
    under,
    label,
    copy,
    pair,
    boat,
    card,
    rolls,
    curtains,
  };
})();
