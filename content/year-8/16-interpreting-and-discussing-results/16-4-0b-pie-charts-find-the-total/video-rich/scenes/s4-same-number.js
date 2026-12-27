// Scene 4: forty students choose juice in both years, 60 degrees in Year 8 and 120 degrees in Year 9. The
// totals are 240 and 120: double the sector, half the total.
(() => {
  const W = Work;
  const { P, by, g, frac, ink } = St;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const t40 = S.said('In both years'),
        f1 = S.said('Forty and'),
        f2 = S.said('and forty But'),
        tLook = S.said('But look at'),
        a8 = S.said('juice is sixty'),
        a9 = S.said('juice is one hundred'),
        tHow = S.said('How is that'),
        tFind = S.said('Find the totals'),
        s8 = S.said('sixty degrees is one'),
        x8 = S.said('so the total is six'),
        r8 = S.said('Two hundred and forty'),
        s9 = S.said('one hundred and twenty degrees is one'),
        x9 = S.said('So the total is three'),
        r9 = S.said('One hundred and twenty students'),
        tSee = S.said('Do you see'),
        tNum = S.said('The number is'),
        tDbl = S.said('The sector in'),
        tHalf = S.said('So the total in'),
        tSm = S.said('In a small'),
        tBg = S.said('In a big');
      let s = Board.board(t);
      const col = (cx, c, title, aDeg, tag, copies, sAt, xAt, rAt, n, d) => {
        let q = HUD.T(cx, 92, title, { size: 56 });
        q += Pie.chart({
          cx,
          cy: 350,
          r: 210,
          angles: c.angles,
          cols: ['#8EC5EE', '#EEF2F7'],
          text: (i) => (i ? '' : t > aDeg ? ['juice', `${c.angles[0]}°`] : 'juice'),
          pull: (i) => (i ? 0 : 24 * W.fadeIn(t, tLook)),
          size: 38,
        });
        // the copies that fill the circle, as thin lines
        const k = W.fadeIn(t, sAt);
        for (let i = 2; i < copies; i++) {
          const [x, y] = Pie.at(cx, 350, 210, (i * 360) / copies);
          q += g(
            k,
            `<path d="M ${cx} 350 L ${x.toFixed(1)} ${y.toFixed(1)}" stroke="#1C6FB7" stroke-width="5" stroke-dasharray="14 10"/>`,
          );
        }
        q += HUD.timedPill(t, cx, 625, '40 students', tag, { tone: 'sky', size: 50 });
        q += frac(t, sAt + 0.6, cx - 240, 760, n, d, { size: 58 });
        q += ink(t, xAt, cx - 190, 762, `→  ${copies} × 40`, { j: 1, size: 60 });
        q += ink(t, rAt, cx + 114, 762, `= ${copies * 40}`, { j: 1, size: 66, fill: W.GREEN_D });
        q += g(
          W.fadeIn(t, rAt),
          HUD.T(cx, 860, `total: ${c.total}`, { size: 56, fill: W.GREEN_D }),
        );
        return q;
      };
      s += col(340, D.y8, 'Year 8', a8, f1, 6, s8, x8, r8, 1, 6);
      s += col(940, D.y9, 'Year 9', a9, f2, 3, s9, x9, r9, 1, 3);
      const pill = (a, out, y, txt, tone, size = 52) =>
        HUD.timedPill(t, 1540, y, txt, a, { tone, size, out });
      s += pill(t40, tLook - 0.1, 130, 'juice: 40 in both', 'dark', 58);
      s += pill(tLook, tHow - 0.1, 130, 'but the sectors …', 'brass', 58);
      s += pill(tHow, tFind - 0.1, 130, 'How is that possible?', 'dark', 54);
      s += pill(tFind, tSee - 0.1, 130, 'find the totals', 'brass', 60);
      s += pill(tNum, tSm - 0.1, 110, 'the same number', 'sky', 58);
      s += pill(tDbl, tSm - 0.1, 235, 'sector: double', 'brass', 60);
      s += pill(tHalf, tSm - 0.1, 360, 'total: half', 'green', 66);
      s += pill(tSm, null, 130, 'small group: 40 is a big part', 'brass', 46);
      s += pill(tBg, null, 260, 'big group: 40 is a small part', 'sky', 46);
      s += Board.kid(
        t,
        'nadeen',
        by(t, [
          [0, P('stand', 'happy', -15)],
          [tLook, P('point', 'happy', -20)],
          [tHow, P('think', 'puzzled', -15)],
          [tSee, P('point', 'happy', -20)],
          [tSm, P('stand', 'explaining', -15)],
        ]),
        { x: 1600, a: 0.4, h: 380 },
      );
      return s;
    },
  });
})();
