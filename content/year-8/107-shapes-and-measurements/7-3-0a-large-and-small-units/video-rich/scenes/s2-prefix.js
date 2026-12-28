// Scene 2, the prefix: kilo + metre. The prefix tells you what to multiply the unit by.
(() => {
  const W = Work;
  const { P } = St;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const a0 = S.said('Look at the word'),
        a1 = S.said('The second part'),
        a2 = S.said('The first part'),
        a3 = S.said('prefix.'),
        a4 = S.said('The prefix tells'),
        b0 = S.said('Kilo means'),
        b1 = S.said('So one kilometre'),
        b2 = S.said('One kilogram'),
        b3 = S.said('And one kilolitre'),
        c0 = S.said('You know two'),
        c1 = S.said('Centi means'),
        c2 = S.said('One centimetre'),
        c3 = S.said('And milli means'),
        c4 = S.said('One millimetre');
      let s = Board.board(t, { label: 'The prefix' });
      // the word in two parts, which move apart a little
      const u = 26 * K.ease.io(K.prog(t, a1 - 0.3, 0.6));
      s += Circ.math(t, a0, 912 - u, 230, 'kilo', 150, t > a2 ? W.SKY_D : W.INK, { anchor: 'end' });
      s += Circ.math(t, a0, 912 + u, 230, 'metre', 150, t > a1 ? W.GREEN_D : W.INK);
      s += Circ.pill(t, a1 + 0.5, 1130, 320, 'the unit', 'green', 48);
      s += Circ.pill(t, a3, 740, 320, 'the prefix', 'plain', 48);
      s += Circ.pill(t, a4, 1610, 200, 'multiply by …', 'dark', 48);
      // rows: the meaning, then the units
      const y = [470, 560, 650, 770, 880];
      s +=
        Circ.math(t, b0, 110, y[0], 'kilo', 62, W.SKY_D) +
        Circ.math(t, b0 + 0.7, 330, y[0], '= 1000', 62);
      const row = (at, i, l, r) =>
        Circ.math(t, at, 760, y[i], l, 60) + Circ.math(t, at + 1.1, 1130, y[i], r, 60, W.GREEN_D);
      s +=
        row(b1, 0, '1 km', '= 1000 m') +
        row(b2, 1, '1 kg', '= 1000 g') +
        row(b3, 2, '1 kL', '= 1000 L');
      s +=
        Circ.math(t, c1, 110, y[3], 'centi', 62, W.BRASS_D) +
        Circ.math(t, c1 + 0.7, 330, y[3], '= {1|100}', 56);
      s +=
        Circ.math(t, c2, 760, y[3], '1 cm', 60) +
        Circ.math(t, c2 + 1.1, 1130, y[3], '= {1|100} m', 56, W.GREEN_D);
      s +=
        Circ.math(t, c3, 110, y[4] + 14, 'milli', 62, W.BRASS_D) +
        Circ.math(t, c3 + 0.7, 330, y[4] + 14, '= {1|1000}', 56);
      s +=
        Circ.math(t, c4, 760, y[4] + 14, '1 mm', 60) +
        Circ.math(t, c4 + 1.1, 1130, y[4] + 14, '= {1|1000} m', 56, W.GREEN_D);
      s += Board.kid(t, 'yassir', P('thumbsUp', 'happy', -20), {
        x: 1720,
        h: 240,
        a: 0.3,
        out: a4,
      });
      void c0;
      return s;
    },
  });
})();
