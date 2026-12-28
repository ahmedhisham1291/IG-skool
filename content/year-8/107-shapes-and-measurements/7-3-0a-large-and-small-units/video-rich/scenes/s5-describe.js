// Scene 5, describe a unit in four parts, first the micrometre, then the gigametre beside it.
(() => {
  const W = Work;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const a0 = S.said("Let's describe"),
        q = [
          S.said('First, what'),
          S.said('Second, the'),
          S.said('Third, what'),
          S.said('Fourth, how'),
        ],
        a1 = S.said('It measures length'),
        a11 = S.said('and it is very small'),
        a2 = S.said('and then m'),
        a3 = S.said('One micrometre is one times'),
        a4 = S.said('There are one million'),
        a5 = S.said('So one micrometre'),
        b0 = S.said('Now do the same'),
        b1 = S.said('It measures length', b0),
        b11 = S.said('and it is very large'),
        b2 = S.said('capital G'),
        b3 = S.said('One gigametre is'),
        b4 = S.said('So there are one billion');
      let s = Board.board(t, { label: 'Describe a unit' });
      const X = [90, 560, 1230],
        Y = [340, 490, 640, 790];
      const head = (at, x, name, col) => Circ.math(t, at, x, 190, name, 76, col);
      s += head(a0, X[1], 'micrometre', W.BRASS_D) + head(b0, X[2], 'gigametre', W.SKY_D);
      s += `<path d="M 80 230 H 1840" stroke="${W.LINE}" stroke-width="4"/>`;
      ['It measures …', 'Letters', 'It is equal to', 'How many?'].forEach((h, i) => {
        s += St.ink(t, q[i], X[0], Y[i], `${i + 1}.  ${h}`, { size: 44, fill: W.INK2 });
        if (i)
          s += `<path d="M 80 ${Y[i] - 92} H 1840" stroke="${W.LINE}" stroke-width="2" opacity="${Circ.p(t, q[i]).toFixed(3)}"/>`;
      });
      const c = (at, i, j, text, col = W.INK, size = 58) =>
        Un.m(t, at, X[i], Y[j], text, size, col);
      s +=
        c(a1, 1, 0, 'length,') + Circ.math(t, a11, X[1] + 200, Y[0], 'very small', 58, W.BRASS_D);
      s += Un.m(t, q[1] + 1.4, X[1], Y[1], 'µ', 76) + Un.m(t, a2, X[1] + 48, Y[1], 'm', 76);
      s += c(a3, 1, 2, '1 µm = 1 × 10^{-6} m');
      s += c(a4, 1, 3, '1 000 000 µm = 1 m');
      s += Un.m(t, a5, X[1], 890, '1 µm = one millionth of 1 m', 48, W.GREEN_D);
      s += c(b1, 2, 0, 'length,') + Circ.math(t, b11, X[2] + 200, Y[0], 'very large', 58, W.SKY_D);
      s += c(b2, 2, 1, 'Gm', W.INK, 76);
      s += c(b3, 2, 2, '1 Gm = 1 × 10^{9} m');
      s += c(b4, 2, 3, '1 000 000 000 m');
      s += Un.m(t, b4 + 1.4, X[2], 890, 'in 1 Gm', 48, W.GREEN_D);
      // the things from the museum: a hair and the Sun
      const k1 = Circ.p(t, a11),
        k2 = Circ.p(t, b11);
      s += `<g opacity="${k1.toFixed(3)}">${Un.hair(1070, 128, 56)}</g><g opacity="${k2.toFixed(3)}">${Un.sun(1720, 136, 40)}</g>`;
      return s;
    },
  });
})();
