// Scene 4, a triangular-based pyramid: four triangles. The puzzle, all faces the same: 4 x 43.5 = 174.
// The box, the same base with taller sides: 43.5 + 3 x 60 = 223.5 cm2.
(() => {
  const W = Work;
  const { puzzle: Pz, tall: T } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const t0 = S.said('We call it'),
        tHow = S.said('How many faces'),
        tOpen = S.said('Open it'),
        t1 = S.said('One base'),
        t4 = S.said('Four faces'),
        tL = S.said('A, B, C and D'),
        a0 = S.said('In this puzzle'),
        a1 = S.said('The base of each'),
        a2 = S.said('and the height is'),
        a3 = S.said('A half, times ten'),
        a4 = S.said('How many of them'),
        a5 = S.said('Four times forty-three'),
        b0 = S.said('But be careful'),
        b1 = S.said('This box has'),
        b2 = S.said('but its three'),
        b3 = S.said('Their height is'),
        b4 = S.said('So A is'),
        b5 = S.said('B is a half'),
        b6 = S.said('C and D are'),
        b7 = S.said('Forty-three point five, plus'),
        b8 = S.said('is two hundred and twenty-three'),
        b9 = S.said('Always ask');
      let s = Board.board(t, { label: 'A triangular base' });
      s += `<path d="M 1010 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const first = t < b0 + 0.3;
      const q = first ? Pz : T;
      const N = first ? { x: 520, y: 480, u: 34 } : { x: 520, y: 430, u: 28 };
      const F = Wrap.frame(230, 780, 46);
      const k = first ? K.ease.io(K.prog(t, tOpen, 1.6)) : 1;
      const op = first ? 1 - W.fadeIn(t, b0, 0.3) : W.fadeIn(t, b1, 0.4);
      const on = (n) =>
        n === 'A' ? Pyr.p(t, b4, b5) : n === 'B' ? Pyr.p(t, b5, b6) : Pyr.p(t, b6, b7);
      s += Pyr.draw(F, q, N, k, { op, on: first ? null : on });
      const Q = Pyr.faces(F, q, N, 1);
      const names = ['A', 'B', 'C', 'D'];
      if (first)
        s += names
          .map((n, i) =>
            Wrap.letter(t, tL + i * 0.4, Q, n, n, {
              r: 36,
              dy: n === 'B' ? -34 : 0,
              dx: n === 'B' ? -54 : 0,
            }),
          )
          .join('');
      else
        s += names
          .map((n) =>
            Wrap.letter(t, b1 + 0.5, Q, n, n, {
              r: 36,
              dy: n === 'B' ? -52 : 0,
              dx: n === 'B' ? -46 : 0,
            }),
          )
          .join('');
      const c = [N.x, N.y + (q.h / 3) * N.u];
      const at = first ? a2 : b3;
      const tip = [N.x, c[1] + q.f * N.u];
      const edge = first ? a1 : b2;
      s += `<g opacity="${op.toFixed(3)}">`;
      s +=
        Pyr.dash(t, at, [c[0], c[1]], tip) +
        Wrap.pill(t, edge + 0.4, c[0] + 5 * N.u + 20, c[1] + 34, `${q.b} cm`, 'plain', 46) +
        Wrap.pill(
          t,
          at + 0.4,
          c[0] + (first ? 170 : 175),
          c[1] + q.f * N.u * 0.62,
          `${q.f} cm`,
          'sky',
          50,
        );
      s += '</g>';
      const o = b0 - 0.1;
      s += Pyr.rows(
        t,
        1060,
        160,
        [
          [t0, 'triangular-based pyramid', 58, W.RED_D, o],
          [tHow, 'How many faces?', 56, W.INK2, o],
          [t1, '1 base + 3 sides', 62, W.INK, o],
          [t4, '4 faces, 4 triangles', 62, W.INK, o],
          [a0, 'The puzzle: all the same', 58, W.INK2, o],
          [a3, `½ × ${Pz.b} × ${Pz.h} = ${Pz.A} cm²`, 60, W.INK, o],
          [a4 + 0.8, `4 × ${Pz.A}`, 62, W.INK, o],
          [a5 + 2.4, `= ${Pz.total} cm²`, 88, W.GREEN_D, o],
        ],
        100,
      );
      s += Pyr.rows(
        t,
        1060,
        160,
        [
          [b1, 'The box: taller sides', 58, W.INK2],
          [b4, `A = ${T.A} cm²`, 62],
          [b5, `B = ½ × ${T.b} × ${T.f} = ${T.B} cm²`, 58],
          [b6, 'C, D: the same as B', 58, W.INK2],
          [b7, `${T.A} + 3 × ${T.B}`, 62],
          [b8, `= ${T.total} cm²`, 88, W.GREEN_D],
          [b9, 'Which faces are the same?', 62, W.RED_D],
        ],
        112,
      );
      return s;
    },
  });
})();
