// Scene 2, the idea: an ant walks round a 3-4-5 triangular flower bed in the school garden.
(() => {
  const { ease, prog, mix, clamp, pop } = K;
  const bed = D.bed,
    sides = D.bedSides,
    P = D.sum(sides);
  const RIM = 0.18;
  const WALK = sides.map((s) => s * 0.75); // seconds per side
  const rnd = W3.rng(21);
  // flowers inside the triangle x >= 0, z >= 0, x/4 + z/3 <= 1 (kept off the rim)
  const flowers = [];
  while (flowers.length < 34) {
    const x = 0.25 + rnd() * 3.5,
      z = 0.25 + rnd() * 2.6;
    if (x / 4 + z / 3 <= 0.86) flowers.push([x, z, flowers.length]);
  }
  const lawnTrees = [
    [-4.5, 7.5, 4.5, 0],
    [-1.6, 8.6, 5, 1],
    [6.8, 7.6, 4.6, 1],
    [9.5, 8.4, 5.2, 0],
  ];
  function school(C) {
    let s = C.box(-14, 10, 18, 14, 6.5, '#EDE3CF', 0, { top: '#C9BBA0' }).svg;
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 10; i++) {
        const x = -12.5 + i * 3.1,
          y = 1.2 + r * 2.7;
        s += C.poly(
          [
            [x, y, 9.98],
            [x + 1.8, y, 9.98],
            [x + 1.8, y + 1.6, 9.98],
            [x, y + 1.6, 9.98],
          ],
          'fill="#8EC5E8" stroke="#0A1A30" stroke-width="2"',
        );
      }
    s += C.poly(
      [
        [4.2, 0, 9.97],
        [6.4, 0, 9.97],
        [6.4, 2.6, 9.97],
        [4.2, 2.6, 9.97],
      ],
      'fill="#1C6FB7" stroke="#0A1A30" stroke-width="2"',
    );
    return s;
  }
  function bedDraw(C, t, trailD) {
    const k = 1;
    let s = '';
    const top = bed.map(([x, z]) => [x, RIM, z]);
    // front faces of the raised wooden rim
    for (let i = 0; i < 3; i++) {
      const a = bed[i],
        b = bed[(i + 1) % 3];
      s += C.poly(
        [
          [a[0], 0, a[1]],
          [b[0], 0, b[1]],
          [b[0], RIM, b[1]],
          [a[0], RIM, a[1]],
        ],
        `fill="#8A5A34" stroke="#0A1A30" stroke-width="2" opacity="${k}"`,
      );
    }
    s += C.poly(
      top,
      `fill="#7A5236" stroke="#C98F56" stroke-width="9" stroke-linejoin="round" opacity="${k}"`,
    );
    s += C.poly(top, `fill="none" stroke="#0A1A30" stroke-width="2" opacity="${k}"`);
    s += W3.paint(
      flowers.map(([x, z, i]) =>
        k > 0.6 ? Sc.flower({ ...C, P: (a, b, c) => C.P(a, b + RIM, c) }, x, z, i, t, 0.9) : null,
      ),
    );
    if (trailD > 0) {
      const p = W3.trailPts(bed, trailD, RIM + 0.01);
      s +=
        C.line(
          p,
          'stroke="#C9A35B" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" filter="url(#glow)"',
        ) +
        C.line(
          p,
          'stroke="#C9A35B" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"',
        );
    }
    return s;
  }

  function bench(C, x, z) {
    const legs = [
      C.box(x, z, x + 0.1, z + 0.1, 0.45, '#51607A'),
      C.box(x + 1.7, z, x + 1.8, z + 0.1, 0.45, '#51607A'),
    ];
    const seat = C.box(x - 0.1, z - 0.1, x + 1.9, z + 0.45, 0.08, '#C98F56', 0.45);
    const back = C.box(x - 0.1, z + 0.4, x + 1.9, z + 0.5, 0.5, '#B9814B', 0.6);
    return {
      z: seat.z,
      svg:
        Sc.shadow(C, x + 0.9, z + 0.2, 1.2, 0.6, 0.2) +
        legs.map((l) => l.svg).join('') +
        seat.svg +
        back.svg,
    };
  }
  function can(C, x, z) {
    const body = C.box(x, z, x + 0.35, z + 0.25, 0.32, '#3498DB');
    const a = C.P(x + 0.35, 0.22, z + 0.12),
      b = C.P(x + 0.65, 0.42, z + 0.12),
      h0 = C.P(x + 0.05, 0.32, z + 0.12),
      h1 = C.P(x + 0.3, 0.32, z + 0.12),
      hm = C.P(x + 0.17, 0.5, z + 0.12);
    return {
      z: body.z,
      svg:
        Sc.shadow(C, x + 0.2, z + 0.12, 0.35, 0.3, 0.2) +
        body.svg +
        `<path d="M ${a.x} ${a.y} L ${b.x} ${b.y}" stroke="#0A1A30" stroke-width="9" stroke-linecap="round"/><path d="M ${a.x} ${a.y} L ${b.x} ${b.y}" stroke="#3498DB" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M ${h0.x} ${h0.y} Q ${hm.x} ${hm.y - 20} ${h1.x} ${h1.y}" stroke="#0A1A30" stroke-width="5" fill="none"/>`,
    };
  }

  Lesson.add({
    id: 's2',
    lines: [
      'Perimeter is the distance all the way round the edge of a shape.',
      'Imagine a little ant walking round a flower bed.',
      'The flower bed is a triangle.',
      'This side is three metres.',
      'This side is four metres.',
      'And this long side is five metres.',
      'The ant starts at the top corner.',
      { text: 'It walks down three metres.', hold: 0.6 },
      { text: 'Then four more along the bottom.', hold: 0.9 },
      'Three plus four makes seven metres.',
      { text: 'Then five more, back up to the start.', hold: 1.2 },
      'Seven plus five makes twelve metres.',
      'The ant is back where it started.',
      'So the perimeter of the flower bed is twelve metres.',
      'A perimeter is a length, so it always has a unit,',
      { text: 'like metres or centimetres.', hold: 0.6 },
    ],
    draw(t, S) {
      const tWalk = [S.said('It walks down'), S.said('Then four more'), S.said('Then five more')];
      const tBed = S.said('The flower bed is'),
        tAnt = S.said('Imagine a little ant'),
        tSum1 = S.said('Three plus four'),
        tSum2 = S.said('Seven plus five'),
        tP = S.said('So the perimeter'),
        tBack = S.said('The ant is back');
      let d = 0,
        moving = false,
        side = 0;
      for (let i = 0; i < 3; i++) {
        // a side takes WALK seconds, or less when its sum is said sooner
        const by = [tWalk[1], tSum1, tSum2][i];
        const k = clamp((t - tWalk[i]) / Math.min(WALK[i], (by - tWalk[i]) * 0.9));
        if (k > 0) side = i;
        if (k > 0 && k < 1) moving = true;
        d += sides[i] * k;
      }
      // camera: a slow drift in, from the lawn towards the bed
      const k0 = ease.io(prog(t, 0, 9));
      const C = W3.cam({
        pos: mix([1.0, 3.6, -4.6], [1.7, 3.1, -3.3], k0),
        tgt: mix([1.4, 0.75, 1.5], [1.75, 0.4, 1.2], k0),
      });
      let s = Sc.sky(C, t, { sunX: 1600 });
      s += C.quad(-40, -20, 40, 40, 'fill="#3A9A5E"');
      for (let i = -8; i < 10; i++)
        s += C.quad(i * 1.6, -6, i * 1.6 + 0.8, 9, 'fill="#44A468" opacity="0.55"');
      s += C.quad(-40, 9, 40, 40, 'fill="#C9BBA0"');
      s += school(C);
      s += C.quad(-1.5, -1.2, 6, -0.6, 'fill="#D9CBB0" stroke="#0A1A30" stroke-width="1.5"');
      s += Sc.tufts(C, -6, -4, 10, 12, 700, '#2A7D4A', 5, 0.1);
      // the ant: before the walk it waits at the top corner
      const at =
        d < P - 1e-6
          ? W3.along(bed, Math.min(d, P - 1e-6))
          : { x: bed[0][0], z: bed[0][1], dir: [0, -1] };
      const dir = d <= 0 ? [0, -1] : at.dir;
      const antOn = ease.out(prog(t, tAnt + 0.6, 0.5));
      const enterZ = (1 - antOn) * 1.6;
      const happy = t > tBack && !moving;
      const ant =
        antOn > 0
          ? Critters.ant(
              { ...C, P: (x, y, z) => C.P(x, y + RIM, z) },
              at.x - enterZ * 0.4,
              at.z + enterZ,
              dir,
              0.62,
              t,
              {
                moving: moving || (antOn > 0 && antOn < 1),
                happy,
                sweat: side === 2 && moving,
                blink: Cast.blink(t, 2.9),
              },
            )
          : null;
      s += W3.paint([
        ...lawnTrees.map(([x, z, h, k]) => Sc.tree(C, x, z, h, k)),
        Sc.bush(C, -2.2, 4.2, 1.3),
        Sc.bush(C, 5.6, 4.8, 1.4, '#3A9150'),
        Sc.bush(C, 6.2, 1.0, 1.0),
        Sc.bush(C, -2.6, 0.4, 0.9, '#3A9150'),
        bench(C, -4.2, 3.6),
        can(C, 4.1, 2.0),
      ]);
      s += bedDraw(C, t, d);
      const ko = ease.io(prog(t, tBed, 1.2)) * (1 - prog(t, tWalk[0], 0.5));
      if (ko > 0)
        s += C.line(
          W3.trailPts(bed, P * Math.min(1, ko * 1.0001), RIM + 0.01),
          `stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="${(1 - prog(t, tWalk[0], 0.5)).toFixed(2)}"`,
        );
      if (ant) s += ant.svg;
      // side labels pop as each side is named
      const lab = (x, z, txt, a, tone) => {
        const p = C.P(x, RIM, z);
        return HUD.pill(p.x, p.y, txt, pop(t, a, 0.5), HUD.tones[tone || 'plain']);
      };
      s += lab(-0.75, 1.5, `${sides[0]} m`, S.said('three metres'));
      s += lab(2, -0.4, `${sides[1]} m`, S.said('four metres'));
      s += lab(2.55, 1.95, `${sides[2]} m`, S.said('five metres'));
      // the start corner
      if (t > S.said('The ant starts')) {
        const p = C.P(bed[0][0], RIM, bed[0][1]);
        const k = pop(t, S.said('The ant starts'), 0.5);
        s += `<circle cx="${p.x}" cy="${p.y}" r="${18 * k}" fill="none" stroke="#C9A35B" stroke-width="5"/>`;
        s += HUD.pill(p.x - 150, p.y - 40, 'Start', k * (1 - prog(t, tWalk[0] + 1, 0.4)), {
          ...HUD.tones.dark,
          size: 34,
        });
      }
      const g = HUD.C;
      s += HUD.banner(t, 0.5, 'Perimeter: the distance all the way round', {
        size: 52,
        y: 92,
        x: 960,
        out: tAnt + 1.2,
      });
      const rowA = [
        [`${sides[0]} + ${sides[1]}`, g.white],
        [' = ', g.muted],
        [`${sides[0] + sides[1]} m`, g.white],
      ];
      const rowB = [
        [`${sides[0] + sides[1]} + ${sides[2]}`, g.white],
        [' = ', g.muted],
        [`${P} m`, t >= tP ? g.successInk : g.white],
      ];
      s += HUD.card(t, {
        a: tWalk[0] - 0.8,
        x: 1310,
        y: 50,
        w: 560,
        title: 'Distance walked',
        big: {
          text: `${Math.floor(d + 1e-6)} m`,
          colour: d >= P - 1e-6 ? g.brass : g.white,
          ring: d / P,
        },
        rows: [
          { a: tSum1, segs: rowA },
          {
            a: tSum2,
            segs: rowB,
            ring: tP,
            ringX: HUD.segW(rowB.slice(0, 2)),
            ringW: HUD.tw(`${P} m`, 46),
          },
        ],
      });
      const tu = S.said('like metres');
      ['m', 'cm', 'km'].forEach(
        (u, i) =>
          (s += HUD.pill(470 + i * 190, 400, u, pop(t, tu + i * 0.3, 0.5), HUD.tones.brass)),
      );
      s += HUD.pill(
        650,
        290,
        'A perimeter always has a unit',
        pop(t, S.said('always has a unit'), 0.5),
        { ...HUD.tones.dark, size: 40 },
      );
      return s;
    },
  });
})();
