// Scene 3, the areas: A is 900, B is 375, C, D and E the same as B; 900 + 4 x 375 = 2400 cm2.
(() => {
  const W = Work;
  const { gold: G } = D;
  const N = { x: 555, y: 470, u: 10.6 };
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const a0 = S.said('Start with A'),
        a1 = S.said('Thirty times thirty'),
        b0 = S.said('Next, B'),
        b1 = S.said('A half, times thirty'),
        c0 = S.said('C, D and E'),
        d0 = S.said('Now add them'),
        d1 = S.said('Nine hundred, plus'),
        d2 = S.said('Four times three hundred'),
        d3 = S.said('Nine hundred plus one'),
        d4 = S.said('The surface area is');
      let s = Wrap.table();
      const on = (n) =>
        n === 'A' ? Pyr.p(t, a0, b0) : n === 'B' ? Pyr.p(t, b0, c0) : Pyr.p(t, c0, d0);
      const F = Wrap.frame(0, 0, 1);
      s += Pyr.draw(F, G, N, 1, { on });
      const Q = Pyr.faces(F, G, N, 1);
      const a = (G.b / 2) * N.u;
      const DY = { A: -46, B: -36, C: 0, D: 34, E: 0 };
      for (const n of 'ABCDE')
        s += Wrap.letter(t, 0, Q, n, n, {
          dy: DY[n],
          dx: { A: 0, B: -42, C: -30, D: 0, E: 30 }[n],
          r: 34,
        });
      const c = [N.x, N.y + a];
      s += Pyr.dash(t, b1, c, [N.x, c[1] + G.f * N.u]);
      s += Wrap.pill(t, a1, N.x + 92, N.y + a, `${G.b} cm`, 'plain', 46);
      s += Wrap.pill(t, a1, N.x - a, N.y - 100, `${G.b} cm`, 'plain', 46);
      s += Wrap.pill(t, b1 + 1.6, c[0] + 190, c[1] + 130, `${G.f} cm`, 'sky', 50);
      s += Wrap.pill(t, a1 + 2, N.x + 10, N.y + 20, `${G.A} cm²`, 'brass', 50);
      const area = (at, n, dx, dy) => {
        const [x, y] = Wrap.mid(Q, n);
        return Wrap.pill(t, at, x + dx, y + dy, `${G.B}`, 'brass', 46);
      };
      s +=
        area(b1 + 3.6, 'B', 0, 48) +
        area(c0 + 0.5, 'C', -30, 78) +
        area(c0 + 0.8, 'D', 0, -48) +
        area(c0 + 1.1, 'E', 30, 78);
      s += Wrap.card(1, 1110, 30, 770, 890);
      s += Pyr.rows(
        t,
        1156,
        140,
        [
          [a0, 'A: the base', 58, W.INK2],
          [a1, `${G.b} × ${G.b} = ${G.A} cm²`, 66],
          [b0, 'B: a triangle', 58, W.INK2],
          [b1, `½ × ${G.b} × ${G.f} = ${G.B} cm²`, 62],
          [c0, 'C, D, E: the same as B', 58, W.INK2],
          [d0, 'surface area', 58, W.INK2],
          [d1, `= ${G.A} + 4 × ${G.B}`, 62],
          [d2 + 1.5, `= ${G.A} + ${G.four}`, 62],
          [d4, `= ${G.total} cm²`, 92, W.GREEN_D],
        ],
        92,
      );
      void d3;
      return s;
    },
  });
})();
