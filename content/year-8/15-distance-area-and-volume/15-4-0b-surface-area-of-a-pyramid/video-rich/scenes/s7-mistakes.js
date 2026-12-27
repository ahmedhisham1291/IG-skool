// Scene 7, two mistakes: the stick inside instead of the height on the face, 2100; the base forgotten,
// 1500. The right answer is 2400 cm2.
(() => {
  const W = Work;
  const { P } = St;
  const { gold: G, stick } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a0 = S.said('Aya used'),
        a1 = S.said('A half, times thirty'),
        a2 = S.said('That gives'),
        a3 = S.said('But the stick'),
        a4 = S.said('So use'),
        b0 = S.said('Noha adds'),
        b1 = S.said('and stops at'),
        b2 = S.said('Which letter'),
        b3 = S.said('A, the base'),
        b4 = S.said('There is a square'),
        b5 = S.said('Five letters');
      let s = Board.board(t, { label: 'Watch out' });
      s += `<path d="M 1010 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const c = G.b / 2;
      const o1 = b0 - 0.2;
      if (t < b0 + 0.3) {
        const F = Wrap.frame(130, 790, 17.5);
        let g = Pyr.solid(F, G, { op: 1 });
        g += Wrap.seg(t, a0, F, [c, 0, c], [c, G.up, c], { col: '#C23B3B', sw: 12, dash: '18 14' });
        g += Wrap.label(t, a0 + 0.3, F, [c, G.up * 0.4, c], 130, 0, `${G.up} cm`, 'red', 54);
        g += Wrap.seg(t, a4, F, [c, 0, 0], [c, G.up, c], { col: '#1C6FB7', sw: 14 });
        g += Wrap.label(t, a4 + 0.3, F, [c, G.up * 0.5, c / 2], -130, -10, `${G.f} cm`, 'sky', 54);
        s += `<g opacity="${(W.fadeIn(t, 0.3, 0.4) * (1 - W.fadeIn(t, b0, 0.3))).toFixed(3)}">${g}</g>`;
        s += Board.kid(t, 'aya', P('oops', 'oops', -20), { x: 910, h: 230, a: a0, out: b0 - 0.2 });
      }
      if (t > b0) {
        const N = { x: 480, y: 440, u: 9 };
        const Q = Pyr.faces(Wrap.frame(0, 0, 1), G, N, 1);
        const on = (n) => (n === 'A' ? Pyr.p(t, b2) : Pyr.p(t, b0, b2));
        s += Pyr.draw(Wrap.frame(0, 0, 1), G, N, 1, { on, op: W.fadeIn(t, b0, 0.4) });
        s += ['B', 'C', 'D', 'E']
          .map((n, i) => Wrap.letter(t, b0 + 0.5 + i * 0.25, Q, n, n, { r: 34 }))
          .join('');
        s += Wrap.letter(t, b3, Q, 'A', 'A', { r: 52, hot: true });
        s += Board.kid(t, 'noha', P('think', 'thinking', -20), { x: 910, h: 230, a: b0, out: b3 });
        s += Board.kid(t, 'noha', P('stand', 'happy', -20), { x: 910, h: 230, a: b3 });
      }
      s += Pyr.rows(
        t,
        1060,
        170,
        [
          [a0, 'Mistake 1: the height inside', 56, W.INK2, o1],
          [a1, `½ × ${G.b} × ${G.up} = ${stick.B}`, 62, W.INK, o1],
          [a2, `✗ ${stick.total} cm²`, 84, W.RED_D, o1],
          [a3, 'The card lies on the face.', 60, W.INK, o1],
          [a4, `✓ use ${G.f} cm`, 84, W.GREEN_D, o1],
        ],
        130,
      );
      s += Pyr.rows(
        t,
        1060,
        170,
        [
          [b0, 'Mistake 2: a missing face', 56, W.INK2],
          [b1, `✗ 4 × ${G.B} = ${G.four}`, 72, W.RED_D],
          [b3, 'A, the base, underneath', 60],
          [b4, `${G.four} + ${G.A}`, 66],
          [b4 + 1.4, `✓ ${G.total} cm²`, 84, W.GREEN_D],
          [b5, '5 letters, 5 faces', 72, W.SKY_D],
        ],
        130,
      );
      return s;
    },
  });
})();
