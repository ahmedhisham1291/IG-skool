// Scene 3, two dice: 36 boxes with a total in each. Twelve fills one box, seven a whole diagonal,
// ten three boxes: the totals are not equally likely, the boxes are.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { eq, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tBig = S.said('so we need'),
        tC = S.said('The first dice'),
        tR = S.said('The second dice'),
        tCol = S.said('Six columns'),
        tRow = S.said('and six rows'),
        tM = S.said('Six times six'),
        tW = S.said('Now write'),
        t11 = S.said('One and one is'),
        t21 = S.said('Two and one is'),
        is2 = S.said('two', t11),
        is3 = S.said('three', t21),
        tKeep = S.said('Keep going'),
        t12 = S.said('Look for twelve'),
        t66 = S.said('Six and six', t12),
        tP12 = S.said('So the probability of twelve'),
        t7 = S.said('Now look for seven'),
        tP7 = S.said('So the probability of seven'),
        t6th = S.said('That is one sixth'),
        t10 = S.said('And ten'),
        t3 = S.said('Three out of'),
        t12th = S.said('one twelfth'),
        tNot = S.said('So the totals'),
        tAre = S.said('The boxes are');
      const words = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];
      const at7 = words.map((w, i) => S.said(`${w} and ${words[5 - i].toLowerCase()}`, t7));
      const at10 = {
        4: S.said('Four and six', t10),
        5: S.said('five and five', t10),
        6: S.said('six and four', t10),
      };
      let s = Board.board(t, { label: 'Worked example' });
      s += Camp.tray(t, {
        a: tBig,
        colsAt: tC,
        rowsAt: tR,
        cell: (a, b) => {
          const sum = a + b;
          const n = a - 1 + (b - 1) * 6;
          const step = (t12 - 0.3 - tKeep) / 34;
          const at = n === 0 ? is2 : n === 1 ? is3 : tKeep + (n - 2) * step;
          const now7 = sum === 7 && t > at7[a - 1],
            now10 = sum === 10 && t > at10[a],
            now12 = sum === 12 && t > t12 + 0.6;
          const band =
            t > tCol &&
            t < tM &&
            (t < tRow
              ? Math.floor((t - tCol) / 0.13) === a - 1
              : Math.floor((t - tRow) / 0.13) === b - 1);
          return {
            text: sum,
            a: at,
            size: 60,
            fill: now12
              ? '#F0C4C0'
              : now7
                ? '#CDEBDD'
                : now10
                  ? '#CFE3F6'
                  : band || (n < 2 && t > at && t < tKeep)
                    ? '#F3DF83'
                    : null,
            ring:
              (now12 && t < t7 && W.RED_D) ||
              (now7 && t < t10 && W.GREEN_D) ||
              (now10 && t < tNot && W.SKY_D) ||
              null,
          };
        },
      });
      const X = 1060;
      s += ink(t, tM, X, 180, '6 × 6 = 36 boxes', { ...J(80), ans: S.said('thirty-six', tM) });
      s += ink(t, tW + 0.2, X, 330, 'total in a box', { size: 48, fill: W.INK2, out: t12 });
      s += ink(t, tW + 0.2, X, 410, '= first dice + second dice', { ...J(56, W.SKY_D), out: t12 });
      s += ink(t, t11, X, 560, '1 + 1 = 2', { ...J(84), ans: is2, out: t12 });
      s += ink(t, t21, X, 670, '2 + 1 = 3', { ...J(84), ans: is3, out: t12 });
      const line = (q, y, a, n, a2, d, a3, col) =>
        ink(t, a, X, y + 24, q, J(76, col)) +
        eq(t, a2, X + 250, y, ['=', [String(n), '36']], { size: 82 }) +
        (a3 ? eq(t, a3, X + 490, y, ['=', ['1', String(d)]], { size: 82, fill: col }) : '');
      s += line('P(12)', 300, t66, D.total(12), S.said('one out of', tP12), 36, null, W.RED_D);
      s += line('P(7)', 455, tP7 - 1, D.total(7), S.said('six out of', tP7), 6, t6th, W.GREEN_D);
      s += line('P(10)', 610, t10, D.total(10), t3, 12, t12th, W.SKY_D);
      s += ink(t, tNot, X, 790, 'The totals are not equally likely.', J(52, W.RED_D));
      s += ink(t, tAre, X, 880, 'The boxes are equally likely.  ✓', J(52, W.GREEN_D));
      s += Board.kid(t, 'hadeer', P('think', 'worried', -25), {
        x: 1770,
        y: 925,
        h: 300,
        a: t12 + 1.2,
        out: t7 + 0.2,
      });
      return s;
    },
  });
})();
