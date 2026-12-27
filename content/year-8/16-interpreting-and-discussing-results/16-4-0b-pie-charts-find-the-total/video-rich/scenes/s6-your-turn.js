// Scene 6: percentages on a pie chart, 25% of 80 is 20; then your turn [3 marks]: (A) 45 degrees is 15
// people, total 120; (B) 90 degrees is 15 people, total 60; (C) 30% of 200 is 60.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tPc = S.said('percentages not'),
        tEa = S.said('That is even'),
        tWh = S.said('The whole circle'),
        t80 = S.said('Here eighty'),
        t25 = S.said('Twenty-five per'),
        tQ = S.said('A quarter of'),
        tDone = S.said('Done'),
        tYour = S.said('Now your turn'),
        q = ['Part A', 'Part B', 'Part C'].map((p) => S.said(p, tYour)),
        d1 = S.said('That is fifteen'),
        d2 = S.said('but the sector'),
        d3 = S.said('Thirty per cent'),
        tPause = S.said('Pause the video'),
        tR = S.said('Ready'),
        r = ['Part A', 'Part B', 'Part C'].map((p) => S.said(p, tR)),
        x1 = S.said('Eight times', tR),
        a1 = S.said('is one hundred', tR),
        w2 = S.said('is a quarter', tR),
        x2 = S.said('Four times', tR),
        a2 = S.said('is sixty people', tR),
        rule = S.said('The same number', tR),
        x3 = S.said('Ten per cent', tR),
        a3 = S.said('So thirty per', tR);
      let s = Board.board(t);
      const one = 1 - W.fadeIn(t, tYour - 0.1);
      const ang = D.pct.parts.map((v) => v * 3.6);
      s += g(
        one,
        Pie.chart({
          cx: 540,
          cy: 485,
          r: 340,
          angles: ang,
          draw: K.ease.io(K.prog(t, 0.4, 1)),
          text: (i) =>
            t > tPc ? (i === 0 && t > t25 ? ['walk', '25%'] : `${D.pct.parts[i]}%`) : '',
          pull: (i) => (i === 0 ? 34 * W.fadeIn(t, t25) : 0),
          dim: (i) => t > t25 && i !== 0,
          size: 74,
        }) +
          HUD.timedPill(t, 1400, 170, 'percentages, not angles', tPc, { tone: 'dark', size: 56 }) +
          HUD.timedPill(t, 1400, 330, 'whole circle = 100%', tWh, { tone: 'brass', size: 60 }) +
          HUD.timedPill(t, 1400, 480, '80 students', t80, {
            tone: 'sky',
            size: 60,
            out: tQ - 0.1,
          }) +
          HUD.timedPill(t, 1400, 480, '1/4 of 80 = 20', tQ, { tone: 'green', size: 66 }) +
          HUD.timedPill(t, 1400, 630, 'done!', tDone, { tone: 'green', size: 60 }),
      );
      s += Board.kid(
        t,
        'mohamed',
        by(t, [
          [0, P('point', 'happy', -20)],
          [tEa, P('cheer', 'happy', -10)],
          [tWh, P('point', 'happy', -20)],
        ]),
        {
          x: 1700,
          a: 0.5,
          out: tYour - 0.2,
          h: 290,
        },
      );
      s += HUD.timedPill(t, 960, 420, 'Your turn', tYour, {
        tone: 'dark',
        size: 96,
        out: q[0] - 0.1,
      });
      // three questions, each with its chart
      const X = [60, 670, 1280];
      const card = (i, body, lines) => {
        const on = t > r[i] && t < (r[i + 1] ?? 999);
        return g(
          W.fadeIn(t, q[i]),
          `<rect x="${X[i]}" y="50" width="580" height="870" rx="24" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS_D : W.LINE}" stroke-width="5"/>` +
            HUD.T(X[i] + 54, 126, 'ABC'[i], { size: 62, fill: W.BRASS_D }) +
            HUD.T(X[i] + 552, 118, '[1]', {
              size: 34,
              fam: 'Inter',
              weight: 500,
              fill: W.INK2,
              anchor: 'end',
            }) +
            HUD.T(X[i] + 290, 120, ['a chess club', 'another club', '200 people'][i], {
              size: 50,
            }) +
            body +
            lines
              .map((l, k) =>
                HUD.T(X[i] + 290, 610 + k * 54, l, { size: 42, fam: 'Inter', weight: 500 }),
              )
              .join(''),
        );
      };
      const pie = (i, deg, txt, a, copies, ca) => {
        const cx = X[i] + 290,
          cy = 345,
          R = 180;
        let b = Pie.chart({
          cx,
          cy,
          r: R,
          angles: [deg, 360 - deg],
          cols: ['#8EC5EE', '#FFFFFF'],
          text: (k) => (k || t < a ? '' : txt),
          size: deg < 60 ? 40 : 48,
        });
        for (let k = 2; k < copies; k++) {
          const [x, y] = Pie.at(cx, cy, R, (k * 360) / copies);
          b += g(
            W.fadeIn(t, ca + (k - 2) * 0.12),
            `<path d="M ${cx} ${cy} L ${x.toFixed(1)} ${y.toFixed(1)}" stroke="#1C6FB7" stroke-width="5" stroke-dasharray="14 10"/>`,
          );
        }
        return b;
      };
      s += card(0, pie(0, 45, '45°', q[0], 8, r[0] + 0.8), [
        t > d1 ? '45° is 15 people' : '',
        t > d1 + 1.5 ? 'How many in the club?' : '',
      ]);
      s += card(1, pie(1, 90, '90°', d2, 4, w2), [
        t > d2 ? '90° is 15 people' : '',
        t > d2 + 1.8 ? 'How many in the club?' : '',
      ]);
      s += card(2, pie(2, 108, '30%', d3, 2, 999), [
        t > d3 ? '30% like the sea' : '',
        t > d3 + 1.8 ? 'How many people?' : '',
      ]);
      const ans = (i, a, out, txt, tone, y = 760) =>
        HUD.timedPill(t, X[i] + 290, y, txt, a, { tone, size: 52, out });
      s += ans(0, x1, a1 - 0.1, '8 × 15', 'sky') + ans(0, a1, null, '8 × 15 = 120', 'green');
      s += ans(1, x2, a2 - 0.1, '4 × 15', 'sky') + ans(1, a2, null, '4 × 15 = 60', 'green');
      s += ans(2, x3, a3 - 0.1, '10% is 20', 'sky') + ans(2, a3, null, '30% is 60', 'green');
      s += HUD.timedPill(t, X[1] + 290, 865, 'double the angle, half the total', rule, {
        tone: 'brass',
        size: 34,
      });
      s += `<g transform="translate(960 800) scale(0.7)">${HUD.pauseCard(t, tPause + 0.5, tR - tPause - 1.1, 0, 0)}</g>`;
      return s;
    },
  });
})();
