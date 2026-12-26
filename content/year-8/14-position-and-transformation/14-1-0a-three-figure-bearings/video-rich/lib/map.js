// The camp map that fills the screen (scene mode): land and sea, the places, and the tools of the
// lesson: a north arrow, a line, and the clockwise turn drawn as a brass arc with its hand.
window.Mp = (() => {
  const W = Work;
  const { ease, prog } = K;
  const { P, bearing } = D;
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const fi = (t, a, d = 0.45) => (a == null ? 0 : ease.out(prog(t, a, d)));

  const waves = [
    [90, 830],
    [250, 960],
    [330, 730],
    [590, 930],
    [120, 610],
  ];
  function land(t, o = {}) {
    let s = '<rect width="1920" height="1080" fill="#F0E3C4"/>';
    s += '<path d="M 1920 0 V 470 C 1650 430 1500 250 1180 210 C 860 170 620 260 300 140 C 160 90 60 80 0 90 V 0 Z" fill="#CFE0B4"/>';
    if (o.sea !== false) {
      s += '<path d="M 0 545 C 210 550 430 625 575 720 C 690 795 735 930 745 1080 H 0 Z" fill="#FBF3DD"/>';
      s += '<path d="M 0 570 C 200 575 410 650 548 738 C 655 808 700 940 710 1080 H 0 Z" fill="#8CC7E8"/>';
      waves.forEach(([x, y], i) => {
        const dx = Math.sin(t * 0.8 + i) * 8;
        s += `<path d="M ${f(x + dx)} ${y} q 14 -12 28 0 q 14 12 28 0" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.75"/>`;
      });
    }
    return s;
  }
  const fog = (t, k) =>
    k <= 0
      ? ''
      : `<g opacity="${f(k * 100) / 100}"><rect width="1920" height="1080" fill="#EEF2F6" opacity="0.72"/>${[
          [300, 260, 520],
          [1250, 420, 560],
          [1650, 760, 480],
          [650, 800, 520],
        ]
          .map(
            ([x, y, r], i) =>
              `<ellipse cx="${f(x + Math.sin(t * 0.25 + i * 2) * 40)}" cy="${y}" rx="${r}" ry="${f(r * 0.32)}" fill="#FFFFFF" opacity="0.6" filter="url(#glow)"/>`,
          )
          .join('')}</g>`;

  const st = `stroke="${OUT}" stroke-width="4" stroke-linejoin="round"`;
  const ICON = {
    tent: `<path d="M -58 26 L 0 -52 L 58 26 Z" fill="#E08A3C" ${st}/><path d="M -16 26 L 0 -22 L 16 26 Z" fill="#6B3D16" ${st}/>`,
    well: `<path d="M -34 -4 V -40 M 34 -4 V -40" ${st}/><path d="M -48 -36 L 0 -66 L 48 -36 Z" fill="#B0503A" ${st}/><rect x="-40" y="-6" width="80" height="34" rx="6" fill="#B9C1CC" ${st}/><path d="M 0 -38 V -14" ${st}/><rect x="-9" y="-18" width="18" height="16" rx="3" fill="#8A6A24" ${st}/>`,
    flag: `<path d="M 0 26 V -62" ${st}/><path d="M 0 -62 L 54 -44 L 0 -26 Z" fill="#C23B3B" ${st}/>`,
    boat: `<path d="M -56 0 H 56 L 38 28 H -38 Z" fill="#B9814B" ${st}/><path d="M 0 0 V -66" ${st}/><path d="M 5 -62 L 44 -10 H 5 Z" fill="#FFFFFF" ${st}/>`,
    kiosk: `<rect x="-42" y="-20" width="84" height="48" fill="#FFFFFF" ${st}/><path d="M -52 -20 L -40 -48 H 40 L 52 -20 Z" fill="#0E7A5B" ${st}/><rect x="-28" y="-10" width="56" height="20" fill="#24476F" ${st}/>`,
    tower: `<ellipse cy="32" rx="92" ry="24" fill="#D9C79A" ${st}/><path d="M -24 30 L -17 -58 H 17 L 24 30 Z" fill="#DCE2EA" ${st}/><path d="M -26 -58 V -78 H -12 V -68 H 12 V -78 H 26 V -58 Z" fill="#9AA6B5" ${st}/>`,
    lighthouse: `<path d="M -26 34 L -17 -52 H 17 L 26 34 Z" fill="#FFFFFF" ${st}/><path d="M -22 -2 H 22 L 20 -26 H -20 Z" fill="#C23B3B" ${st}/><rect x="-14" y="-76" width="28" height="24" fill="#FCE7B0" ${st}/><path d="M -20 -76 L 0 -94 L 20 -76 Z" fill="#C23B3B" ${st}/>`,
  };
  const halo = (x, y, s, o = {}) =>
    HUD.T(x, y, s, {
      size: 40,
      ...o,
      extra: ' stroke="#FFFFFF" stroke-width="9" stroke-linejoin="round" paint-order="stroke"',
    });
  // A place: its icon sits beside its exact point, so that lines and angles meet at the dot.
  const SHOW = {
    tent: ['tent', 'tent', -100, 20, -100, 88],
    well: ['well', 'well', 78, -40, 78, 36],
    flag: ['flag', 'flag', 34, 20, 34, 90],
    boat: ['boat', 'boat', 20, 40, 20, 114],
    kiosk: ['kiosk', 'kiosk', 74, 10, 74, 86],
    tower: ['tower', 'tower', -20, -8, -20, 74],
    lighthouse: ['lighthouse', 'lighthouse', -80, 0, -90, 80],
    ship: ['boat', 'fishing boat', 60, 44, 70, 122],
  };
  function place(id, k = 1, o = {}) {
    if (k <= 0) return '';
    const [icon, name, dx, dy, lx, ly] = SHOW[id];
    const [x, y] = o.at || P[id];
    return `<g opacity="${k.toFixed(3)}"><g transform="translate(${f(x + dx)},${f(y + dy)})">${ICON[icon]}</g>${o.name === false ? '' : halo(x + lx, y + ly, name)}<circle cx="${f(x)}" cy="${f(y)}" r="10" fill="${W.INK}" stroke="#FFFFFF" stroke-width="4"/></g>`;
  }
  // The north arrow, straight up from the point, growing with k.
  function north([x, y], k, o = {}) {
    if (k <= 0) return '';
    const h = (o.h || 190) * k,
      c = o.col || W.INK;
    return `<g opacity="${o.op ?? 1}"><path d="M ${f(x)} ${f(y)} V ${f(y - h + 16)}" stroke="#FFFFFF" stroke-width="13" stroke-linecap="round"/><path d="M ${f(x)} ${f(y)} V ${f(y - h + 16)}" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M ${f(x - 16)} ${f(y - h + 26)} L ${f(x)} ${f(y - h - 6)} L ${f(x + 16)} ${f(y - h + 26)} Z" fill="${c}"/>${k > 0.9 ? halo(x, y - h - 20, 'N', { size: 46, fill: c }) : ''}</g>`;
  }
  function line(a, b, k, o = {}) {
    if (k <= 0) return '';
    const x = a[0] + (b[0] - a[0]) * k,
      y = a[1] + (b[1] - a[1]) * k;
    return `<path d="M ${f(a[0])} ${f(a[1])} L ${f(x)} ${f(y)}" stroke="${o.col || W.SKY_D}" stroke-width="${o.w || 7}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} opacity="${o.op ?? 1}"/>`;
  }
  // The turn: from north, clockwise (deg > 0) or the wrong way (deg < 0), up to `deg` degrees.
  function turn([x, y], deg, o = {}) {
    if (Math.abs(deg) < 0.5) return '';
    const r = o.r || 96,
      col = o.col || W.BRASS_D,
      n = Math.max(2, Math.ceil(Math.abs(deg) / 4));
    const pt = (b, q = r) => D.go([x, y], b, q);
    const pts = Array.from({ length: n + 1 }, (_, i) => pt((deg * i) / n));
    const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${f(p[0])} ${f(p[1])}`).join(' ');
    let s = `<path d="M ${f(x)} ${f(y)} L ${d.slice(2)} Z" fill="${o.fill || '#C9A35B'}" opacity="0.28"/>`;
    s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`;
    const e = pts.at(-1);
    s += `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="11" fill="${col}"/>`;
    if (o.hand) {
      const h = pt(deg, o.hand);
      s += `<path d="M ${f(x)} ${f(y)} L ${f(h[0])} ${f(h[1])}" stroke="${col}" stroke-width="9" stroke-linecap="round"/><g transform="translate(${f(h[0])},${f(h[1])}) rotate(${f(deg)})"><path d="M -17 8 L 0 -26 L 17 8 Z" fill="${col}"/></g>`;
    }
    return s;
  }
  // The size of the angle, written beside its arc on the line that halves it.
  function size([x, y], deg, k, text, o = {}) {
    if (k <= 0) return '';
    const [a, b] = D.go([x, y], o.b ?? deg / 2, o.r || 160);
    return `<g opacity="${k.toFixed(3)}">${halo(a, b + 18, text, { size: o.size || 56, fill: o.col || W.BRASS_D })}</g>`;
  }
  // A kid standing at a point of the map.
  const kid = (t, id, pose, [x, y], o = {}) =>
    Board.kid(t, id, pose, { x, y, h: o.h || 190, a: o.a ?? -1, out: o.out });
  // How far the turn has gone at time t: from a to b, calmly.
  const sweep = (t, a, b, deg) => deg * ease.io(prog(t, a, Math.max(0.6, b - a)));
  return { fi, land, fog, place, north, line, turn, size, kid, sweep, halo, bearing };
})();
