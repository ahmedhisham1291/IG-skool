// Scene 3, counting on a grid: squared paper on a school desk, units of 1 cm. The ant walks
// round an L-shape and every unit edge it passes gets its number, 1 to 14.
(() => {
  const { ease, prog, mix, clamp, pop } = K;
  const G = D.grid,
    sides = D.gridSides,
    P = D.sum(sides);
  const EDGE = 0.62; // seconds per unit edge
  const words = [
    'Along the bottom',
    'Up one',
    'Back two',
    'Up two more',
    'Along the top',
    'And down three',
  ];
  const OUT = '#0A1A30';
  // unit edges in walking order: midpoint and outward normal
  const edges = [];
  G.forEach((a, i) => {
    const b = G[(i + 1) % G.length],
      len = sides[i],
      d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    for (let j = 0; j < len; j++)
      edges.push({ m: [a[0] + d[0] * (j + 0.5), a[1] + d[1] * (j + 0.5)], n: [d[1], -d[0]] });
  });
  if (edges.length !== P) throw new Error('grid edge count');

  function desk(C) {
    let s = C.quad(-40, -30, 60, 13, 'fill="url(#wood)"');
    for (let i = 0; i < 14; i++)
      s += C.line(
        [
          [-40, 0, -28 + i * 3.1],
          [60, 0, -27.5 + i * 3.1],
        ],
        'stroke="#9A6538" stroke-width="1.5" opacity="0.35"',
      );
    // wall, pin board and window behind the desk
    s += C.poly(
      [
        [-60, 0, 13],
        [80, 0, 13],
        [80, 60, 13],
        [-60, 60, 13],
      ],
      'fill="#E9EEF4"',
    );
    s += C.poly(
      [
        [-60, 0, 13],
        [80, 0, 13],
        [80, 1.2, 13],
        [-60, 1.2, 13],
      ],
      'fill="#C9D3DF"',
    );
    s += C.box(-16, 12.2, 4, 13, 14, '#C98F56', 3, { side: '#B9814B' }).svg;
    s += C.poly(
      [
        [-15, 4, 12.18],
        [3, 4, 12.18],
        [3, 16, 12.18],
        [-15, 16, 12.18],
      ],
      'fill="#D8B27A" stroke="#0A1A30" stroke-width="2"',
    );
    const notes = [
      [-13.5, 9, '#FFF3B0'],
      [-9.5, 6.5, '#BFE3F7'],
      [-5.5, 10, '#F7C6D9'],
      [-1.5, 7, '#E3F6EF'],
    ];
    for (const [x, y, c] of notes) {
      s += C.poly(
        [
          [x, y, 12.15],
          [x + 3.2, y, 12.15],
          [x + 3.2, y + 3.4, 12.15],
          [x, y + 3.4, 12.15],
        ],
        `fill="${c}" stroke="#0A1A30" stroke-width="1.5"`,
      );
      const pin = C.P(x + 1.6, y + 3, 12.1);
      s += `<circle cx="${pin.x}" cy="${pin.y}" r="5" fill="#C23B3B" stroke="${OUT}" stroke-width="1.5"/>`;
    }
    s += C.poly(
      [
        [8, 3, 12.98],
        [30, 3, 12.98],
        [30, 22, 12.98],
        [8, 22, 12.98],
      ],
      'fill="#BFE3F7" stroke="#FFFFFF" stroke-width="10"',
    );
    s += C.line(
      [
        [19, 3, 12.97],
        [19, 22, 12.97],
      ],
      'stroke="#FFFFFF" stroke-width="8"',
    );
    s += C.quad(-40, -30, 60, 13, 'fill="url(#lamp)"');
    return s;
  }
  function paper(C) {
    let s = C.quad(-2.6, -2.2, 9.4, 6.4, 'fill="#0A1A30" opacity="0.12" filter="url(#soft)"', 0);
    s += C.quad(-3, -2.6, 9, 6, 'fill="#FBFCFE" stroke="#C9D3DF" stroke-width="2"');
    for (let x = -3; x <= 9; x++)
      s += C.line(
        [
          [x, 0.001, -2.6],
          [x, 0.001, 6],
        ],
        'stroke="#9CC3E6" stroke-width="1.6"',
      );
    for (let z = -2; z <= 6; z++)
      s += C.line(
        [
          [-3, 0.001, z],
          [9, 0.001, z],
        ],
        'stroke="#9CC3E6" stroke-width="1.6"',
      );
    s += C.line(
      [
        [-2.2, 0.002, -2.6],
        [-2.2, 0.002, 6],
      ],
      'stroke="#E58FB5" stroke-width="2"',
    );
    return s;
  }
  function pencil(C) {
    const body = C.box(7.2, -1.2, 7.8, 5.2, 0.6, '#F2C94C', 0, { top: '#F7D774' });
    const er = C.box(7.2, 5.2, 7.8, 6.0, 0.6, '#E58FB5');
    const a = C.P(7.2, 0.3, -1.2),
      b = C.P(7.8, 0.3, -1.2),
      tip = C.P(7.5, 0.05, -2.4);
    const cone = `<path d="M ${a.x} ${a.y} L ${tip.x} ${tip.y} L ${b.x} ${b.y} Z" fill="#E9C9A0" stroke="${OUT}" stroke-width="2"/><circle cx="${tip.x}" cy="${tip.y}" r="4" fill="${OUT}"/>`;
    return { z: body.z, svg: Sc.shadow(C, 7.6, 2, 0.6, 3.6, 0.2) + body.svg + er.svg + cone };
  }
  function ruler(C) {
    const r = C.box(-6.2, -2, -4.2, 6.5, 0.25, '#E8C77A', 0, { top: '#F2D58E' });
    let ticks = '';
    for (let z = -1; z <= 6; z++)
      ticks += C.line(
        [
          [-4.2, 0.26, z],
          [-4.9, 0.26, z],
        ],
        `stroke="${OUT}" stroke-width="2"`,
      );
    return { z: r.z, svg: r.svg + ticks };
  }

  window.Desk = { desk, paper };

  Lesson.add({
    id: 's3',
    lines: [
      'Here is a shape on squared paper.',
      'Each little square is one centimetre wide.',
      'To find the perimeter, we count the edges all the way round.',
      'Our ant is back. Let’s walk round.',
      { text: 'Along the bottom: one, two, three, four.', hold: 0.2 },
      { text: 'Up one.', hold: 0.1 },
      { text: 'Back two.', hold: 0.3 },
      { text: 'Up two more.', hold: 0.3 },
      { text: 'Along the top, two.', hold: 0.2 },
      { text: 'And down three, to the start.', hold: 0.3 },
      'Now add them up.',
      'Four, plus one, plus two, plus two, plus two, plus three.',
      'That is fourteen.',
      'The perimeter is fourteen centimetres.',
      'Careful at the corners.',
      'A corner square can touch the edge twice.',
      { text: 'We count edges, not squares.', hold: 0.6 },
    ],
    draw(t, S) {
      // the bottom side keeps time with "one, two, three, four": the ant is half way along
      // each edge as its number is said
      const tNum = ['one,', 'two,', 'three,', 'four.'].map((w) => S.said(w));
      const ED = sides.map(() => EDGE);
      ED[0] = (tNum[3] - tNum[0]) / 3;
      const tSide = words.map((w) => S.said(w));
      tSide[0] = tNum[0] - ED[0] / 2;
      // the other sides are walked before the next one is named (or the adding starts)
      const tNext = [...tSide.slice(1), S.said('Now add them up')];
      for (let i = 1; i < sides.length; i++)
        ED[i] = Math.min(EDGE, ((tNext[i] - tSide[i]) * 0.9) / sides[i]);
      const tShape = S.said('a shape on squared'),
        tUnit = S.said('one centimetre'),
        tAnt = S.said('Our ant'),
        tAdd = S.said('Four, plus'),
        tEq = S.said('That is fourteen'),
        tP = S.said('The perimeter is'),
        tCorner = S.said('A corner square'),
        tNot = S.said('We count edges');
      // distance walked (in unit edges)
      let d = 0,
        moving = false;
      tSide.forEach((a, i) => {
        const k = clamp((t - a) / (sides[i] * ED[i]));
        if (k > 0 && k < 1) moving = true;
        d += sides[i] * k;
      });
      const k0 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([2.6, 8.0, -6.2], [2.5, 6.6, -4.9], k0),
        tgt: mix([2.6, 0, 1.4], [2.5, 0, 1.3], k0),
        fov: 42,
      });
      let s = desk(C) + paper(C);
      // the shape: tinted squares and its outline
      const ks = ease.out(prog(t, tShape, 0.8));
      for (const [x, z] of D.gridSquares)
        s += C.quad(
          x,
          z,
          x + 1,
          z + 1,
          `fill="#F3E2BD" opacity="${(0.95 * ks).toFixed(2)}"`,
          0.002,
        );
      if (ks > 0)
        s += C.poly(
          G.map(([x, z]) => [x, 0.003, z]),
          `fill="none" stroke="${HUD.C.ink}" stroke-width="5" stroke-linejoin="round" opacity="${ks.toFixed(2)}"`,
        );
      // one sample square
      const ku = ease.out(prog(t, tUnit, 0.5)) * (1 - prog(t, tAnt, 0.5));
      if (ku > 0) {
        s += C.quad(
          6,
          2,
          7,
          3,
          `fill="#BFE3F7" stroke="${HUD.C.skyDeep}" stroke-width="5" opacity="${ku.toFixed(2)}"`,
          0.004,
        );
        const p = C.P(6.5, 0, 3.75);
        s += HUD.pill(p.x, p.y - 10, '1 cm', ku, { ...HUD.tones.sky, size: 40 });
      }
      // trail and edge numbers
      if (d > 0) {
        const p = W3.trailPts(G, d, 0.004);
        s += C.line(
          p,
          'stroke="#C9A35B" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" filter="url(#glow)"',
        );
        s += C.line(
          p,
          'stroke="#C9A35B" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"',
        );
      }
      const pulse = (i) =>
        t > tCorner + 0.6 && (i === 0 || i === P - 1)
          ? 1 + 0.18 * Math.max(0, Math.sin((t - tCorner) * 6))
          : 1;
      const tEdge = [];
      edges.forEach((e, i) => {
        let side = 0,
          acc = 0;
        while (acc + sides[side] <= i) acc += sides[side++];
        tEdge[i] = tSide[side] + (i - acc + 0.5) * ED[side];
      });
      // corner square ring
      if (t > tCorner) {
        const k = ease.out(prog(t, tCorner, 0.6));
        s += C.quad(
          0,
          0,
          1,
          1,
          `fill="none" stroke="${HUD.C.danger}" stroke-width="6" stroke-dasharray="14 8" opacity="${k}"`,
          0.005,
        );
      }
      // the ant
      let at = d < P - 1e-6 ? W3.along(G, d) : { x: 0, z: 0, dir: [1, 0] };
      const aside = ease.io(prog(t, tEq, 1.4));
      if (aside > 0)
        at = { x: -1.7 * aside, z: 1.6 * aside, dir: aside < 1 ? [-0.73, 0.68] : [1, 0] };
      const kin = ease.out(prog(t, tAnt, 0.8));
      if (kin > 0) {
        const ax = at.x - (1 - kin) * 3;
        s += Critters.ant(C, ax, at.z, d <= 0 ? [1, 0] : at.dir, 1.05, t, {
          moving: moving || (kin > 0 && kin < 1) || (aside > 0 && aside < 1),
          happy: d >= P - 1e-6 && !moving && !(aside > 0 && aside < 1),
          blink: Cast.blink(t, 2.6),
        }).svg;
      }
      edges.forEach((e, i) => {
        const k = pop(t, tEdge[i], 0.35) * pulse(i);
        if (k <= 0) return;
        const p = C.P(e.m[0] + e.n[0] * 0.42, 0, e.m[1] + e.n[1] * 0.42);
        const hot = t > tCorner + 0.6 && (i === 0 || i === P - 1);
        s += HUD.pill(p.x, p.y, String(i + 1), k, {
          size: 30,
          ...(hot ? HUD.tones.red : HUD.tones.dark),
        });
      });
      s += W3.paint([pencil(C), ruler(C)]);
      // the working
      const g = HUD.C;
      const terms = sides.map((v, i) => [i ? ` + ${v}` : `${v}`, g.white]);
      const addLine = S.lineOf('Four, plus');
      const shown = terms.filter((_, i) => t >= S.word(addLine, 2 * i));
      const ans = [' = ', g.muted, `${P} cm`];
      const row1 = shown.length ? [...shown] : [];
      s += HUD.card(t, {
        a: tSide[0] - 0.5,
        x: 1300,
        y: 50,
        w: 570,
        title: 'Edges counted',
        big: {
          text: `${Math.floor(d + 1e-6)}`,
          colour: d >= P - 1e-6 ? g.brass : g.white,
          ring: d / P,
        },
        rows: [
          ...(row1.length ? [{ a: tAdd, segs: row1 }] : []),
          {
            a: tEq,
            segs: [
              [ans[0], ans[1]],
              [ans[2], t >= tP ? g.successInk : g.white],
            ],
            ring: tP,
            ringX: HUD.tw(' = ', 46),
            ringW: HUD.tw(`${P} cm`, 46),
          },
        ],
      });
      s += HUD.pill(960, 905, 'Count edges, not squares', pop(t, tNot, 0.5), {
        ...HUD.tones.dark,
        size: 42,
      });
      return s;
    },
  });
})();
