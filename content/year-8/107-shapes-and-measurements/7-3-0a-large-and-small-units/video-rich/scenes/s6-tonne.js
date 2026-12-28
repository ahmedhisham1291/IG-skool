// Scene 6, the tonne: 1 t = 1000 kg = 1000 x 1000 g = 1 000 000 g, so a tonne is a megagram.
(() => {
  const W = Work;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('It is the tonne'),
        a1 = S.said('One tonne is one thousand kilograms'),
        a2 = S.said('The letter is'),
        b0 = S.said('How many grams'),
        b1 = S.said('One kilogram is'),
        b2 = S.said('So one tonne is'),
        b3 = S.said('That is one million'),
        c0 = S.said('And the prefix'),
        c1 = S.said('So a tonne');
      let s = Board.board(t, { label: 'The tonne' });
      // a heavy weight that turns out to be one thousand blocks of 1 kg
      const x = 100,
        y = 250,
        c = 17;
      const weight = Circ.p(t, a0) * (1 - Circ.p(t, a1));
      s += `<g opacity="${weight.toFixed(3)}"><path d="M 380 250 q 0 -80 60 -80 q 60 0 60 80" fill="none" stroke="#33475F" stroke-width="26"/><path d="M 250 250 H 630 L 690 640 H 190 Z" fill="#4A5D78" stroke="${Circ.OUT}" stroke-width="7" stroke-linejoin="round"/>${HUD.T(440, 500, '1 t', { size: 150, fill: '#FFFFFF' })}</g>`;
      if (t > a1) s += Un.grid(x, y, c, 1000 * K.ease.io(K.prog(t, a1, 2)));
      s += Circ.pill(t, a1 + 1.6, 440, 180, '1000 blocks of 1 kg', 'plain', 46);
      // one block is 1000 g
      const kb = Circ.p(t, b1);
      s += `<rect x="${x}" y="${y + 24 * c}" width="14" height="14" fill="#C9A35B" opacity="${kb.toFixed(3)}"/><path d="M ${x + 8} ${y + 24 * c + 18} V 730" stroke="${W.BRASS_D}" stroke-width="5" opacity="${kb.toFixed(3)}"/>`;
      s += Circ.pill(t, b1 + 0.4, 330, 770, 'one block: 1000 g', 'brass', 48);
      s += `<path d="M 860 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const X = 930;
      s += Circ.math(t, a1, X, 210, '1 t = 1000 kg', 78);
      s += Circ.pill(t, a2, 1650, 185, 'small t', 'plain', 48);
      s += St.ink(t, b0, X, 310, 'How many grams?', { size: 46, fill: W.INK2 });
      s += Circ.math(t, b1, X, 410, '1 kg = 1000 g', 66);
      s += Circ.math(t, b2, X, 520, '1 t = 1000 × 1000 g', 66);
      s += Circ.math(t, b3, X + 78, 620, `= ${D.tonne.g} g`, 74, W.GREEN_D);
      s += Circ.math(t, c0, X, 730, `mega = ${D.by.mega.number}`, 62, W.SKY_D);
      const k = Circ.p(t, c1);
      s += `<rect x="${X - 20}" y="775" width="560" height="125" rx="26" fill="none" stroke="${W.GREEN_D}" stroke-width="6" opacity="${k.toFixed(3)}"/>`;
      s += Circ.math(t, c1, X + 20, 866, '1 t = 1 Mg', 92, W.GREEN_D);
      return s;
    },
  });
})();
