// The settings of the lesson: the club garden with its round fountain (metres), Teta's kitchen
// table (centimetres) and the park lawn with the sprinkler (metres); and the cat.
window.Places = (() => {
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const { arc, disc, cyl } = Round;

  function palm(C, x, z, h, t) {
    const b = C.P(x, 0, z),
      tp = C.P(x + 0.6, h, z),
      k = C.k(x, h, z);
    let s = Sc.shadow(C, x + 1, z + 0.6, 1.6, 1.2, 0.18);
    const trunk = `M ${f(b.x)} ${f(b.y)} Q ${f(b.x - 0.4 * k)} ${f((b.y + tp.y) / 2)} ${f(tp.x)} ${f(tp.y)}`;
    s += `<path d="${trunk}" stroke="${OUT}" stroke-width="${f(0.5 * k + 4)}" fill="none" stroke-linecap="round"/>`;
    s += `<path d="${trunk}" stroke="#9B6B3F" stroke-width="${f(0.5 * k)}" fill="none" stroke-linecap="round" stroke-dasharray="${f(0.18 * k)} ${f(0.06 * k)}"/>`;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + Math.sin(t * 0.8 + i) * 0.05,
        L = 1.9 * k;
      const ex = tp.x + Math.cos(a) * L,
        ey = tp.y + Math.sin(a) * L * 0.45 + 0.5 * k;
      const d = `M ${f(tp.x)} ${f(tp.y)} Q ${f((tp.x + ex) / 2)} ${f(tp.y - 0.6 * k)} ${f(ex)} ${f(ey)}`;
      s += `<path d="${d}" stroke="${OUT}" stroke-width="${f(0.32 * k + 4)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${i % 2 ? '#2E8064' : '#3A9150'}" stroke-width="${f(0.32 * k)}" fill="none" stroke-linecap="round"/>`;
    }
    return { z: b.z, svg: s };
  }
  function bench(C, x, z, len, rot = false) {
    const [x0, z0, x1, z1] = rot
      ? [x - 0.3, z - len / 2, x + 0.3, z + len / 2]
      : [x - len / 2, z - 0.3, x + len / 2, z + 0.3];
    const seat = C.box(x0, z0, x1, z1, 0.08, '#B9814B', 0.42, { top: '#D8A46A' });
    const legs = [
      C.box(x0 + 0.05, z0 + 0.05, x0 + 0.15, z1 - 0.05, 0.42, '#51607A'),
      C.box(x1 - 0.15, z0 + 0.05, x1 - 0.05, z1 - 0.05, 0.42, '#51607A'),
    ];
    return {
      z: seat.z,
      svg: Sc.shadow(C, x, z, len / 2, 0.5, 0.18) + legs[0].svg + legs[1].svg + seat.svg,
    };
  }
  function lamp(C, x, z, h = 3.2) {
    const b = C.P(x, 0, z),
      tp = C.P(x, h, z),
      k = C.k(x, h, z);
    return {
      z: b.z,
      svg: `<line x1="${f(b.x)}" y1="${f(b.y)}" x2="${f(tp.x)}" y2="${f(tp.y)}" stroke="${OUT}" stroke-width="${f(0.12 * k + 3)}"/><line x1="${f(b.x)}" y1="${f(b.y)}" x2="${f(tp.x)}" y2="${f(tp.y)}" stroke="#51607A" stroke-width="${f(0.12 * k)}"/><circle cx="${f(tp.x)}" cy="${f(tp.y)}" r="${f(0.28 * k)}" fill="#FCE7B0" stroke="${OUT}" stroke-width="2.5"/>`,
    };
  }

  // ----- the club garden -------------------------------------------------------------------
  function club(C, t, o = {}) {
    let s = Sc.sky(C, t, { ground: '#4E9E5E', gold: o.gold, sunX: o.sunX, sunY: o.sunY });
    s += C.quad(-60, -40, 60, 60, 'fill="#4E9E5E"');
    s += Sc.tufts(C, -16, -12, 16, 16, 420, '#2E7D4F', 21, 0.14);
    // stone paving round the fountain, and the path to the clubhouse
    s += C.quad(-1.4, 5, 1.4, 16, 'fill="#E3D3B4"');
    s += disc(C, 0, 0, 6, 0.005, 'fill="#E3D3B4"');
    for (const r of [4.2, 5.1])
      s += C.line(arc(0, 0, r, 0.007), 'stroke="#C9B48E" stroke-width="2"');
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 2 * Math.PI;
      s += C.line(
        [
          [3.4 * Math.cos(a), 0.007, 3.4 * Math.sin(a)],
          [6 * Math.cos(a), 0.007, 6 * Math.sin(a)],
        ],
        'stroke="#C9B48E" stroke-width="2"',
      );
    }
    s += C.line(arc(0, 0, 6, 0.008), 'stroke="#B79F72" stroke-width="3"');
    return s;
  }
  function clubProps(C, t) {
    const items = [
      Sc.house(C, -7, 17, 7, 21, 4.2, '#F2E6D0', '#C25A3C'),
      palm(C, -8.5, 6, 6.2, t),
      palm(C, 8.8, 7.5, 5.6, t + 2),
      palm(C, 11, -1, 5.8, t + 4),
      Sc.tree(C, -14, 12, 6, 0),
      Sc.tree(C, 15, 13, 6.5, 1),
      bench(C, -6.6, 1.5, 2.2, true),
      bench(C, 6.9, 2.4, 2.2, true),
      lamp(C, -6.4, -2.6),
      lamp(C, 6.6, -1.8),
    ];
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.15 + (i / 8) * 0.7);
      items.push(
        Sc.bush(C, 7.3 * Math.cos(a), 7.3 * Math.sin(a), 1.2, i % 2 ? '#2E8064' : '#3A9150'),
      );
    }
    for (let i = 0; i < 14; i++) {
      const a = Math.PI * (0.1 + (i / 13) * 0.8);
      items.push(Sc.flower(C, 6.5 * Math.cos(a), 6.5 * Math.sin(a), i, t, 1.6));
    }
    return items;
  }
  // a stack of the new blue tiles, waiting by the fountain
  function tileStack(C, x, z, n = 6) {
    let s = Sc.shadow(C, x, z, 0.6, 0.6, 0.2),
      zz = 0;
    for (let i = 0; i < n; i++) {
      const b = C.box(
        x - 0.35 + (i % 2) * 0.03,
        z - 0.35,
        x + 0.35 + (i % 2) * 0.03,
        z + 0.35,
        0.06,
        '#2E86C9',
        i * 0.065,
        { top: '#5DADE2', sw: 1.5 },
      );
      s += b.svg;
      zz = b.z;
    }
    return { z: zz, svg: s };
  }

  // ----- Teta's kitchen (centimetres; table top at y = TY) -----------------------------------
  const TY = 76;
  function kitchen(C, t, o = {}) {
    let s = `<rect width="1920" height="1080" fill="#F3E3C3"/>`;
    // floor of patterned tiles
    s += C.quad(-400, -300, 400, 170, 'fill="#E9D8B4"');
    for (let x = -400; x < 400; x += 40)
      for (let z = -300; z < 170; z += 40)
        if (((x + z) / 40) % 2 === 0)
          s += C.quad(x, z, x + 40, z + 40, 'fill="#C9783F" opacity="0.55"');
    // the back wall with its window, the shelf and its pots
    s += C.poly(
      [
        [-400, 0, 170],
        [400, 0, 170],
        [400, 340, 170],
        [-400, 340, 170],
      ],
      'fill="#F6E7C8"',
    );
    s += C.poly(
      [
        [-400, 0, 169],
        [400, 0, 169],
        [400, 95, 169],
        [-400, 95, 169],
      ],
      'fill="#3F8A78"',
    );
    for (let x = -400; x < 400; x += 30)
      s += C.poly(
        [
          [x, 95, 168.5],
          [x + 15, 95, 168.5],
          [x + 7.5, 102, 168.5],
        ],
        'fill="#C9A35B"',
      );
    const W = [-190, -60, 120, 260];
    s += C.poly(
      [
        [W[0] - 8, W[2] - 8, 169],
        [W[1] + 8, W[2] - 8, 169],
        [W[1] + 8, W[3] + 8, 169],
        [W[0] - 8, W[3] + 8, 169],
      ],
      `fill="#8A5A34" stroke="${OUT}" stroke-width="2.5"`,
    );
    s += C.poly(
      [
        [W[0], W[2], 168],
        [W[1], W[2], 168],
        [W[1], W[3], 168],
        [W[0], W[3], 168],
      ],
      'fill="#9FD3F2"',
    );
    // the view: a minaret and a palm against the sky
    const m = (x, y) => [x, y, 167.5];
    s += C.poly(
      [m(-110, 120), m(-96, 120), m(-96, 215), m(-103, 238), m(-110, 215)],
      'fill="#E9D8B4" stroke="#B79F72" stroke-width="2"',
    );
    s += C.poly([m(-114, 195), m(-92, 195), m(-92, 200), m(-114, 200)], 'fill="#B79F72"');
    s += C.poly([m(-190, 120), m(-60, 120), m(-60, 140), m(-190, 150)], 'fill="#E3D3B4"');
    s += C.line([m(-170, 120), m(-160, 200)], 'stroke="#6B4A2B" stroke-width="5"');
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      s += C.line(
        [m(-160, 200), m(-160 + Math.cos(a) * 26, 200 + Math.sin(a) * 12 - 6)],
        'stroke="#3A9150" stroke-width="6" stroke-linecap="round"',
      );
    }
    s += C.line([m(-125, W[2]), m(-125, W[3])], `stroke="#8A5A34" stroke-width="5"`);
    s += C.box(20, 155, 230, 170, 4, '#8A5A34', 185, { top: '#B9814B' }).svg;
    // a tall cupboard and a potted plant on the right
    s += C.box(250, 120, 330, 168, 190, '#B9814B', 0, { top: '#D8A46A' }).svg;
    s += C.poly(
      [
        [252, 20, 119],
        [288, 20, 119],
        [288, 175, 119],
        [252, 175, 119],
      ],
      `fill="#C98F56" stroke="${OUT}" stroke-width="2"`,
    );
    s += C.poly(
      [
        [292, 20, 119],
        [328, 20, 119],
        [328, 175, 119],
        [292, 175, 119],
      ],
      `fill="#C98F56" stroke="${OUT}" stroke-width="2"`,
    );
    s += C.box(-300, 120, -250, 160, 40, '#C25A3C', 0).svg;
    for (const [dx, dy, r] of [
      [0, 70, 26],
      [-14, 60, 18],
      [14, 58, 18],
    ]) {
      const p = C.P(-275 + dx, dy, 140),
        k = C.k(-275, 60, 140);
      s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(r * k)}" fill="#3A9150" stroke="${OUT}" stroke-width="2"/>`;
    }
    const jars = [
      [40, '#C25A3C', 26],
      [78, '#E8742C', 34],
      [122, '#C9A35B', 22],
      [160, '#3498DB', 30],
      [198, '#C25A3C', 24],
    ];
    for (const [x, col, h] of jars)
      s += C.box(x - 11, 157, x + 11, 168, h, col, 189, { sw: 1.5 }).svg;
    return s;
  }
  // the table with its cloth and the things on it (not the feteer)
  function table(C, t, o = {}) {
    let s = Sc.shadow(C, 0, 0, 110, 80, 0.25);
    s +=
      C.box(-70, -40, -62, -32, TY - 4, '#6B4A2B').svg +
      C.box(62, -40, 70, -32, TY - 4, '#6B4A2B').svg;
    s += C.box(-90, -55, 90, 55, 4, '#2E5E8C', TY - 4, { top: '#3B74A8' }).svg;
    s += C.quad(
      -84,
      -49,
      84,
      49,
      `fill="none" stroke="#F5F7FA" stroke-width="3" stroke-dasharray="10 8"`,
      TY + 0.2,
    );
    // the round brass tray
    s += disc(
      C,
      o.trayX ?? -38,
      0,
      21,
      TY + 0.4,
      `fill="#C9A35B" stroke="${OUT}" stroke-width="2.5"`,
    );
    s += C.line(arc(o.trayX ?? -38, 0, 19, TY + 0.5), 'stroke="#8A6A24" stroke-width="2"');
    // the wooden board for the row of slices
    if (o.board)
      s += C.box(o.board[0], o.board[1], o.board[2], o.board[3], 1.2, '#B9814B', TY, {
        top: '#D8A46A',
        sw: 1.5,
      }).svg;
    return s;
  }
  function teaGlass(C, x, z) {
    const b = C.P(x, TY, z),
      k = C.k(x, TY, z),
      w = 3.2 * k,
      h = 9 * k;
    return `<ellipse cx="${f(b.x + w * 0.6)}" cy="${f(b.y)}" rx="${f(w * 1.2)}" ry="${f(w * 0.35)}" fill="${OUT}" opacity="0.2"/>
      <path d="M ${f(b.x - w)} ${f(b.y - h)} L ${f(b.x + w)} ${f(b.y - h)} L ${f(b.x + w * 0.8)} ${f(b.y)} L ${f(b.x - w * 0.8)} ${f(b.y)} Z" fill="#B5521E" stroke="${OUT}" stroke-width="2"/>
      <path d="M ${f(b.x - w)} ${f(b.y - h)} L ${f(b.x + w)} ${f(b.y - h)} L ${f(b.x + w * 0.95)} ${f(b.y - h * 0.82)} L ${f(b.x - w * 0.95)} ${f(b.y - h * 0.82)} Z" fill="#FCE7B0" opacity="0.9"/>
      <line x1="${f(b.x - w * 0.5)}" y1="${f(b.y - h * 0.7)}" x2="${f(b.x - w * 0.45)}" y2="${f(b.y - h * 0.15)}" stroke="#fff" stroke-width="2" opacity="0.6"/>`;
  }
  // a white plate with a fork, and a few dates on a small dish
  function plate(C, x, z) {
    let s = Round.shadowAt(C, x, TY, z, 12, 12, 0.18);
    s += disc(C, x, z, 11, TY + 0.6, `fill="#FFFFFF" stroke="${OUT}" stroke-width="2"`);
    s += C.line(arc(x, z, 8, TY + 0.7), 'stroke="#DCE2EA" stroke-width="2"');
    s += C.line(
      [
        [x + 13, TY + 0.8, z - 9],
        [x + 15, TY + 0.8, z + 9],
      ],
      'stroke="#9AA7B8" stroke-width="5" stroke-linecap="round"',
    );
    return s;
  }
  function dates(C, x, z) {
    let s = disc(C, x, z, 8, TY + 0.6, `fill="#C9A35B" stroke="${OUT}" stroke-width="2"`);
    for (const [dx, dz] of [
      [-3, -2],
      [2, -3],
      [3, 2],
      [-2, 3],
      [0, 0],
    ]) {
      const p = C.P(x + dx, TY + 2, z + dz),
        k = C.k(x, TY, z);
      s += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(2.2 * k)}" ry="${f(1.3 * k)}" fill="#6B2E1E" stroke="${OUT}" stroke-width="1.5"/>`;
    }
    return s;
  }
  function honeyJar(C, x, z) {
    return (
      cyl(C, x, z, 5, TY, 10, '#E0A526', { top: '#F2C94C' }) +
      cyl(C, x, z, 5.4, TY + 10, 2.5, '#C25A3C')
    );
  }
  // the brass lantern (fanoos) hanging over the table, swinging a little
  function lantern(C, t, x = 10, z = 20) {
    const sw = Math.sin(t * 0.9) * 2;
    const top = C.P(x, 340, z),
      p = C.P(x + sw, 225, z),
      k = C.k(x, 225, z);
    const w = 9 * k,
      h = 20 * k;
    return `<line x1="${f(top.x)}" y1="${f(top.y)}" x2="${f(p.x)}" y2="${f(p.y - h)}" stroke="${OUT}" stroke-width="2.5"/>
      <circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(h * 1.6)}" fill="url(#sun)" opacity="0.6"/>
      <path d="M ${f(p.x - w)} ${f(p.y - h * 0.6)} L ${f(p.x)} ${f(p.y - h)} L ${f(p.x + w)} ${f(p.y - h * 0.6)} L ${f(p.x + w * 0.8)} ${f(p.y + h * 0.5)} L ${f(p.x)} ${f(p.y + h * 0.8)} L ${f(p.x - w * 0.8)} ${f(p.y + h * 0.5)} Z" fill="#C9A35B" stroke="${OUT}" stroke-width="2.5"/>
      <path d="M ${f(p.x - w * 0.5)} ${f(p.y - h * 0.4)} L ${f(p.x + w * 0.5)} ${f(p.y - h * 0.4)} L ${f(p.x + w * 0.4)} ${f(p.y + h * 0.35)} L ${f(p.x - w * 0.4)} ${f(p.y + h * 0.35)} Z" fill="#FCE7B0"/>`;
  }

  // ----- the park lawn with the sprinkler ---------------------------------------------------
  function park(C, t, o = {}) {
    let s = Sc.sky(C, t, { ground: '#5DAA62' });
    s += C.quad(-60, -40, 60, 60, 'fill="#5DAA62"');
    s += C.poly(
      [
        [-60, 0, 20],
        [60, 0, 17],
        [60, 0, 20.5],
        [-60, 0, 23.5],
      ],
      'fill="#E3D3B4"',
    );
    s += Sc.tufts(C, -14, -10, 14, 16, 500, '#3E8E4F', 31, 0.15);
    return s;
  }
  // the watered circle: dark wet grass swept round as the jet turns (wet 0..1)
  function wetGrass(C, R, wet) {
    if (wet <= 0) return '';
    const pts =
      wet >= 1
        ? arc(0, 0, R, 0.01)
        : [[0, 0.01, 0], ...arc(0, 0, R, 0.01, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * wet)];
    return (
      C.poly(pts, 'fill="#2F7F45" opacity="0.85"') +
      (wet >= 1
        ? C.line(arc(0, 0, R, 0.02), 'stroke="#BFE3F7" stroke-width="4" stroke-dasharray="14 10"')
        : '')
    );
  }
  // the sprinkler at the centre, its jet pointing at angle a and reaching R
  function sprinkler(C, t, a, R, on = 1) {
    let s = cyl(C, 0, 0, 0.18, 0, 0.25, '#51607A') + cyl(C, 0, 0, 0.06, 0.25, 0.25, '#C9A35B');
    if (on > 0.01)
      for (let i = 0; i < 30; i++) {
        const q = ((t * 1.6 + i / 30) % 1) * on,
          d = q * R,
          y = 0.5 + 2.2 * q - 2.7 * q * q;
        const p = C.P(Math.cos(a) * d, Math.max(0, y), Math.sin(a) * d);
        s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(Math.max(2.5, C.k(0, 0, 0) * 0.07))}" fill="#D6EEFB" stroke="#5DADE2" stroke-width="1" opacity="0.95"/>`;
      }
    return { z: C.P(0, 0, 0).z, svg: s };
  }
  function parkProps(C, t) {
    const items = [
      Sc.tree(C, -12, 14, 7, 0),
      Sc.tree(C, -4, 17, 6.5, 1),
      Sc.tree(C, 8, 15, 7.5, 0),
      Sc.tree(C, 15, 10, 6, 1),
      palm(C, -9.5, 8.5, 6, t),
      palm(C, 10.5, 7.5, 5.6, t + 2),
      bench(C, -8.2, 3.5, 2.4, true),
      bench(C, 3, 9.2, 2.6),
      lamp(C, -8, 0.5),
      lamp(C, 8.8, 3.5),
      Sc.bush(C, 10.5, -1.5, 1.3),
      Sc.bush(C, -7.5, 7.5, 1.2, '#3A9150'),
      Sc.bush(C, 6.5, 9.4, 1.1, '#3A9150'),
    ];
    for (let i = 0; i < 16; i++)
      items.push(Sc.flower(C, -6 + i * 0.6, 10.2 + (i % 3) * 0.4, i, t, 1.5));
    return items;
  }

  // ----- the cat: a ginger street cat seen from the side, feet at (0, 0), about 100 units tall
  function catSvg(t, o = {}) {
    const fur = '#E8913A',
      dk = '#B9652A';
    const up = o.startled ? 1 : 0;
    const tail = o.startled
      ? 'M -46 -40 Q -70 -90 -50 -120'
      : `M -46 -34 Q -78 ${-30 + Math.sin(t * 2) * 8} -74 ${-70 + Math.sin(t * 2) * 10}`;
    const blink = Cast.blink(t, 3.0, 1.1) > 0.85;
    const eye = (x) =>
      o.happy || blink
        ? `<path d="M ${x - 5} -88 q 5 -5 10 0" stroke="${OUT}" stroke-width="3" fill="none"/>`
        : `<ellipse cx="${x}" cy="-88" rx="${5 + up * 2}" ry="${6 + up * 2}" fill="#F2D27A" stroke="${OUT}" stroke-width="2"/><ellipse cx="${x + 1}" cy="-88" rx="${1.6 + up * 2}" ry="5" fill="${OUT}"/>`;
    const spikes = up
      ? Array.from(
          { length: 7 },
          (_, i) =>
            `<path d="M ${-40 + i * 10} -62 l 4 -12 l 4 12" fill="${fur}" stroke="${OUT}" stroke-width="2.5"/>`,
        ).join('')
      : '';
    return `<g transform="scale(${o.flip ? -1 : 1},1)">
      <path d="${tail}" stroke="${OUT}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="${tail}" stroke="${fur}" stroke-width="9" fill="none" stroke-linecap="round"/>
      ${spikes}<ellipse cx="-14" cy="-36" rx="38" ry="${26 + up * 4}" fill="${fur}" stroke="${OUT}" stroke-width="4"/>
      <path d="M -36 -46 q 8 -6 16 0 M -24 -52 q 8 -6 16 0" stroke="${dk}" stroke-width="4" fill="none"/>
      <rect x="-40" y="-18" width="12" height="20" rx="6" fill="${fur}" stroke="${OUT}" stroke-width="3"/><rect x="8" y="-18" width="12" height="20" rx="6" fill="${fur}" stroke="${OUT}" stroke-width="3"/>
      <path d="M 16 -98 l 4 -26 l 14 18 Z M 44 -100 l 8 -24 l 8 22 Z" fill="${fur}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="36" cy="-82" r="26" fill="${fur}" stroke="${OUT}" stroke-width="4"/>${eye(30)}${eye(48)}
      <path d="M 52 -76 l 4 3 l -5 2 Z" fill="#E58FB5" stroke="${OUT}" stroke-width="1.5"/>
      <path d="M 56 -72 l 22 -4 M 56 -69 l 22 3" stroke="${OUT}" stroke-width="1.5"/>
      ${o.open ? '<ellipse cx="50" cy="-66" rx="5" ry="6" fill="#8A2E2E" stroke="#0A1A30" stroke-width="2"/>' : '<path d="M 46 -68 q 4 3 8 0" stroke="#0A1A30" stroke-width="2" fill="none"/>'}</g>`;
  }
  function cat(C, x, z, H, t, o = {}) {
    const foot = C.P(x, o.y || 0, z),
      ground = C.P(x, 0, z),
      k = (C.F * H) / foot.z / 100;
    return {
      z: foot.z,
      svg: `<ellipse cx="${f(ground.x)}" cy="${f(ground.y)}" rx="${f(k * 60)}" ry="${f(k * 10)}" fill="${OUT}" opacity="0.25" filter="url(#soft)"/><g transform="translate(${f(foot.x)},${f(foot.y)}) scale(${k.toFixed(4)})">${catSvg(t, o)}</g>`,
      head: { x: foot.x + (o.flip ? -36 : 36) * k, y: foot.y - 110 * k },
      k,
    };
  }
  return {
    palm,
    bench,
    lamp,
    club,
    clubProps,
    tileStack,
    TY,
    kitchen,
    table,
    teaGlass,
    honeyJar,
    plate,
    dates,
    lantern,
    park,
    wetGrass,
    sprinkler,
    parkProps,
    cat,
  };
})();
