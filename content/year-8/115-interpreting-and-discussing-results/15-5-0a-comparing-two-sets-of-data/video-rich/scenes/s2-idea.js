// Scene 2, the idea: the travel data (North 20, 20, 10 of 50; South 24, 36, 20 of 80). Question 1,
// numbers one category at a time: a dual bar chart. Question 2, the totals and how they split: a
// compound bar chart. Board mode: the table stays on top; the first chart uses the whole width,
// then makes room for the second.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Cp;
  const { north: N, south: Z, ways } = D;
  const mid = { anchor: 'middle' };
  const grow = (t, a) => K.ease.io(K.prog(t, a, 0.7));
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tNorth = S.said('North, fifty'),
        nAt = [
          S.said('twenty walk'),
          S.said('twenty take the bus'),
          S.said('and ten come'),
          tNorth + 0.5,
        ],
        tSouth = S.said('South, eighty'),
        sAt = [
          S.said('twenty-four walk'),
          S.said('thirty-six take'),
          S.said('and twenty come'),
          tSouth + 0.5,
        ],
        q1 = S.said('Question one'),
        tDual = S.said('For that, draw a dual'),
        tSide = S.said('Two bars side by side'),
        tKey = S.said('with a key'),
        cat = [S.said('Walking: twenty'), S.said('The bus: twenty'), S.said('The car: ten')],
        tNum = S.said('A dual bar chart compares'),
        q2 = S.said('Question two'),
        tComp = S.said('For that, draw a compound'),
        tStack = S.said('One bar for each campus'),
        t50 = S.said("The top of North's"),
        t80 = S.said("The top of South's"),
        tSee = S.said('You see each part');
      const v = K.ease.io(K.prog(t, q1 - 0.6, 0.7));
      let s = Board.board(t, { label: 'How students travel to school' });
      s += Cp.table(t, {
        x: 88,
        y: 104,
        // large while the data comes in, then it makes room for the charts
        w0: K.lerp(330, 230, v),
        w: K.lerp(350, 210, v),
        rh: K.lerp(150, 78, v),
        size: K.lerp(84, 50, v),
        total: true,
        a: 0.2,
        nameAt: [tNorth, tSouth],
        cell: (r, c) => [String(r ? [...Z.freq, Z.n][c] : [...N.freq, N.n][c]), (r ? sAt : nAt)[c]],
        lit: [...cat.map((a, i) => [null, i, a, cat[i + 1] ?? tNum]), [null, 3, t50, tSee]],
      });
      // the two questions, beside the table
      s += ink(t, q1, 1200, 140, '1  How many in each', J(46, W.SKY_D));
      s += ink(t, q1 + 0.8, 1200, 192, 'category?', J(46, W.SKY_D));
      s += ink(t, q2, 1200, 268, '2  How many in total, and', J(46, W.GREEN_D));
      s += ink(t, q2 + 1, 1200, 320, 'how does it split?', J(46, W.GREEN_D));
      // the dual bar chart
      const u = K.ease.io(K.prog(t, q2 - 0.2, 0.7));
      const o1 = {
        ...Ch.BIG,
        x: 190,
        y: 862,
        w: K.lerp(1560, 740, u),
        h: 330,
        max: 40,
        tick: 10,
        yTitle: 'Students',
        yt: 78,
        labels: ways,
      };
      s += ink(t, tDual, K.lerp(960, 560, u), 412, 'Dual bar chart: numbers', {
        ...mid,
        ...J(50, W.SKY_D),
      });
      const k1 = W.fadeIn(t, tDual, 0.4);
      if (k1 > 0) {
        s += Ch.axes(o1, k1);
        const slot = o1.w / 3;
        const gN = (i) => grow(t, i ? cat[i] : tSide),
          gS = (i) => grow(t, i ? cat[i] + 0.4 : tSide + 0.7);
        s += `<g opacity="${k1.toFixed(3)}">${Ch.dual(o1, N.freq, Z.freq, gN, gS)}</g>`;
        [0, 1, 2].forEach((i) => {
          const c = o1.x + slot * (i + 0.5),
            half = slot * 0.16;
          [
            [N, -half, 0.4, Cp.NC],
            [Z, half, 1, Cp.ST],
          ].forEach(([g, dx, d, col]) => {
            s += ink(t, cat[i] + d, c + dx, Ch.yOf(o1, g.freq[i]) - 14, String(g.freq[i]), {
              ...mid,
              ...J(48, col),
            });
          });
        });
        s += Cp.key(
          K.lerp(1400, 660, u),
          K.lerp(480, 480, u),
          [
            ['North', Cp.NC],
            ['South', Cp.SC],
          ],
          W.fadeIn(t, tKey, 0.4),
          38,
        );
      }
      // the compound bar chart
      const k2 = W.fadeIn(t, tComp, 0.5);
      if (k2 > 0) {
        const o2 = {
          ...Ch.BIG,
          x: 1150,
          y: 862,
          w: 440,
          h: 370,
          max: 80,
          tick: 20,
          cols: Cp.WAY,
          labels: ['North', 'South'],
        };
        s += ink(t, tComp, 1410, 412, 'Compound bar chart: totals', {
          ...mid,
          ...J(50, W.GREEN_D),
        });
        s += Ch.axes(o2, k2);
        s += `<g opacity="${k2.toFixed(3)}">${Ch.compound(o2, [N.freq, Z.freq], (i, j) => grow(t, tStack + i * 0.4 + j * 0.45))}</g>`;
        // each part's number inside its piece, and the total on top
        [N, Z].forEach((c, i) => {
          let base = 0;
          const x = o2.x + 220 * (i + 0.5);
          c.freq.forEach((v, j) => {
            s += ink(
              t,
              tStack + 0.6 + i * 0.4 + j * 0.45,
              x,
              Ch.yOf(o2, base + v / 2) + 14,
              String(v),
              { ...mid, ...J(40, j === 2 ? W.INK : '#FFFFFF') },
            );
            base += v;
          });
          s += ink(t, i ? t80 : t50, x, Ch.yOf(o2, c.n) - 12, String(c.n), {
            ...mid,
            ...J(56, W.RED_D),
          });
        });
        [...ways].reverse().forEach((w, j) => {
          s += Cp.key(1640, 580 + j * 76, [[w, Cp.WAY[2 - j]]], W.fadeIn(t, tStack + 0.4, 0.4), 40);
        });
      }
      s += Board.kid(t, 'hussein', P('think', 'thinking', 20), {
        x: 960,
        h: 260,
        a: q1 + 0.2,
        out: tDual - 0.4,
      });
      return s;
    },
  });
})();
