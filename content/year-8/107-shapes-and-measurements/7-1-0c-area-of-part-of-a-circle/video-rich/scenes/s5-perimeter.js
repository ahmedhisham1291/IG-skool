// Scene 5, the perimeter of a semicircle: the table of the shop, straight side 1.6 m. Half of the
// circumference, 2.51..., and the diameter, 1.6: 4.1 m of lights.
(() => {
  const W = Work;
  const { P, by } = St;
  const { table: T } = D;
  const C = [480, 640],
    R = 370;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const a0 = S.said('The shop has'),
        a1 = S.said('Its straight'),
        a2 = S.said('They want'),
        a3 = S.said('How long'),
        b0 = S.said('This is not'),
        b1 = S.said('It is the perimeter'),
        b2 = S.said('First the curved'),
        b3 = S.said('That is half of the'),
        b4 = S.said('Then the straight'),
        b5 = S.said('That is the diameter'),
        c0 = S.said('The circumference is'),
        c1 = S.said('Half of it is'),
        c2 = S.said('Now add'),
        c3 = S.said('Together');
      let s = Board.board(t, { label: 'All the way round' });
      s += `<path d="M 940 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      s += Circ.part(...C, R, 0, 180, { fill: '#D9A469', op: W.fadeIn(t, a0, 0.4) });
      s += Circ.pill(t, a1, C[0], C[1] + 64, `${T.d} m`, 'sky', 58);
      // little lights along the edge, first the arc, then the straight side
      const dots = (k0, n, at) => {
        let o = '';
        for (let i = 0; i <= n * k0; i++) {
          const [x, y] = at(i / n);
          const on = Math.sin(t * 5 + i * 1.7) > -0.2;
          o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="${on ? '#FFE08A' : '#E9B23B'}" stroke="#8A6A24" stroke-width="3"/>`;
        }
        return o;
      };
      const show = K.ease.io(K.prog(t, a2, 2.2)) * (t < b1 ? 1 : 0);
      if (show > 0)
        s +=
          dots(Math.min(1, show * 1.6), 22, (u) => Circ.at(...C, R, 180 * u)) +
          (show > 0.62 ? dots((show - 0.62) / 0.38, 14, (u) => [C[0] - R + 2 * R * u, C[1]]) : '');
      s += Circ.arc(t, b2, ...C, R, 0, 180, { d: 2 });
      s += Circ.line(t, b4, C[0] - R, C[1], C[0] + R, C[1], { sw: 14, d: 1.4 });
      s += Circ.pill(t, a3, C[0], 460, 'how long?', 'brass', 60, b0);
      s += Circ.pill(t, b0, C[0], 460, 'not the area', 'red', 60, b1);
      s += Circ.pill(t, b1, C[0], 460, 'the perimeter', 'dark', 60);
      s += Circ.math(t, b3, 1000, 220, 'half of the circumference', 60, W.RED_D);
      s += Circ.math(t, b5, 1000, 320, '+ the diameter', 60, W.SKY_D);
      s += Circ.rows(
        t,
        1000,
        480,
        [
          [c0, `C = π × ${T.d}`, 66],
          [c1, `{1|2} × π × ${T.d} = ${T.arc}`, 66, W.RED_D],
          [c2, `${T.arc} + ${T.d}`, 66],
          [c3, `= ${T.all} m (1 d.p.)`, 92, W.GREEN_D],
        ],
        128,
      );
      s += Board.kid(
        t,
        'youssef',
        by(t, [
          [0, P('present', 'happy', 25)],
          [a3, P('think', 'thinking', 20)],
          [b1, P('point', 'explaining', 40)],
        ]),
        {
          x: 200,
          h: 220,
          a: a0,
          out: b4,
        },
      );
      return s;
    },
  });
})();
