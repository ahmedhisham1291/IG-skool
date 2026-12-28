// Scene 8, two mistakes: a capital M for milli makes a beetle of 5 000 000 m; and micro is one
// millionth, not one million, so a millimetre is longer than a micrometre.
(() => {
  const W = Work;
  const { P } = St;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const a0 = S.said('Mohamed looks'),
        a1 = S.said('It is five'),
        a2 = S.said('But he writes'),
        a3 = S.said('Capital M means'),
        a4 = S.said('Now his beetle'),
        a5 = S.said('For milli'),
        b0 = S.said('Yassir says'),
        b1 = S.said('because a million'),
        b2 = S.said('But micro is'),
        b3 = S.said('It is one millionth'),
        b4 = S.said('Cut a metre'),
        b5 = S.said('So the millimetre');
      let s = Board.board(t, { label: 'Watch out' });
      const o1 = b0 - 0.2;
      s += `<path d="M 860 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const k1 = Circ.p(t, a0, o1);
      if (k1 > 0) {
        let g = Un.beetle(240, 300, 420);
        const r = Circ.p(t, a1);
        g += `<g opacity="${r.toFixed(3)}"><rect x="200" y="470" width="560" height="92" rx="10" fill="#FCE7B0" stroke="${Circ.OUT}" stroke-width="5"/>`;
        for (let i = 0; i <= 6; i++) {
          g += `<path d="M ${240 + i * 84} 470 v 34" stroke="${Circ.OUT}" stroke-width="5"/>${HUD.T(240 + i * 84, 546, String(i), { size: 36 })}`;
        }
        g += `${HUD.T(810, 546, 'mm', { size: 38 })}<path d="M 240 300 V 470 M 660 300 V 470" stroke="#B23434" stroke-width="5" stroke-dasharray="12 10"/></g>`;
        s += `<g opacity="${k1.toFixed(3)}">${g}</g>`;
        s += Board.kid(
          t,
          'mohamed',
          P(
            t < a4 ? 'stand' : t < a5 ? 'oops' : 'thumbsUp',
            t < a4 ? 'happy' : t < a5 ? 'surprised' : 'happy',
            20,
          ),
          { x: 180, h: 260, a: a0, out: o1 },
        );
      }
      s += Circ.rows(
        t,
        930,
        200,
        [
          [0.6, 'Mistake 1: the wrong letter', 54, W.INK2, o1],
          [a2, '✗ 5 Mm', 100, W.RED_D, o1],
          [a3, 'M = mega = 1 000 000', 64, W.INK, o1],
          [a4, `${D.beetle} m long?!`, 64, W.RED_D, o1],
          [a5, '✓ 5 mm', 100, W.GREEN_D, o1],
        ],
        155,
      );
      if (t > b0) {
        // two bars: one part of a thousand is wide enough to see, one of a million is not
        s += Circ.math(t, b0, 110, 230, '✗ 1 µm > 1 mm', 84, W.RED_D, { out: b5 - 0.35 });
        s += Circ.math(t, b5, 110, 230, '✓ 1 mm > 1 µm', 84, W.GREEN_D);
        const k = Circ.p(t, b4);
        s += `<g opacity="${k.toFixed(3)}"><rect x="110" y="380" width="680" height="70" rx="8" fill="#3D8FCC" stroke="${Circ.OUT}" stroke-width="5"/>${HUD.T(110, 356, '1 mm', { size: 48, anchor: 'start' })}<rect x="110" y="560" width="3" height="70" fill="#B23434"/>${HUD.T(110, 536, '1 µm', { size: 48, anchor: 'start' })}</g>`;
        s += St.ink(t, b4 + 1.2, 300, 610, '1000 of them make 1 mm', { size: 42, fill: W.INK2 });
        s += Board.kid(
          t,
          'yassir',
          P(
            t < b2 ? 'stand' : t < b5 ? 'oops' : 'thumbsUp',
            t < b2 ? 'happy' : t < b5 ? 'oops' : 'happy',
            20,
          ),
          { x: 180, h: 240, a: b0 },
        );
        s += Circ.rows(
          t,
          930,
          200,
          [
            [b0, 'Mistake 2: micro is not a million', 54, W.INK2],
            [b1, '1 000 000 > 1000', 72],
            [b2, 'micro ≠ 1 000 000', 72, W.RED_D],
          ],
          145,
        );
        s += Circ.math(t, b3, 930, 660, 'micro = {1|1 000 000}', 72, W.GREEN_D);
        s += Circ.math(t, b4, 930, 840, '1 µm = {1|1 000 000} m', 72, W.SKY_D);
      }
      return s;
    },
  });
})();
