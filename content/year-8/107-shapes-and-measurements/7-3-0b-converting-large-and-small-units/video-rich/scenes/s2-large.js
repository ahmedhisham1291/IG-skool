// Scene 2, a large unit to the base unit: write what one of it is, then multiply. 3.6 Mm and 0.4 GL.
(() => {
  const W = Work;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const a0 = S.said('We want three'),
        a1 = S.said('First, write'),
        a2 = S.said('One megametre is'),
        b0 = S.said('Now we have'),
        b1 = S.said('So we multiply'),
        b2 = S.said('Three point six times'),
        b3 = S.said('three million'),
        c0 = S.said('Zero point four gigalitres'),
        c1 = S.said('One gigalitre'),
        c2 = S.said('Zero point four times'),
        c3 = S.said('four hundred million'),
        d0 = S.said('So from a large'),
        d1 = S.said('The base unit is'),
        d2 = S.said('The number gets');
      let s = Board.board(t, { label: 'Large unit to base unit' });
      s += Circ.math(t, a0, 110, 200, '3.6 Mm = ? m', 84, W.INK, { out: b3 });
      s += Circ.math(t, b3 + 0.3, 110, 200, `3.6 Mm = ${D.large} m`, 84, W.GREEN_D);
      s += Circ.pill(t, a1, 1500, 175, 'What is one of them?', 'plain', 48, b0);
      s += Circ.math(t, a2, 110, 320, '1 Mm = 1 000 000 m', 68, W.SKY_D);
      s += Un.blocks(1010, 260, 185, 3.6, Circ.p(t, b0), '1 Mm');
      s += Circ.pill(t, b1, 1420, 430, 'multiply', 'brass', 48, c0);
      s += Circ.math(t, b2, 110, 430, '3.6 × 1 000 000', 68);
      s += Circ.math(
        t,
        b3,
        110 + HUD.tw('3.6 × 1 000 000 ', 68),
        430,
        `= ${D.large}`,
        68,
        W.GREEN_D,
      );
      s += `<path d="M 80 490 H 1840" stroke="${W.LINE}" stroke-width="4" opacity="${Circ.p(t, c0 - 0.6).toFixed(3)}"/>`;
      s += Circ.math(t, c0, 110, 580, '0.4 GL = ? L', 68, W.INK, { out: c3 });
      s += Circ.math(t, c3 + 0.3, 110, 580, `0.4 GL = ${D.litres} L`, 68, W.GREEN_D);
      s += Circ.math(t, c1, 110, 680, '1 GL = 1 000 000 000 L', 62, W.SKY_D);
      s += Circ.math(t, c2, 930, 680, '0.4 × 1 000 000 000', 62);
      const k = Circ.p(t, d0);
      s += `<rect x="90" y="745" width="1740" height="165" rx="26" fill="#F5F7FA" stroke="${W.BRASS}" stroke-width="5" opacity="${k.toFixed(3)}"/>`;
      s += Circ.math(t, d0, 130, 850, 'large → base:  ×', 76);
      s += St.ink(t, d1, 880, 812, 'a smaller unit, so we need more of them', {
        size: 42,
        fill: W.INK2,
      });
      s += St.ink(t, d2, 880, 876, 'the number gets larger', { size: 42, fill: W.GREEN_D });
      return s;
    },
  });
})();
