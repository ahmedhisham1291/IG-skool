// Scene 5, with me: a step with a ramp beside it, 2 m2 and 1.5 m2, 4 m long: 14 m3.
(() => {
  const W = Work;
  const { ramp: R } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const t0 = S.said('This is a step'),
        t1 = S.said('The step is two'),
        t2 = S.said('and the ramp is'),
        t3 = S.said('They are both'),
        t4 = S.said('and four metres'),
        tW = S.said('Where do we cut'),
        tH = S.said('Here'),
        a0 = S.said('What shape is'),
        a1 = S.said('A rectangle'),
        a2 = S.said('Two times one'),
        b0 = S.said('And the second'),
        b1 = S.said('A triangle'),
        b2 = S.said('A half'),
        c1 = S.said('Together', b2),
        d0 = S.said('Now the length'),
        d1 = S.said('Three point five times');
      let s = Board.board(t, { label: 'With me' });
      s += `<path d="M 1130 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const F = Wrap.frame(140, 660, 132);
      const step = Wrap.rect(R.a, R.h),
        ramp = [
          [R.a, 0],
          [R.a + R.b, 0],
          [R.a, R.h],
        ];
      s += `<g opacity="${W.fadeIn(t, t0, 0.4).toFixed(3)}">${Wrap.prism(F, step, 0, R.l, Carton.BODY)}${Wrap.prism(F, ramp, 0, R.l, Carton.ROOF)}</g>`;
      const glow = (pts, a, b) =>
        Wrap.face(
          pts.map((q) => F.P(...q)),
          '#FFE08A',
          { fo: 0.8 * Carton.p(t, a, b), sw: 0.01 },
        );
      s += glow(step, a0, b0) + glow(ramp, b0, c1);
      const lab = (at, q, dx, dy, text, tone = 'plain', out) =>
        Wrap.label(t, at, F, q, dx, dy, text, tone, 54, out);
      s +=
        lab(t1, [R.a / 2, 0], 0, 52, `${R.a} m`) +
        lab(t2, [R.a + R.b / 2, 0], 0, 52, `${R.b} m`) +
        lab(t3, [0, R.h / 2], -44, 0, `${R.h} m`) +
        lab(t4, [R.a + R.b, 0, R.l / 2], 70, 34, `${R.l} m`);
      s += Wrap.seg(t, tH, F, [R.a, -0.25, 0], [R.a, R.h + 0.25, 0], {
        col: '#C23B3B',
        dash: '22 14',
        sw: 10,
      });
      s += Wrap.pill(t, tW, 560, 270, 'Where do we cut?', 'dark', 62, a0 - 0.1);
      s +=
        lab(a2 + 1.2, [R.a / 2, R.h / 2], 22, 0, `${R.rect} m²`, 'brass') +
        lab(b2 + 2.2, [R.a + R.b * 0.3, R.h * 0.3], 0, 0, `${R.tri} m²`, 'sky');
      s += Carton.rows(
        t,
        1175,
        190,
        [
          [a1, 'the step: a rectangle', 54, W.INK2],
          [a2, `${R.a} × ${R.h} = ${R.rect} m²`, 64],
          [b1, 'the ramp: a triangle', 54, W.INK2],
          [b2, `½ × ${R.b} × ${R.h} = ${R.tri} m²`, 64],
          [c1, `${R.rect} + ${R.tri} = ${R.front} m²`, 64],
          [d0, 'times the length', 54, W.INK2],
          [d1, `${R.front} × ${R.l}`, 64],
          [d1 + 1.9, `= ${R.total} m³`, 96, W.GREEN_D],
        ],
        95,
      );
      return s;
    },
  });
})();
