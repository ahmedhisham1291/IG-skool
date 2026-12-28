// Scene 3, a small unit to the base unit: turn it around and divide. 45 000 µg = 0.045 g.
(() => {
  const W = Work;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const a0 = S.said('We want forty-five'),
        a1 = S.said('One microgram is'),
        a2 = S.said('We can multiply'),
        a3 = S.said('but it is easy'),
        b0 = S.said('There is an easier'),
        b1 = S.said('Turn it around'),
        b2 = S.said('How many micrograms'),
        b3 = S.said('One million.'),
        b4 = S.said('So we divide'),
        c0 = S.said('Forty-five thousand divided'),
        c1 = S.said('is zero point zero four five.'),
        c2 = S.said('So the seed'),
        d0 = S.said('From a small'),
        d1 = S.said('The base unit is'),
        d2 = S.said('The number gets');
      let s = Board.board(t, { label: 'Small unit to base unit' });
      s += Circ.math(t, a0, 110, 200, '45 000 µg = ? g', 84, W.INK, { out: c2 });
      s += Circ.math(t, c2 + 0.3, 110, 200, `45 000 µg = ${D.seed} g`, 84, W.GREEN_D);
      const dim = t > b0 ? '#8A96A8' : W.INK;
      s += Circ.math(t, a1, 110, 320, '1 µg = 0.000 001 g', 66, dim);
      s += Circ.pill(t, a3, 1080, 300, 'easy to lose a zero', 'red', 44, b0);
      void a2;
      s += Circ.pill(t, b1, 1080, 300, 'turn it around', 'brass', 46);
      s += Circ.math(t, b2, 110, 440, '? µg = 1 g', 72, W.SKY_D, { out: b3 });
      s += Circ.math(t, b3 + 0.3, 110, 440, '1 000 000 µg = 1 g', 72, W.SKY_D);
      s += Circ.pill(t, b4, 1080, 420, 'divide by 1 000 000', 'dark', 44);
      s += Circ.math(t, c0, 110, 580, '45 000 ÷ 1 000 000', 72);
      s += Circ.math(
        t,
        c1,
        110 + HUD.tw('45 000 ÷ 1 000 000 ', 72),
        580,
        `= ${D.seed}`,
        72,
        W.GREEN_D,
      );
      // the seed on a small balance
      const k = Circ.p(t, a0);
      s += `<g opacity="${k.toFixed(3)}">${Un.seed(1570, 300, 120)}<path d="M 1400 392 H 1740" stroke="${Circ.OUT}" stroke-width="12" stroke-linecap="round"/><path d="M 1570 396 V 430" stroke="${Circ.OUT}" stroke-width="14"/><path d="M 1390 430 H 1750 L 1786 600 H 1354 Z" fill="#DCE6F0" stroke="${Circ.OUT}" stroke-width="6" stroke-linejoin="round"/><rect x="1440" y="466" width="260" height="96" rx="12" fill="#17324F"/></g>`;
      s += Circ.math(t, a0 + 0.4, 1570, 532, '45 000 µg', 48, '#CFF3DF', {
        anchor: 'middle',
        out: c2,
      });
      s += Circ.math(t, c2 + 0.4, 1570, 534, `${D.seed} g`, 56, '#CFF3DF', { anchor: 'middle' });
      const q = Circ.p(t, d0);
      s += `<rect x="90" y="745" width="1740" height="165" rx="26" fill="#F5F7FA" stroke="${W.BRASS}" stroke-width="5" opacity="${q.toFixed(3)}"/>`;
      s += Circ.math(t, d0, 130, 850, 'small → base:  ÷', 76);
      s += St.ink(t, d1, 880, 812, 'a larger unit, so we need fewer of them', {
        size: 42,
        fill: W.INK2,
      });
      s += St.ink(t, d2, 880, 876, 'the number gets smaller', { size: 42, fill: W.GREEN_D });
      return s;
    },
  });
})();
