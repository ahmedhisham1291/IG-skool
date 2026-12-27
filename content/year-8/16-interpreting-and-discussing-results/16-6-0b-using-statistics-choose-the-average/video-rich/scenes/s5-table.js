// Scene 5: averages from a frequency table of twenty matches. Mode 1; the tenth is 1 and the eleventh 2, so
// the median is 1.5; 31 goals in 20 matches, mean 1.55.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tTab = S.said('Sometimes'),
        t20 = S.said("Hadeer's team"),
        r = ['In three matches', 'In seven matches', 'In six matches', 'In four matches'].map((p) =>
          S.said(p),
        ),
        tMo = S.said('The mode is easy'),
        t7 = S.said('The largest'),
        m1 = S.said('So the mode'),
        tN7 = S.said('Not seven'),
        tMe = S.said('For the median'),
        t1011 = S.said('so we need'),
        c0 = S.said('The first three'),
        c1 = S.said('The next seven'),
        t10 = S.said('That makes ten'),
        a10 = S.said('So the tenth'),
        a11 = S.said('and the eleventh is'),
        m2 = S.said('Half way'),
        tMn = S.said('For the mean'),
        p = ['Three times zero', 'Seven times one', 'Six times two', 'Four times three'].map((q) =>
          S.said(q),
        ),
        e = ['is zero', 'is seven Six', 'is twelve Four', 'is twelve That'].map((q, i) =>
          S.said(q, p[i]),
        ),
        t31 = S.said('That makes thirty-one'),
        tDiv = S.said('Now divide'),
        tN4 = S.said('Not by four'),
        tBy = S.said('By twenty'),
        q31 = S.said('Thirty-one divided'),
        m3 = S.said('is one point');
      let s = Board.board(t);
      s += St.table(t, {
        x: 80,
        y: 70,
        rh: 110,
        hh: 100,
        size: 62,
        hs: 40,
        cols: [
          { w: 220, head: 'goals', at: tTab },
          { w: 290, head: 'frequency', at: tTab },
          { w: 370, head: 'goals × frequency', at: tMn },
        ],
        rows: [...D.table.map(([v, f]) => [v, f, `${v * f}`]), ['total', 20, 31]],
        at: (y, c) => (y < 4 ? (c < 2 ? r[y] : e[y]) : c === 2 ? t31 : c === 1 ? t20 : t20),
        hl: (y, c) => {
          if (y === 4) return '#F5F7FA';
          if (t > t7 && t < tMe)
            return y === 1 ? (c === 1 ? '#F6DC98' : t > m1 ? '#BFE8D8' : null) : null;
          if (t > tMn && t < t31) return t > p[y] && (y === 3 || t < p[y + 1]) ? '#FBF4E6' : null;
          return null;
        },
      });
      // the twenty matches in order, one by one
      s += g(
        W.fadeIn(t, tMe) * (1 - W.fadeIn(t, tMn - 0.2)),
        D.goals
          .map((v, i) => {
            const on = (i < 3 && t > c0) || (i >= 3 && i < 10 && t > c1);
            const mid = (i === 9 && t > a10) || (i === 10 && t > a11);
            return `<rect x="${72 + i * 88}" y="748" width="80" height="92" rx="14" fill="${mid ? '#BFE8D8' : on ? '#DCEBF7' : '#FFFDF5'}" stroke="#0A1A30" stroke-width="4"/>${HUD.T(112 + i * 88, 814, String(v), { size: 56 })}`;
          })
          .join('') +
          g(
            W.fadeIn(t, t1011),
            HUD.T(72 + 9 * 88 + 40, 892, '10th', { size: 40, fill: W.GREEN_D }) +
              HUD.T(72 + 10 * 88 + 44, 892, '11th', { size: 40, fill: W.GREEN_D }),
          ),
      );
      const pill = (a, out, y, txt, tone, size = 56) =>
        HUD.timedPill(t, 1420, y, txt, a, { tone, size, out });
      s += pill(t20, tMo - 0.1, 130, '20 matches', 'dark', 66);
      s += pill(tMo, tMe - 0.1, 120, 'the mode', 'dark', 62);
      s += pill(t7, tMe - 0.1, 250, 'largest frequency: 7', 'brass', 54);
      s += pill(m1, tMe - 0.1, 385, 'mode = 1 goal', 'green', 62);
      s += pill(tN7, tMe - 0.1, 515, 'not 7: that is matches', 'red', 50);
      s += pill(tMe, tMn - 0.1, 120, 'the median', 'dark', 62);
      s += pill(t1011, tMn - 0.1, 250, 'the 10th and the 11th', 'brass', 54);
      s += pill(a10, m2 - 0.1, 385, '10th: 1', 'sky', 58);
      s += pill(a11, m2 - 0.1, 510, '11th: 2', 'sky', 58);
      s += pill(m2, tMn - 0.1, 400, 'median = 1.5 goals', 'green', 60);
      s += pill(tMn, null, 120, 'the mean', 'dark', 62);
      s += pill(t31, null, 250, '31 goals in all', 'brass', 58);
      s += pill(tN4, tBy - 0.1, 385, '÷ 4 rows? No!', 'red', 58);
      s += pill(tBy, q31 - 0.1, 385, '÷ 20 matches', 'green', 58);
      s += pill(q31, m3 - 0.1, 385, '31 ÷ 20', 'sky', 66);
      s += pill(m3, null, 385, '31 ÷ 20 = 1.55', 'green', 62);
      const low = t > tMe - 0.2 && t < tMn;
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('point', 'happy', -20)],
          [m1, P('stand', 'happy', -15)],
          [tMn, P('point', 'explaining', -20)],
          [m3, P('cheer', 'happy', -10)],
        ]),
        { x: 1700, a: low ? 99 : t >= tMn ? tMn : 0.4, out: t < tMn ? tMe - 0.4 : null, h: 320 },
      );
      return s;
    },
  });
})();
