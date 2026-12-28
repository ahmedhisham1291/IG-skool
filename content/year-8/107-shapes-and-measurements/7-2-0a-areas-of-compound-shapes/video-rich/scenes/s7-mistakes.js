// Scene 7, two mistakes: the hole added, 766.9; the whole height 30 used for A, so the corner 9 by 8
// is counted twice.
(() => {
  const W = Work;
  const { P } = St;
  const { face: F, arm: Q } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a0 = S.said('Mahmoud adds'),
        a1 = S.said('Seven hundred'),
        a2 = S.said('A hole that'),
        a3 = S.said('For a hole'),
        b0 = S.said('Aya uses'),
        b1 = S.said('But then'),
        b2 = S.said('and it is in'),
        b3 = S.said('She counts'),
        b4 = S.said('Find the missing');
      let s = Board.board(t, { label: 'Watch out' });
      s += `<path d="M 960 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const o1 = b0 - 0.2;
      const k1 = W.fadeIn(t, 0.3, 0.4) * (1 - W.fadeIn(t, o1, 0.3));
      if (k1 > 0) {
        s += `<g opacity="${k1.toFixed(3)}">${Bot.head(520, 440, 20)}</g>`;
        s +=
          Circ.pill(t, a1, 520, 830, `${F.wrong} cm² ?`, 'red', 60, a3) +
          Circ.pill(t, a3, 520, 830, `${F.all} cm²`, 'green', 60, o1);
        s += Board.kid(t, 'mahmoud', P(t < a2 ? 'stand' : 'oops', t < a2 ? 'happy' : 'oops', 20), {
          x: 140,
          h: 230,
          a: a0,
          out: o1,
        });
      }
      s += Circ.rows(
        t,
        1030,
        200,
        [
          [0.6, 'Mistake 1: adding a hole', 56, W.INK2, o1],
          [a0, `${F.disc} + ${F.hole}`, 66, W.INK, o1],
          [a1, `✗ ${F.wrong} cm²`, 80, W.RED_D, o1],
          [a2, 'A hole takes foil away.', 58, W.INK, o1],
          [a3, `✓ ${F.disc} − ${F.hole} = ${F.all}`, 62, W.GREEN_D, o1],
        ],
        145,
      );
      if (t > b0) {
        const U = 20,
          X = 330,
          Y = 830,
          top = Y - Q.h * U,
          mid = Y - Q.b * U;
        s += Bot.bend(X, Y, U, Q, { fill: Bot.FOIL, op: W.fadeIn(t, b0, 0.4) });
        s += Bot.rect(X, mid, Q.w * U, Q.b * U, { fill: '#F6E3AE', op: Circ.p(t, b0) });
        s += Bot.rect(X, top, Q.a * U, (t < b4 ? Q.h : Q.up) * U, {
          fill: '#9CCBEE',
          op: 0.75 * Circ.p(t, b0),
        });
        if (t > b1 && t < b4)
          s += Bot.rect(X, mid, Q.a * U, Q.b * U, {
            fill: '#F2A7A7',
            stroke: '#C23B3B',
            sw: 9,
            op: Circ.p(t, b1),
          });
        s +=
          Bot.letter(t, b0, X + (Q.a * U) / 2, top + 110, 'A') +
          Bot.letter(t, b0, X + Q.w * U * 0.7, mid + (Q.b * U) / 2, 'B');
        s +=
          Circ.pill(t, b0 + 0.6, X - 90, Y - (Q.h * U) / 2, `${Q.h} cm`, 'red', 50, b4) +
          Circ.pill(t, b4, X - 90, top + (Q.up * U) / 2, `${Q.up} cm`, 'green', 50);
        s += Circ.pill(t, b3, X + (Q.a * U) / 2, mid + (Q.b * U) / 2, 'twice!', 'red', 44, b4);
        s += Board.kid(
          t,
          'aya',
          P(
            t < b2 ? 'stand' : t < b4 ? 'oops' : 'thumbsUp',
            t < b2 ? 'happy' : t < b4 ? 'oops' : 'happy',
            20,
          ),
          { x: 130, h: 220, a: b0 },
        );
        s += Circ.rows(
          t,
          1030,
          200,
          [
            [b0, 'Mistake 2: the wrong height', 56, W.INK2],
            [b0 + 1, `✗ A = ${Q.a} × ${Q.h}`, 70, W.RED_D],
            [b1, 'The corner is in A…', 58],
            [b2, '… and in B too.', 58],
            [b4, `✓ A = ${Q.a} × ${Q.up} = ${Q.A}`, 70, W.GREEN_D],
          ],
          145,
        );
      }
      return s;
    },
  });
})();
