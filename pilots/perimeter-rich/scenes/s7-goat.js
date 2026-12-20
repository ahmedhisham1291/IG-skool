// Scene 7, your turn: Mona's grandmother fences her 12 m by 7 m garden for her goat: 38 m.
// A real 5-second pause; then the working, the fence going up, and the goat leaving through
// the gap when only two sides are fenced.
(() => {
  const { ease, prog, mix, clamp, pop } = K;
  const { L, W } = D.goat;
  const pts = [
    [0, 0],
    [L, 0],
    [L, W],
    [0, W],
  ];
  const sides = D.sides(pts),
    P = D.goatP;
  const OUT = '#0A1A30';
  const rnd = W3.rng(77);
  const veg = Array.from({ length: 26 }, (_, i) => [0.8 + rnd() * 10.4, 0.8 + rnd() * 5.4, i]);

  function fencePosts(C, keep, t, tUp, tDrop) {
    // a post every metre round the edge; posts of the dropped sides sink away
    const items = [];
    let rails = '';
    const upK = (i) => ease.back(clamp((t - tUp - i * 0.06) / 0.5));
    for (let i = 0; i < P; i++) {
      const p = W3.along(pts, i);
      const kept =
        keep.includes(p.side) || (i === L + W && keep.includes(1)) || (i === 0 && keep.includes(0));
      const sink = kept ? 1 : 1 - ease.in(prog(t, tDrop, 0.6));
      const h = 1.1 * Math.min(1, upK(i)) * sink;
      if (h > 0.01)
        items.push(
          C.box(p.x - 0.09, p.z - 0.09, p.x + 0.09, p.z + 0.09, h, '#B9814B', 0, {
            top: '#D8A46A',
            sw: 1.5,
          }),
        );
    }
    const built = clamp((t - tUp) / (P * 0.06 + 0.3)) * P;
    for (let s = 0; s < 4; s++) {
      const kept = keep.includes(s) || t < tDrop;
      const a = pts[s],
        b = pts[(s + 1) % 4];
      const start = D.running(sides)[s] - sides[s];
      const k = clamp((built - start) / sides[s]) * (kept ? 1 : 1 - prog(t, tDrop, 0.4));
      if (k <= 0) continue;
      for (const h of [0.45, 0.85]) {
        const arr = [
          [a[0], h, a[1]],
          [a[0] + (b[0] - a[0]) * k, h, a[1] + (b[1] - a[1]) * k],
        ];
        rails +=
          C.line(arr, `stroke="${OUT}" stroke-width="8" stroke-linecap="round"`) +
          C.line(arr, 'stroke="#D8A46A" stroke-width="4.5" stroke-linecap="round"');
      }
    }
    return { items, rails };
  }
  function hay(C, x, z) {
    const b = C.box(x, z, x + 1.4, z + 0.9, 0.8, '#E9C46A', 0, { top: '#F2D58E' });
    return { z: b.z, svg: Sc.shadow(C, x + 0.7, z + 0.45, 1, 0.7, 0.2) + b.svg };
  }

  Lesson.add({
    id: 's7',
    lines: [
      'Your turn.',
      'Mona’s grandmother has a rectangular garden in Mansoura.',
      'It is twelve metres long and seven metres wide.',
      'She wants a fence all the way round, to keep her goat inside.',
      'How many metres of fence does she need?',
      { text: 'Pause the video now, and work it out.', hold: 5.0, pause: 5.0 },
      'Ready?',
      'The garden is a rectangle.',
      'Add the length and the width.',
      'Twelve plus seven is nineteen.',
      'Then double it.',
      'Two times nineteen is thirty-eight.',
      { text: 'She needs thirty-eight metres of fence.', hold: 1.2 },
      { text: 'If you only added twelve and seven, you fenced two sides.', hold: 0.4 },
      { text: 'The goat walks out of the other two!', hold: 3.0 },
    ],
    draw(t, S) {
      const tLen = S.said('twelve metres long'),
        tWid = S.said('seven metres wide'),
        tGoat = S.said('keep her goat'),
        tHow = S.said('How many metres'),
        tPause = S.said('Pause the video'),
        tAdd = S.said('Twelve plus seven'),
        tDouble = S.said('Two times nineteen'),
        tNeeds = S.said('She needs'),
        tOnly = S.said('If you only'),
        tOut = S.said('The goat walks out');
      const C = W3.cam({
        pos: mix([6, 7.4, -15.5], [6, 6.6, -13.2], ease.io(prog(t, 0, S.dur))),
        tgt: [6, 1.4, 4.6],
        fov: 40,
        cx: 640,
        cy: 560,
      });
      let s = Sc.sky(C, t, { ground: '#6DB36B' });
      s += C.quad(-60, -30, 70, 60, 'fill="#6DB36B"');
      s += C.poly(
        [
          [-80, 0, 60],
          [-40, 9, 70],
          [0, 4, 66],
          [30, 11, 72],
          [80, 3, 62],
          [80, 0, 60],
        ],
        'fill="#8CC78A"',
      );
      s += Sc.tufts(C, -12, -8, 24, 16, 500, '#3E8E4F', 13, 0.16);
      s += C.quad(-1.2, -1.2, L + 1.2, W + 1.2, 'fill="#CDB487"');
      s += C.quad(0, 0, L, W, 'fill="#4CAF6A"', 0.01);
      for (let r = 0; r < 6; r++)
        s += C.quad(
          0.6,
          0.7 + r * 1.05,
          L - 0.6,
          1.1 + r * 1.05,
          'fill="#8A5A34" opacity="0.55"',
          0.015,
        );
      const tUp = tNeeds + 0.2,
        tDrop = tOnly + 1.6;
      const keep = t < tDrop ? [0, 1, 2, 3] : [0, 1];
      const f = t > tUp ? fencePosts(C, keep, t, tUp, tDrop) : { items: [], rails: '' };
      // red dashes where the fence is missing
      if (t > tDrop)
        for (const i of [2, 3]) {
          const a = pts[i],
            b = pts[(i + 1) % 4];
          s += C.line(
            [
              [a[0], 0.03, a[1]],
              [b[0], 0.03, b[1]],
            ],
            `stroke="#E5484D" stroke-width="8" stroke-dasharray="18 12" opacity="${ease.out(prog(t, tDrop, 0.5))}"`,
          );
        }
      // the goat: grazes inside, then walks out through the open left side
      const ex = ease.io(prog(t, tOut - 0.4, 3.2));
      const gx = mix([5.2], [-4.5], ex)[0],
        gz = 3.6 - ex * 0.6;
      const walking = ex > 0 && ex < 1;
      const gt = Critters.goat(C, gx, gz, 1.9, t, {
        flip: ex > 0,
        walking,
        chew: !walking,
        lid: t > tOut,
        headDown: t < tGoat ? 18 * Math.max(0, Math.sin(t * 0.9)) : 0,
      });
      const far = [-30, -22, -14, -6, 2, 10, 18, 26, 34, 42].map((x, i) =>
        Sc.tree(C, x + (i % 3) * 2, 34 + (i % 2) * 4, 7 + (i % 3), i % 2),
      );
      const props = [
        Sc.house(C, -2, 13, 6, 17, 3.2, '#F2E6D0', '#B5523A'),
        Sc.tree(C, -6, 10, 6, 0),
        Sc.tree(C, 15.5, 11, 6.5, 1),
        Sc.tree(C, 18, 4, 5.5, 0),
        Sc.bush(C, -4.5, 2, 1.4),
        hay(C, 14.6, 5.6),
        ...far,
        gt,
        ...f.items,
        ...veg.map(([x, z, i]) => Sc.flower(C, x, z, i % 2 ? 1 : 4, t, 1.2)),
      ];
      s += W3.paint(props) + f.rails;
      const lab = (x, z, txt, a, o) => {
        const p = C.P(x, 0, z);
        return HUD.timedPill(t, p.x, p.y, txt, a, o);
      };
      s += lab(L / 2, -1.9, `${L} m`, tLen) + lab(L + 1.9, W / 2, `${W} m`, tWid);
      s += HUD.bubble(
        t,
        tGoat + 0.4,
        'Meh-eh-eh!',
        gt.head.x + 120,
        gt.head.y - 90,
        gt.head.x,
        gt.head.y,
        { out: tHow, size: 46 },
      );
      s += HUD.bubble(
        t,
        tOut + 1.6,
        'Bye!',
        gt.head.x - 40,
        gt.head.y - 100,
        gt.head.x,
        gt.head.y,
        { size: 50 },
      );
      const g = HUD.C;
      s += HUD.card(t, {
        a: tHow,
        x: 1310,
        y: 40,
        w: 570,
        title: 'Fence needed',
        big: {
          text: t >= tDouble ? `${P} m` : '? m',
          colour: t >= tDouble ? g.brass : g.white,
          a: tDouble,
        },
        rows: [
          {
            a: tAdd,
            segs: [
              [`${L} + ${W}`, g.white],
              [' = ', g.muted],
              [`${D.goatHalf}`, g.white],
            ],
          },
          {
            a: tDouble,
            segs: [
              [`2 × ${D.goatHalf}`, g.white],
              [' = ', g.muted],
              [`${P} m`, t >= tNeeds ? g.successInk : g.white],
            ],
            ring: tNeeds,
            ringX: HUD.tw(`2 × ${D.goatHalf} = `, 46),
            ringW: HUD.tw(`${P} m`, 46),
          },
          {
            a: tOnly + 0.8,
            gap: 30,
            size: 40,
            segs: [
              [`${D.goatHalf} m`, g.dangerInk],
              [' fences only 2 sides', g.muted],
            ],
          },
        ],
      });
      s += HUD.pauseCard(t, tPause, S.lines[5].end - tPause, 1600, 640);
      return s;
    },
  });
})();
