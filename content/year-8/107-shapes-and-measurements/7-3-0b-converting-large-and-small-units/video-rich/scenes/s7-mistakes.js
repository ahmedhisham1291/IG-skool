// Scene 7, two mistakes: multiplying from small to large (7000 µm is not 7 000 000 000 m), and the
// bigger time taken as the faster one.
(() => {
  const W = Work;
  const { P } = St;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a0 = S.said('Hussein changes'),
        a1 = S.said('He multiplies'),
        a2 = S.said('and he gets'),
        a3 = S.said('But seven thousand'),
        a4 = S.said('From small to'),
        a5 = S.said('It is zero'),
        b0 = S.said('Nadeen compares'),
        b1 = S.said('A nanosecond is'),
        b2 = S.said('One computer reads'),
        b3 = S.said('The other one'),
        b4 = S.said('She says that'),
        b5 = S.said('But this is a time'),
        b6 = S.said('The smallest time');
      let s = Board.board(t, { label: 'Watch out' });
      const o1 = b0 - 0.2;
      s += `<path d="M 860 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      s += Circ.math(t, a0, 110, 230, '7000 µm = ? m', 84, W.INK, { out: o1 });
      const k = Circ.p(t, a3, o1);
      if (k > 0) {
        let g = `<rect x="110" y="350" width="640" height="96" rx="10" fill="#FCE7B0" stroke="${Circ.OUT}" stroke-width="5"/>`;
        for (let i = 0; i <= 7; i++)
          g += `<path d="M ${150 + i * 78} 350 v 36" stroke="${Circ.OUT}" stroke-width="5"/>${HUD.T(150 + i * 78, 430, String(i), { size: 36 })}`;
        g += `${HUD.T(790, 430, 'mm', { size: 38 })}<path d="M 150 330 H 696" stroke="#B23434" stroke-width="10"/><path d="M 150 312 v 36 M 696 312 v 36" stroke="#B23434" stroke-width="6"/>${HUD.T(423, 312, 'only 7 mm', { size: 44, fill: W.RED_D })}`;
        s += `<g opacity="${k.toFixed(3)}">${g}</g>`;
      }
      s += Board.kid(
        t,
        'hussein',
        P(
          t < a3 ? 'stand' : t < a5 ? 'oops' : 'thumbsUp',
          t < a3 ? 'happy' : t < a5 ? 'oops' : 'happy',
          20,
        ),
        { x: 180, h: 260, a: a0, out: o1 },
      );
      s += Circ.rows(
        t,
        930,
        200,
        [
          [0.6, 'Mistake 1: multiply or divide?', 54, W.INK2, o1],
          [a1, '✗ 7000 × 1 000 000', 72, W.RED_D, o1],
          [a2, `= ${D.slip.wrong} m?!`, 72, W.RED_D, o1],
          [a4, 'small → base: divide', 64, W.INK, o1],
          [a5, `✓ ${D.slip.value} m`, 92, W.GREEN_D, o1],
        ],
        155,
      );
      if (t > b0) {
        const bar = (at, y, w, text, col) =>
          `<g opacity="${Circ.p(t, at).toFixed(3)}"><rect x="110" y="${y}" width="${w}" height="80" rx="10" fill="${col}" stroke="${Circ.OUT}" stroke-width="5"/>${HUD.T(130, y - 16, text, { anchor: 'start', size: 46 })}</g>`;
        const win = t > b6;
        s += bar(b2, 220, 260, 'A: 20 ns', win ? '#0E7A5B' : '#3D8FCC');
        s += bar(b3, 420, 650, 'B: 50 ns', '#3D8FCC');
        s += Circ.pill(t, b6, 560, 260, 'the fastest', 'green', 50);
        s += Board.kid(
          t,
          'nadeen',
          P(
            t < b5 ? 'stand' : t < b6 ? 'oops' : 'thumbsUp',
            t < b5 ? 'happy' : t < b6 ? 'oops' : 'happy',
            20,
          ),
          { x: 180, h: 260, a: b0 },
        );
        s += Circ.rows(
          t,
          930,
          200,
          [
            [b0, 'Mistake 2: a big time is slow', 54, W.INK2],
            [b1, '1 ns = one billionth of 1 s', 60],
            [b4, '✗ 50 is faster', 76, W.RED_D],
            [b5, 'ns: a time', 72, W.INK],
            [b6, '✓ 20 ns < 50 ns: A is faster', 60, W.GREEN_D],
          ],
          150,
        );
      }
      return s;
    },
  });
})();
