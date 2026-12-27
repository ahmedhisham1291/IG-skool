// Scene 5, the mistake: Mohamed uses "half the angle, double the total" although the numbers differ, 30 and
// 20. Shop B: 60 degrees is one sixth, 6 x 20 = 120, not 180.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tTwo = S.said('Here are two'),
        a1 = S.said('In shop A'),
        a120 = S.said('one hundred and twenty degrees'),
        n30 = S.said('That is thirty'),
        x3 = S.said('So the total is three'),
        r90 = S.said('Ninety people'),
        b1 = S.said('In shop B'),
        b60 = S.said('only sixty'),
        tMo = S.said('Mohamed says'),
        tDb = S.said('so double'),
        w180 = S.said('One hundred and eighty people'),
        tStop = S.said('Stop says'),
        tQ = S.said('How many people'),
        t20 = S.said('Twenty The'),
        tNot = S.said('The numbers are'),
        tRule = S.said('so the rule'),
        tAg = S.said('Start again'),
        s6 = S.said('Sixty degrees is'),
        x6 = S.said('Six times twenty'),
        r120 = S.said('is one hundred and twenty', x6),
        tSo = S.said('So the total is one'),
        tWhen = S.said('When you are'),
        tF = S.said('Find the fraction'),
        tB = S.said('and build');
      let s = Board.board(t);
      const col = (cx, c, title, a, aDeg, tag, n) =>
        g(
          W.fadeIn(t, a),
          HUD.T(cx, 92, title, { size: 56 }) +
            Pie.chart({
              cx,
              cy: 350,
              r: 210,
              angles: c.angles,
              cols: ['#8EC5EE', '#EEF2F7'],
              text: (i) => (i ? '' : t > aDeg ? ['juice', `${c.angles[0]}°`] : 'juice'),
              pull: (i) => (i ? 0 : 24),
              size: 38,
            }) +
            HUD.timedPill(t, cx, 625, `${n} people`, tag, { tone: 'sky', size: 52 }),
        );
      s += col(340, D.shopA, 'Shop A', tTwo, a120, n30, 30);
      s += col(940, D.shopB, 'Shop B', tTwo + 0.4, b60, t20, 20);
      for (let i = 2; i < 6; i++) {
        const [x, y] = Pie.at(940, 350, 210, i * 60);
        s += g(
          W.fadeIn(t, s6),
          `<path d="M 940 350 L ${x.toFixed(1)} ${y.toFixed(1)}" stroke="#1C6FB7" stroke-width="5" stroke-dasharray="14 10"/>`,
        );
      }
      const at = (cx, y, a, out, txt, tone, size = 58) =>
        HUD.timedPill(t, cx, y, txt, a, { tone, size, out });
      s += at(340, 760, x3, r90 - 0.1, '3 × 30', 'brass');
      s += at(340, 760, r90, null, '3 × 30 = 90', 'green');
      const wrong = W.fadeIn(t, w180) * (1 - W.fadeIn(t, tAg - 0.1));
      s += g(
        wrong,
        HUD.pill(940, 760, '2 × 90 = 180', 1, { ...HUD.tones.red, size: 58 }) +
          g(
            W.fadeIn(t, tNot),
            `<path d="M 770 800 L 1110 720" stroke="${W.RED_D}" stroke-width="12" stroke-linecap="round"/>`,
          ),
      );
      s += at(940, 760, x6, r120 - 0.1, '6 × 20', 'brass');
      s += at(940, 760, r120, null, '6 × 20 = 120', 'green');
      s += at(940, 870, tSo, null, 'total: 120, not 180', 'green', 46);
      const pill = (a, out, y, txt, tone, size = 52) =>
        HUD.timedPill(t, 1540, y, txt, a, { tone, size, out });
      s += pill(0.6, tMo - 0.1, 130, 'Mohamed loves this rule', 'dark', 50);
      s += HUD.bubble(t, tMo, 'half the angle …', 1530, 130, 1430, 560, {
        size: 52,
        out: tDb - 0.1,
      });
      s += HUD.bubble(t, tDb, 'double the total!', 1530, 130, 1430, 560, {
        size: 54,
        out: tStop - 0.1,
      });
      s += pill(tStop, tQ - 0.1, 130, 'Stop!', 'red', 80);
      s += pill(tQ, tNot - 0.1, 130, 'how many in shop B?', 'dark', 52);
      s += pill(tNot, tAg - 0.1, 130, '30 is not 20', 'red', 62);
      s += pill(tRule, tAg - 0.1, 260, 'no rule here', 'red', 56);
      s += pill(tAg, tWhen - 0.1, 130, 'start again', 'brass', 60);
      s += pill(s6, tWhen - 0.1, 260, '60° = 1/6', 'sky', 60);
      s += pill(tWhen, null, 130, 'not sure? No rule.', 'dark', 54);
      s += pill(tF, null, 255, 'find the fraction', 'sky', 56);
      s += pill(tB, null, 375, 'build the circle', 'green', 56);
      s += Board.kid(
        t,
        'mohamed',
        by(t, [
          [0, P('stand', 'proud', -10)],
          [tMo, P('pointUp', 'happy', -10)],
          [tStop, P('stand', 'surprised', 10)],
          [tAg, P('think', 'thinking', -10)],
          [tWhen, P('stand', 'happy', -10)],
        ]),
        { x: 1430, a: 0.4, h: 370 },
      );
      s += Board.kid(
        t,
        'nadeen',
        by(t, [
          [0, P('handsOnHips', 'determined', -15)],
          [tQ, P('point', 'explaining', -20)],
          [tWhen, P('stand', 'happy', -15)],
        ]),
        { x: 1700, a: tStop - 0.2, h: 360 },
      );
      return s;
    },
  });
})();
