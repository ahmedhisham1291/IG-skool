// Scene 7, two mistakes: half of the radius gives 165.1, half of the right 330.3; 2.5 m of lights
// leave the straight side of the table dark.
(() => {
  const W = Work;
  const { P } = St;
  const { half: A, slip: X, table: T } = D;
  const U = 23;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a0 = S.said('Yassin wants'),
        a1 = S.said('So he halves'),
        a2 = S.said('He gets'),
        a3 = S.said('That is only'),
        a4 = S.said('Half of the radius'),
        a5 = S.said('Work out'),
        b0 = S.said('Hadeer buys'),
        b1 = S.said('She puts'),
        b2 = S.said('and nothing'),
        b3 = S.said('The straight'),
        b4 = S.said('She forgot');
      let s = Board.board(t, { label: 'Watch out' });
      s += `<path d="M 940 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const o1 = b0 - 0.2;
      const k1 = W.fadeIn(t, 0.3, 0.4) * (1 - W.fadeIn(t, o1, 0.3));
      if (k1 > 0) {
        const C = [500, 500];
        let g =
          Circ.pizza(...C, A.r * U, 180, 360, { op: 0.25 }) + Circ.pizza(...C, A.r * U, 0, 180);
        g += Circ.line(t, a0, C[0], C[1], C[0] + A.r * U, C[1], { dot: true });
        g += Circ.pill(t, a0 + 0.4, C[0] + 220, C[1] + 60, `r = ${A.r}`, 'sky', 50, a1);
        const k = Circ.p(t, a1, a5);
        g += `<g opacity="${k.toFixed(3)}">${Circ.circle(C[0], C[1], X.r * U, { fill: '#FBEAEA', stroke: '#C23B3B', sw: 8 })}</g>`;
        g += Circ.pill(t, a1 + 0.4, C[0], C[1] + 60, `r = ${X.r}`, 'red', 50, a5);
        s += `<g opacity="${k1.toFixed(3)}">${g}</g>`;
        s += Board.kid(t, 'yassin', P(t < a3 ? 'stand' : 'oops', t < a3 ? 'happy' : 'oops', 20), {
          x: 130,
          h: 220,
          a: a0,
          out: o1,
        });
      }
      s += Circ.rows(
        t,
        1000,
        190,
        [
          [0.6, 'Mistake 1: half of the radius', 56, W.INK2, o1],
          [a1, `${A.r} ÷ 2 = ${X.r}`, 62, W.INK, o1],
          [a2, `✗ π × ${X.r}² = ${X.show}`, 66, W.RED_D, o1],
          [a4, 'a much smaller circle', 60, W.INK, o1],
          [a5, `✓ {1|2} × π × ${A.r}² = ${A.show}`, 60, W.GREEN_D, o1],
          [a5 + 1.6, 'whole circle first, then the part', 52, W.SKY_D, o1],
        ],
        132,
      );
      if (t > b0) {
        const C = [480, 560],
          R = 350;
        s += Circ.part(...C, R, 0, 180, { fill: '#D9A469', op: W.fadeIn(t, b0, 0.4) });
        const u = K.ease.io(K.prog(t, b1, 1.8));
        for (let i = 0; i <= 22 * u && t > b1; i++) {
          const [x, y] = Circ.at(...C, R, (180 * i) / 22);
          s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="${Math.sin(t * 5 + i * 1.7) > -0.2 ? '#FFE08A' : '#E9B23B'}" stroke="#8A6A24" stroke-width="3"/>`;
        }
        s += Circ.line(t, b3, C[0] - R + 20, C[1], C[0] + R - 20, C[1], { col: '#0F2542', sw: 16 });
        s += Circ.pill(t, b3 + 0.3, C[0], C[1] + 70, 'dark!', 'red', 60, b4);
        s += Circ.pill(t, b4, C[0], C[1] + 70, `+ ${T.d} m`, 'green', 60);
        s += Board.kid(
          t,
          'hadeer',
          P(
            t < b2 ? 'stand' : t < b4 ? 'oops' : 'stand',
            t < b2 ? 'happy' : t < b4 ? 'oops' : 'laughing',
            20,
          ),
          { x: 140, h: 220, a: b0 },
        );
        s += Circ.rows(
          t,
          1000,
          190,
          [
            [b0, 'Mistake 2: no straight side', 56, W.INK2],
            [b0 + 1, `✗ {1|2} × π × ${T.d} = ${T.lights} m`, 62, W.RED_D],
            [b2, 'only the curved part', 60],
            [b4, `✓ ${T.arc} + ${T.d} = ${T.all} m`, 70, W.GREEN_D],
          ],
          150,
        );
      }
      return s;
    },
  });
})();
