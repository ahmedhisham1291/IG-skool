// Scene 3, the arm: an L of two rectangles. The height of A is missing: 30 - 8 = 22. 198 + 192 = 390.
(() => {
  const W = Work;
  const { arm: Q } = D;
  const U = 21,
    X = 250,
    Y = 830;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const a0 = S.said('Divide it'),
        a1 = S.said('A and B'),
        a2 = S.said('B is easy'),
        a3 = S.said('Twenty-four times'),
        a4 = S.said('is one hundred and ninety-two'),
        b0 = S.said('But how high'),
        b1 = S.said('The whole arm'),
        b2 = S.said('B takes'),
        b3 = S.said('Thirty take away'),
        b4 = S.said('is twenty-two'),
        c0 = S.said('So A is'),
        c1 = S.said('That is one hundred'),
        c2 = S.said('Add them'),
        c3 = S.said('three hundred and ninety');
      let s = Board.board(t, { label: 'Find the missing length' });
      s += `<path d="M 960 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const top = Y - Q.h * U,
        mid = Y - Q.b * U;
      s += Bot.bend(X, Y, U, Q, { fill: Bot.FOIL });
      const k = Circ.p(t, a1);
      s += Bot.rect(X, top, Q.a * U, Q.up * U, {
        fill: t > c0 && t < c2 ? '#9CCBEE' : '#CDE4F5',
        op: k,
      });
      s += Bot.rect(X, mid, Q.w * U, Q.b * U, {
        fill: t > a2 && t < b0 ? '#F3CF7A' : '#F6E3AE',
        op: k,
      });
      s += Circ.line(t, a0, X - 24, mid, X + Q.a * U + 24, mid, {
        col: '#C23B3B',
        sw: 7,
        dash: '20 14',
      });
      s +=
        Bot.letter(t, a1, X + (Q.a * U) / 2, top + 120, 'A') +
        Bot.letter(t, a1 + 0.4, X + Q.w * U * 0.55, mid + (Q.b * U) / 2, 'B');
      // the measures that the picture gives
      s += Circ.pill(t, 0.8, X + (Q.w * U) / 2, Y + 50, `${Q.w} cm`, 'plain', 48);
      s += Circ.pill(t, 1.1, X + Q.w * U + 80, Y - (Q.b * U) / 2, `${Q.b} cm`, 'plain', 48);
      s += Circ.pill(t, 1.4, X + (Q.a * U) / 2, top - 44, `${Q.a} cm`, 'plain', 48);
      s += Circ.pill(
        t,
        1.7,
        X - 90,
        Y - (Q.h * U) / 2,
        `${Q.h} cm`,
        t > b1 && t < b4 ? 'brass' : 'plain',
        48,
      );
      s += Circ.line(t, b0, X + Q.a * U + 34, top, X + Q.a * U + 34, mid, {
        col: '#C23B3B',
        sw: 9,
      });
      s += Circ.pill(t, b0, X + Q.a * U + 104, top + (Q.up * U) / 2, '?', 'red', 60, b4);
      s += Circ.pill(t, b4, X + Q.a * U + 128, top + (Q.up * U) / 2, `${Q.up} cm`, 'green', 56);
      s += Circ.math(t, a3, 1030, 210, `B = ${Q.w} × ${Q.b}`, 68);
      s += Circ.math(t, a4, 1400, 210, `= ${Q.B}`, 68);
      s += St.ink(t, b0, 1030, 340, 'How high is A?', Circ.J(62, W.RED_D));
      s += Circ.math(t, b1, 1030, 450, `${Q.h}`, 72);
      s += Circ.math(t, b2, 1130, 450, `− ${Q.b}`, 72);
      s += Circ.math(t, b4, 1290, 450, `= ${Q.up} cm`, 72, W.GREEN_D);
      void b3;
      s += Circ.math(t, c0, 1030, 600, `A = ${Q.a} × ${Q.up}`, 68);
      s += Circ.math(t, c1, 1400, 600, `= ${Q.A}`, 68);
      s += Circ.math(t, c2, 1030, 730, `${Q.A} + ${Q.B}`, 68);
      s += Circ.math(t, c3, 1030, 860, `= ${Q.all} cm²`, 92, W.GREEN_D);
      return s;
    },
  });
})();
