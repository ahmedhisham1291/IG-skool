// Scene 2, the semicircle: half of the circle. Estimate 340, then 14.5 squared = 210.25 and 330.3 cm2.
(() => {
  const W = Work;
  const { half: A, est: E } = D;
  const C = [470, 575],
    R = 320;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const a0 = S.said('Half of a circle'),
        a1 = S.said('So its area'),
        a2 = S.said('A half, times pi'),
        b0 = S.said("First, let's"),
        b1 = S.said('The diameter is about'),
        b2 = S.said('so the radius is'),
        b3 = S.said('And pi is'),
        b4 = S.said('Fifteen squared'),
        b5 = S.said('Times three'),
        b6 = S.said('Half of it is'),
        c0 = S.said('Now the accurate'),
        c1 = S.said('That is fourteen'),
        c2 = S.said('We square it'),
        c3 = S.said('and get'),
        c4 = S.said('Times pi, and'),
        c5 = S.said('That is three hundred'),
        d0 = S.said('Check it');
      let s = Board.board(t, { label: 'Half of the medium pizza' });
      s += `<path d="M 900 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const away = K.ease.io(K.prog(t, a0, 0.8));
      s += Circ.pizza(...C, R, 180, 360, { op: 1 - 0.86 * away }) + Circ.pizza(...C, R, 0, 180);
      s += Circ.pill(t, a0 + 0.4, C[0], 185, 'semicircle', 'dark', 58);
      s += Circ.line(t, 1.2, C[0] - R, C[1], C[0] + R, C[1]);
      s += Circ.pill(t, 1.6, C[0], C[1] + 70, `d = ${A.d} cm`, 'sky', 54, b1);
      s += Circ.pill(t, b1, C[0], C[1] + 70, `d ≈ ${E.d}`, 'brass', 54, b2);
      s += Circ.pill(t, b2, C[0], C[1] + 70, `r ≈ ${E.r}`, 'brass', 54, c0);
      s += Circ.pill(t, c0 + 0.6, C[0], C[1] + 70, `r = ${A.d} ÷ 2 = ${A.r} cm`, 'sky', 50);
      s += Circ.math(t, a2, 960, 190, 'A = {1|2}πr²', 82, W.GREEN_D);
      s += St.ink(t, a1, 1440, 180, 'half of the circle', { size: 42, fill: W.INK2 });
      s += St.ink(t, b0, 960, 330, 'Estimate', Circ.J(54, W.BRASS_D));
      s += St.ink(t, b3, 1250, 330, 'π ≈ 3', Circ.J(54, W.BRASS_D));
      s += Circ.rows(
        t,
        960,
        420,
        [
          [b4, `${E.r}² = ${E.sq}`, 60],
          [b5, `3 × ${E.sq} = ${E.three}`, 60],
        ],
        84,
      );
      s += Circ.math(t, b6, 1420, 504, `half ≈ ${E.about} cm²`, 56, W.BRASS_D);
      s += St.ink(t, c0, 960, 620, 'Accurate', Circ.J(54, W.SKY_D));
      s += Circ.math(t, c2, 960, 710, `${A.r}²`, 60);
      s += Circ.math(t, c3, 1124, 710, `= ${A.sq}`, 60);
      s += Circ.math(t, c4, 960, 815, `{1|2} × π × ${A.sq}`, 60);
      s += Circ.math(t, c5, 1430, 815, `= ${A.show} cm²`, 66, W.GREEN_D);
      s += Circ.pill(t, d0, 1400, 900, `✓ close to ${E.about}`, 'green', 44);
      void c1;
      return s;
    },
  });
})();
