// Scene 3, the quarter-circle: a quarter of the circle. 21 squared = 441, and 346.4 cm2.
(() => {
  const W = Work;
  const { quarter: B } = D;
  const C = [450, 530],
    R = 380;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const a0 = S.said('A quarter of a circle'),
        a1 = S.said('We call it'),
        a2 = S.said('So its area'),
        a3 = S.said('A quarter, times pi'),
        b0 = S.said('The diameter is'),
        b1 = S.said('so the radius'),
        b2 = S.said('Twenty-one squared'),
        b3 = S.said('Times pi, and'),
        b4 = S.said('That is three');
      let s = Board.board(t, { label: 'A quarter of the giant pizza' });
      s += `<path d="M 900 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const cut = K.ease.io(K.prog(t, a0, 0.8)),
        away = K.ease.io(K.prog(t, a1, 0.8));
      // four equal parts move a little apart, then three of them fade
      [
        [90, 180, -1, -1],
        [180, 270, -1, 1],
        [270, 360, 1, 1],
        [0, 90, 1, -1],
      ].forEach(([p, q, dx, dy], i) => {
        s += Circ.pizza(C[0] + dx * 12 * cut, C[1] + dy * 12 * cut, R, p, q, {
          op: i === 3 ? 1 : 1 - 0.86 * away,
        });
      });
      s += Circ.pill(t, a1, 640, 130, 'quarter-circle', 'dark', 54);
      s += Circ.line(t, b0, C[0] - R, C[1], C[0] + R, C[1], { out: b1 });
      s += Circ.pill(t, b0 + 0.4, C[0], C[1] + 80, `d = ${B.d} cm`, 'sky', 56, b1);
      s += Circ.line(t, b1, C[0] + 12, C[1] - 12, C[0] + R + 12, C[1] - 12, { dot: true });
      s += Circ.pill(t, b1 + 0.3, C[0] + 210, C[1] + 64, `r = ${B.r} cm`, 'sky', 56);
      s += St.ink(t, a2, 960, 180, 'a quarter of the circle', { size: 44, fill: W.INK2 });
      s += Circ.math(t, a3, 960, 330, 'A = {1|4}πr²', 100, W.GREEN_D);
      s += Circ.rows(
        t,
        960,
        500,
        [
          [b2, `${B.r}² = ${B.sq}`, 72],
          [b3, `{1|4} × π × ${B.sq}`, 72],
          [b4, `= ${B.show} cm²`, 100, W.GREEN_D],
        ],
        150,
      );
      return s;
    },
  });
})();
