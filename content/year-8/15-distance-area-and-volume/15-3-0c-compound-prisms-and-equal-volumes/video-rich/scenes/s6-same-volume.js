// Scene 6: two prisms with the same volume, 120 cm3; then wax of 210 cm3 melted into cubes of 27 cm3:
// seven whole cubes.
(() => {
  const W = Work;
  const { one: A, two: B, wax: X } = D;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a1 = S.said('This triangular prism'),
        a2 = S.said('a height of six'),
        a3 = S.said('and a length'),
        a4 = S.said('A half, times eight, times six'),
        a5 = S.said('Twenty-four times five'),
        b0 = S.said('Can another'),
        b1 = S.said('Make the length'),
        b2 = S.said('That is twice'),
        b3 = S.said('So halve'),
        b4 = S.said('A half, times eight, times three'),
        b5 = S.said('Twelve times ten'),
        b6 = S.said('A different shape'),
        c0 = S.said('And what if'),
        c1 = S.said('The shape changes'),
        c2 = S.said('but the volume stays'),
        c3 = S.said('This wax prism'),
        c4 = S.said('Hana melts'),
        c5 = S.said('Every edge'),
        c6 = S.said('One cube is'),
        c7 = S.said('That is twenty-seven'),
        c8 = S.said('Two hundred and ten divided'),
        c9 = S.said('Can she make'),
        d1 = S.said('No'),
        d2 = S.said('She makes');
      let s = Board.board(t, { label: 'The same volume' });
      s += `<path d="M 1130 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const kA = 1 - W.fadeIn(t, c0 - 0.2, 0.4),
        kB = W.fadeIn(t, c0 + 0.1, 0.4);
      if (kA > 0) {
        const F = Wrap.frame(130, 450, 42);
        let g = `<g opacity="${W.fadeIn(t, a1, 0.4).toFixed(3)}">${Wrap.prism(F, Wrap.tri(A.b, A.h), 0, A.l, Carton.ROOF)}</g>`;
        const lab = (Fr, at, q, dx, dy, text, tone = 'plain', out) =>
          Wrap.label(t, at, Fr, q, dx, dy, text, tone, 46, out);
        g +=
          lab(F, a1 + 1.6, [A.b / 2, 0], 0, 34, `${A.b} cm`) +
          Wrap.seg(t, a2, F, [A.b / 2, 0, 0], [A.b / 2, A.h, 0], {
            col: Wrap.OUT,
            dash: '14 11',
            sw: 6,
          }) +
          lab(F, a2 + 0.3, [A.b / 2, A.h * 0.35], 0, 0, `${A.h} cm`) +
          lab(F, a3, [A.b, 0, A.l / 2], 78, 26, `${A.l} cm`);
        // the second one: first only longer, then lower too
        const G = Wrap.frame(130, 850, 42);
        const len = A.l + (B.l - A.l) * K.ease.io(K.prog(t, b1 + 0.3, 1)),
          hh = A.h + (B.h - A.h) * K.ease.io(K.prog(t, b3 + 0.6, 1));
        g += `<g opacity="${W.fadeIn(t, b1, 0.4).toFixed(3)}">${Wrap.prism(G, Wrap.tri(A.b, hh), 0, len, Carton.BODY)}</g>`;
        g +=
          lab(G, b1 + 0.3, [A.b / 2, 0], 0, 34, `${B.b} cm`) +
          lab(G, b1 + 1.5, [A.b, 0, B.l / 2], 84, 30, `${B.l} cm`) +
          lab(G, b3 + 1.6, [A.b * 0.25, B.h * 0.5], -62, -14, `${B.h} cm`);
        g +=
          Wrap.pill(t, b2, 860, 560, '2 times too much', 'red', 50, b3 + 0.4) +
          Wrap.pill(t, b6, 860, 460, 'the same volume', 'green', 54);
        g += Carton.rows(
          t,
          1175,
          180,
          [
            [a1, 'the first prism', 54, W.INK2],
            [a4, `½ × ${A.b} × ${A.h} = ${A.area} cm²`, 58],
            [a5, `${A.area} × ${A.l} = ${A.v} cm³`, 66, W.SKY_D],
            [b1, 'the second prism', 54, W.INK2],
            [b1 + 1.2, 'length: 2 times', 54, W.INK],
            [b3 + 0.6, 'height: half', 54, W.INK],
            [b4, `½ × ${B.b} × ${B.h} = ${B.area} cm²`, 58],
            [b5, `${B.area} × ${B.l} = ${B.v} cm³`, 66, W.BRASS_D],
          ],
          96,
        );
        s += `<g opacity="${kA.toFixed(3)}">${g}</g>`;
      }
      if (kB > 0) {
        const F = Wrap.frame(150, 400, 40);
        const gone = 1 - W.fadeIn(t, c4 + 0.8, 0.8) * 0.75;
        let g = `<g opacity="${gone.toFixed(3)}">${Wrap.prism(F, Wrap.tri(10, 6), 0, 7, { front: '#F3C1C8', side: '#D98E9A' })}</g>`;
        g +=
          Wrap.pill(t, c3 + 1.4, 700, 420, `${X.v} cm³`, 'plain', 56) +
          Wrap.pill(t, c4, 700, 240, 'melt it', 'red', 52);
        // eight places for a cube; the last one is not full
        const C = Wrap.frame(110, 640, 36),
          C2 = Wrap.frame(110, 840, 36);
        for (let i = 0; i < 8; i++) {
          const at = i ? c8 + 0.4 + i * 0.28 : c5,
            k = W.fadeIn(t, at, 0.3);
          if (k <= 0) continue;
          const Fr = i < 4 ? C : C2,
            x = (i % 4) * 6.6;
          if (i < 7)
            g += `<g opacity="${k.toFixed(3)}">${Carton.cube(Fr, x, X.e, { front: '#F3C1C8', side: '#D98E9A' })}</g>`;
          else
            g += `<g opacity="${k.toFixed(3)}">${Carton.cube(Fr, x, X.e, { front: '#FFFFFF', side: '#F5F7FA', fo: 0.6 })}${Carton.cube(Fr, x, X.e, { front: '#F3C1C8', side: '#D98E9A', part: X.left / X.c })}</g>`;
        }
        g +=
          Wrap.pill(t, c5 + 0.6, 400, 640, `${X.e} cm`, 'plain', 46, c8) +
          Wrap.pill(t, d1 + 0.4, 960, 890, 'not full', 'red', 48);
        g += Carton.rows(
          t,
          1175,
          180,
          [
            [c1, 'the shape changes', 58, W.INK2],
            [c2, 'the volume stays the same', 56, W.RED_D],
            [c6, `${X.e} × ${X.e} × ${X.e} = ${X.c} cm³`, 62],
            [c8, `${X.v} ÷ ${X.c} ≈ ${X.about}`, 66],
            [c9, '8 cubes?', 62, W.INK2],
            [d1, '✗  the last one is not full', 54, W.RED_D],
            [d2, `${X.n} whole cubes`, 88, W.GREEN_D],
          ],
          106,
        );
        s += `<g opacity="${kB.toFixed(3)}">${g}</g>`;
      }
      void c7;
      return s;
    },
  });
})();
