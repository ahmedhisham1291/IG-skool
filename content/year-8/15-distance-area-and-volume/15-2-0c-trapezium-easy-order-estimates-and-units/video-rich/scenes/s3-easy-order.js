// Scene 3, which number to halve: 15 is odd and 8 is even, so halve the height, 60 cm2; 18 is even,
// 45 cm2; 7 and 5 are both odd, so multiply first and halve at the end, 17.5 cm2.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { easy } = D;
  const X = 960;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tEasy = S.said('The one with'),
        tEven = S.said('Look for an');
      const n2 = S.said('Next one'),
        n3 = S.said('And this one');
      const sets = [
        {
          at: S.said('Here, the parallel'),
          out: n2 + 1,
          h: S.said('The height is eight'),
          lines: [
            [S.said('Six plus nine'), '6 + 9 = 15 cm'],
            [S.said('Fifteen is odd'), '15: odd', W.RED_D, 1450],
            [S.said('But eight is'), 'h = 8 cm: even', W.GREEN_D],
            [S.said('Half of eight'), '½ × 8 = 4 cm'],
            [S.said('Fifteen times'), 'A = 15 × 4 = 60 cm²', W.GREEN_D],
          ],
        },
        {
          at: n2 + 1.3,
          out: n3 + 1,
          h: S.said('and the height is five', n2),
          lines: [
            [S.said('Seven plus eleven'), '7 + 11 = 18 cm'],
            [
              S.said('What do we'),
              'What do we halve?',
              W.INK2,
              X,
              S.said('Eighteen.', S.said('What do we')),
            ],
            [S.said('Eighteen.', S.said('What do we')), '18: even', W.GREEN_D],
            [S.said('Half of eighteen'), '½ × 18 = 9 cm'],
            [S.said('Nine times'), 'A = 9 × 5 = 45 cm²', W.GREEN_D],
          ],
        },
        {
          at: n3 + 1.3,
          out: 1e3,
          h: S.said('and the height is five', n3),
          lines: [
            [S.said('Three plus four'), '3 + 4 = 7 cm'],
            [S.said('Seven is odd'), '7 and 5: both odd', W.RED_D],
            [S.said('So multiply'), 'Multiply first.', W.INK2],
            [S.said('Seven times five'), '7 × 5 = 35 cm²'],
            [S.said('Half of thirty-five'), 'A = ½ × 35 = 17.5 cm²', W.GREEN_D],
          ],
        },
      ];
      let s = Board.board(t, { label: 'Which number do we halve?' });
      const o = sets[0].at - 0.2;
      s += ink(t, tEasy, 960, 420, 'the way with easy numbers', {
        anchor: 'middle',
        ...J(84),
        out: o,
      });
      s += ink(t, tEven, 960, 560, 'Look for an even number: halve that.', {
        anchor: 'middle',
        ...J(84, W.GREEN_D),
        out: o,
      });
      sets.forEach((q, i) => {
        const k = W.fadeIn(t, q.at, 0.35) * (1 - W.fadeIn(t, q.out, 0.3));
        if (k <= 0) return;
        const T = easy[i],
          u = Math.min(640 / Math.max(T.a, T.b), 500 / T.h),
          F = Hall.frame(480 - (T.b * u) / 2, 770, u);
        let g = `<path d="M 890 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
        g += Hall.poly(F, Hall.trap(T.a, T.b, T.h), {
          stroke: W.INK,
          sw: 6,
          fill: ['#FBE9BF', '#D9ECF8', '#CDE8D4'][i],
        });
        g +=
          Hall.label(t, q.at + 0.5, 480, F.Y(T.h), `${T.a} cm`, 'sky', 58) +
          Hall.label(t, q.at + 1.1, 480, F.Y(0), `${T.b} cm`, 'brass', 58);
        g += Hall.seg(t, q.h, F, [T.lean, 0], [T.lean, T.h], { col: W.INK, sw: 7, dash: '20 14' });
        g += Hall.right(t, q.h, F, T.lean, 0, { col: W.INK, sw: 6, size: 34 });
        g += Hall.label(t, q.h + 0.3, F.X(T.lean) + 105, F.Y(T.h * 0.58), `${T.h} cm`, 'plain', 58);
        g += ink(t, q.h + 0.8, X, 190, `A = ½ × (${T.a} + ${T.b}) × ${T.h}`, J(72, W.INK2));
        const ys =
          i === 0
            ? [330, 330, 460, 590, 780]
            : i === 1
              ? [330, 460, 460, 590, 780]
              : [330, 450, 560, 670, 810];
        q.lines.forEach(([at, text, col, x, out], j) => {
          const last = j === 4;
          g += ink(t, at, x ?? X, ys[j], text, { ...J(last ? 82 : 68, col || W.INK), out });
        });
        s += `<g opacity="${k.toFixed(3)}">${g}</g>`;
      });
      return s;
    },
  });
})();
