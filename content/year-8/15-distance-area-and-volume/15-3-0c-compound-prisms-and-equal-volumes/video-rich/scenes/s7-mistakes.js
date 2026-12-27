// Scene 7, two mistakes: a box of 780 cm3 round the carton; eight cubes, which need 216 cm3.
(() => {
  const W = Work;
  const { P } = St;
  const { carton: C, wax: X } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a1 = S.said('Nadeen used'),
        a2 = S.said('That is a box'),
        a3 = S.said('seven hundred and eighty'),
        a4 = S.said('But the carton'),
        a5 = S.said('because the corners'),
        a6 = S.said('So cut it'),
        b0 = S.said('Hana looks'),
        b1 = S.said('and says eight'),
        b2 = S.said('But count'),
        b3 = S.said('Eight cubes need'),
        b4 = S.said('and she has'),
        b5 = S.said('For whole cubes');
      let s = Board.board(t, { label: 'Watch out' });
      s += `<path d="M 1010 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const kA = 1 - W.fadeIn(t, b0 - 0.2, 0.4),
        kB = W.fadeIn(t, b0 + 0.1, 0.4);
      if (kA > 0) {
        const F = Wrap.frame(230, 850, 46);
        const cut = K.ease.io(K.prog(t, a6, 0.8));
        let g =
          Carton.solid(F, C, { lift: cut * 1.2 }) +
          Carton.around(F, C, Carton.p(t, a2, a6), Carton.p(t, a5, a6));
        g += Wrap.label(t, a1 + 0.8, F, [0, C.high / 2], -85, 0, `${C.high} cm`, 'red', 50, a6);
        g += Board.kid(t, 'nadeen', P('think', 'puzzled', 20), {
          x: 890,
          y: 935,
          h: 230,
          a: a1,
          out: a4,
        });
        g += Carton.rows(
          t,
          1060,
          180,
          [
            [a1, `Mistake 1: ${C.high} for the whole height`, 50, W.INK2],
            [a2, 'a box round the carton', 58, W.INK],
            [a3, `✗  ${C.box} cm³`, 84, W.RED_D],
            [a4 + 0.8, `✓  ${C.total} cm³`, 84, W.GREEN_D],
            [a5, 'the corners are empty', 58, W.INK],
            [a6, 'Cut it first.', 76, W.RED_D],
          ],
          122,
        );
        s += `<g opacity="${kA.toFixed(3)}">${g}</g>`;
      }
      if (kB > 0) {
        const R1 = Wrap.frame(110, 420, 40),
          R2 = Wrap.frame(110, 690, 40);
        let g = '';
        for (let i = 0; i < 8; i++) {
          const Fr = i < 4 ? R1 : R2,
            x = (i % 4) * 5.6,
            wax = { front: '#F3C1C8', side: '#D98E9A' };
          g +=
            i < 7
              ? Carton.cube(Fr, x, X.e, wax)
              : Carton.cube(Fr, x, X.e, { front: '#FFFFFF', side: '#F5F7FA' }) +
                (t > b2
                  ? Carton.cube(Fr, x, X.e, { ...wax, part: X.left / X.c })
                  : Carton.cube(Fr, x, X.e, wax));
        }
        g += Wrap.pill(t, b2 + 0.6, 830, 760, 'not enough wax', 'red', 46);
        g += Board.kid(t, 'hana', P('count', 'thinking', 20), {
          x: 300,
          y: 938,
          h: 210,
          a: b0,
          out: b5,
        });
        g += Carton.rows(
          t,
          1060,
          180,
          [
            [b0, 'Mistake 2: rounding up', 54, W.INK2],
            [b1, `${X.about}  →  ✗  8 cubes`, 70, W.RED_D],
            [b3, `8 × ${X.c} = ${X.eight} cm³`, 66, W.INK],
            [b4, `the wax: only ${X.v} cm³`, 62, W.INK],
            [b5, 'Whole cubes:', 62, W.INK2],
            [b5 + 0.7, 'always round down', 76, W.RED_D],
            [b5 + 1.4, `✓  ${X.n} cubes`, 84, W.GREEN_D],
          ],
          112,
        );
        s += `<g opacity="${kB.toFixed(3)}">${g}</g>`;
      }
      return s;
    },
  });
})();
