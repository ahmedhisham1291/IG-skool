// Scene 5, the mistake: both lake sectors are 90 degrees, but a quarter of 240 is 60 students and a quarter
// of 160 is 40. The same angle is the same proportion, not the same number.
(() => {
  const W = Work;
  const { P, by, g, frac, ink } = St;
  const NAMES = ['beach', 'museum', 'lake'];
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tLake = S.said('Look at the'),
        a8 = S.said('In Year eight'),
        a9 = S.said('In Year nine'),
        tNa = S.said('Nadeen says'),
        tSoN = S.said('So the same'),
        tPz = S.said('Think about'),
        t90 = S.said('Ninety degrees is'),
        o8 = S.said('A quarter of two'),
        r8 = S.said('is sixty'),
        o9 = S.said('A quarter of one'),
        r9 = S.said('is forty'),
        tNot = S.said('Not the same'),
        tSame = S.said('The same angle'),
        tNum = S.said('It does not'),
        tBef = S.said('Before you'),
        tFind = S.said('find the total');
      let s = Board.board(t);
      const col = (cx, c, title, total, aDeg, o, r, n) =>
        HUD.T(cx, 90, title, { size: 56 }) +
        Pie.chart({
          cx,
          cy: 340,
          r: 200,
          angles: c.angles,
          text: (i) => (i === 2 && t > aDeg ? ['lake', '90°'] : NAMES[i]),
          pull: (i) => (i === 2 ? 30 * W.fadeIn(t, tLake) : 0),
          dim: (i) => t > tLake && i !== 2,
          size: 38,
        }) +
        ink(t, o - 0.2, cx, 620, `total: ${total}`, {
          j: 1,
          size: 50,
          fill: W.BRASS_D,
          anchor: 'middle',
        }) +
        frac(t, o, cx - 215, 730, 1, 4, { size: 58 }) +
        ink(t, o + 0.3, cx - 170, 732, `of ${total}`, { j: 1, size: 62 }) +
        ink(t, r, cx + 40, 732, `= ${n}`, { j: 1, size: 70, fill: W.GREEN_D });
      s += col(360, D.y8, 'Year 8', 240, a8, o8, r8, 60);
      s += col(960, D.y9, 'Year 9', 160, a9, o9, r9, 40);
      const pill = (a, out, y, txt, tone, size = 52) =>
        HUD.timedPill(t, 1550, y, txt, a, { tone, size, out });
      s += pill(0.6, tNa - 0.1, 110, 'a common mistake', 'red', 54);
      s += HUD.bubble(t, tNa, 'the same sectors …', 1530, 130, 1700, 560, {
        size: 50,
        out: tSoN - 0.1,
      });
      s += HUD.bubble(t, tSoN, 'the same number!', 1530, 130, 1700, 560, {
        size: 54,
        out: tPz - 0.1,
      });
      s += g(
        W.fadeIn(t, tPz) * (1 - W.fadeIn(t, tNot - 0.1)),
        Draw.pizza(1390, 260, 80, { cut: 1, pull: 35, only: 0.5 }) +
          Draw.pizza(1640, 250, 150, { cut: 1, pull: 45, only: 0.5 }),
      );
      s += pill(t90, tNot - 0.1, 490, '90° = a quarter', 'brass', 54);
      s += pill(tNot, tSame - 0.1, 160, '60 is not 40!', 'red', 66);
      s += pill(tSame, tBef - 0.1, 130, 'same angle:', 'dark', 56);
      s += pill(tSame + 1, tBef - 0.1, 260, 'same proportion', 'green', 58);
      s += pill(tNum, tBef - 0.1, 390, 'not the same number', 'red', 52);
      s += pill(tBef, null, 160, 'numbers?', 'dark', 60);
      s += pill(tFind, null, 310, 'first, find the total', 'green', 56);
      s += Board.kid(
        t,
        'nadeen',
        by(t, [
          [0, P('stand', 'happy', -15)],
          [tNa, P('point', 'happy', -20)],
          [tPz, P('think', 'thinking', -15)],
          [tNot, P('stand', 'surprised', -10)],
          [tSame, P('stand', 'happy', -10)],
        ]),
        { x: 1700, a: tNa - 0.5, h: 340 },
      );
      s += Board.kid(t, 'hana', P('point', 'explaining', 15), {
        x: 1400,
        a: tPz,
        h: 310,
        out: null,
      });
      return s;
    },
  });
})();
