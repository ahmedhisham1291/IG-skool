// Scene 5, with a letter: base side x, the height of every face 3x: x2 + 4 x 1.5x2 = 7x2; x = 4: 112 cm2.
(() => {
  const W = Work;
  const { letter: L, gold: G } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const a0 = S.said('The side of this'),
        a1 = S.said('The height of every'),
        a2 = S.said('So the height is'),
        b0 = S.said('What is the area'),
        b1 = S.said('x times x'),
        c0 = S.said('And one triangle'),
        c1 = S.said('A half, times x'),
        c2 = S.said('That is one point'),
        d0 = S.said('There are four'),
        d1 = S.said('So six'),
        e0 = S.said('Add the base'),
        e1 = S.said('The surface area is'),
        f0 = S.said('Now try'),
        f1 = S.said('If x is'),
        f2 = S.said('Seven times');
      void G;
      let s = Board.board(t, { label: 'With a letter' });
      s += `<path d="M 1010 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const u = 104,
        N = { x: 520, y: 490, u };
      const q = { b: 1, f: L.times };
      const on = (n) =>
        n === 'A'
          ? Math.max(Pyr.p(t, b0, c0), Pyr.p(t, e0, f0))
          : Math.max(n === 'B' ? Pyr.p(t, c0, d0) : 0, Pyr.p(t, d0, e0));
      // the net to scale: the faces are three times as high as the base side
      s += Pyr.draw(Wrap.frame(0, 0, 1), q, N, 1, { op: W.fadeIn(t, a0, 0.4), on });
      const tipY = N.y + u / 2 + L.times * u;
      s += Pyr.dash(t, a1, [N.x, N.y + u / 2], [N.x, tipY]);
      s +=
        Wrap.pill(t, a0 + 1, N.x + 92, N.y + 82, 'x cm', 'plain', 48) +
        Wrap.pill(t, a2, N.x + 130, N.y + 290, '3x cm', 'sky', 52);
      const side = Wrap.pill(t, b1, N.x, N.y, 'x²', 'brass', 44);
      s += side;
      const Q = Pyr.faces(Wrap.frame(0, 0, 1), q, N, 1);
      for (const [n, at, dx, dy] of [
        ['B', c2, 0, 36],
        ['C', d0 + 0.3, -10, 0],
        ['D', d0 + 0.6, 0, 20],
        ['E', d0 + 0.9, 10, 0],
      ]) {
        const [x, y] = Wrap.mid(Q, n);
        s += Wrap.pill(t, at, x + dx, y + dy, '1.5x²', 'brass', 40);
      }
      s += Pyr.rows(
        t,
        1060,
        160,
        [
          [b0, 'the base', 56, W.INK2],
          [b1, 'x × x = x²', 66],
          [c0, 'one triangle', 56, W.INK2],
          [c1, `½ × x × ${L.times}x = 1.5x²`, 66],
          [d0, '4 × 1.5x² = 6x²', 66],
          [e0, 'x² + 6x²', 66],
          [e1, `= ${L.k}x²`, 100, W.GREEN_D],
          [f1, `x = ${L.x}:   ${L.k} × ${L.sq}`, 66, W.SKY_D],
        ],
        96,
      );
      s += St.ink(t, f2 + 1.2, 1500, 160 + 7 * 96, `= ${L.total} cm²`, Wrap.J(66, W.SKY_D));
      void d1;
      return s;
    },
  });
})();
