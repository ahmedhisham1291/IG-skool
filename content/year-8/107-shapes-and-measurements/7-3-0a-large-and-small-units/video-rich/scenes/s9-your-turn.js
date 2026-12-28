// Scene 9, your turn, exam style [5]: (a) 1 nL = 1 x 10^-9 L; (b) five lengths in order; (c) there are
// 1000 micrograms in a milligram. A 5-second pause first.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Circ;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const a0 = S.said('Part a'),
        a1 = S.said('Write one nanolitre'),
        a2 = S.said('as a power'),
        b0 = S.said('Part b'),
        b1 = S.said('Write these lengths'),
        six = [
          S.said('Six megametres'),
          S.said('six micrometres'),
          S.said('six kilometres'),
          S.said('six centimetres'),
          S.said('and six nanometres'),
        ],
        c0 = S.said('Part c'),
        c1 = S.said('Hana says'),
        c2 = S.said('Is she correct'),
        c3 = S.said('Show your'),
        tPause = S.said('work it out.') + 0.8,
        r0 = S.said('Part a', tPause),
        r1 = S.said('Nano is one'),
        r2 = S.said('So one nanolitre'),
        u0 = S.said('Part b', tPause),
        u = [
          S.said('The smallest is'),
          S.said('Then micro'),
          S.said('then centi'),
          S.said('then kilo'),
          S.said('and then mega'),
        ],
        v0 = S.said('Part c', tPause),
        v1 = S.said('One gram is one million'),
        v2 = S.said('One gram is also'),
        v3 = S.said('One million divided'),
        v4 = S.said('So yes');
      let s = Board.board(t, { label: 'Exam practice' });
      const ask = [a0, b0, c0],
        ans = [r0, u0, v0];
      ask.forEach((at, i) => {
        const k = W.fadeIn(t, at, 0.4);
        if (k <= 0) return;
        const hot =
          t < tPause ? t < (ask[i + 1] ?? 1e9) : t > ans[i] - 0.3 && t < (ans[i + 1] ?? 1e9) - 0.3;
        s += `<rect x="${X[i]}" y="112" width="${CW}" height="812" rx="24" fill="${hot ? '#FFFDF8' : '#F5F7FA'}" stroke="${hot ? W.BRASS : W.LINE}" stroke-width="${hot ? 4 : 2}" opacity="${k.toFixed(3)}"/>`;
        s +=
          ink(t, at, X[i] + 28, 176, `(${'abc'[i]})`, J(48)) +
          ink(t, at + 0.5, X[i] + CW - 28, 176, `[${[1, 2, 2][i]}]`, {
            anchor: 'end',
            size: 38,
            fill: W.INK2,
          });
      });
      const q = (at, i, y, text, size = 40) => ink(t, at, X[i] + 28, y, text, { size });
      s += q(a1, 0, 250, 'Write 1 nL in litres,') + q(a2, 0, 306, 'as a power of 10.');
      s += q(b1, 1, 250, 'In order, smallest first:');
      D.lengths.forEach((l, i) => {
        s += Circ.math(
          t,
          six[i],
          X[1] + 28 + (i % 3) * 185,
          340 + Math.floor(i / 3) * 84,
          `6 ${l.unit}`,
          58,
        );
      });
      s +=
        q(c1, 2, 250, 'Hana: “There are 1000 µg') +
        q(c1 + 1, 2, 306, 'in 1 mg.”') +
        q(c2, 2, 376, 'Is she correct?') +
        q(c3, 2, 432, 'Show your working.');
      s += `<path d="${X.map((x) => `M ${x + 28} 492 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, r0, 0.4).toFixed(3)}"/>`;
      s +=
        Un.m(t, r1, X[0] + 28, 590, 'nano = one billionth', 50) +
        Un.m(t, r2, X[0] + 28, 710, '1 nL = 1 × 10^{-9} L', 56, W.GREEN_D);
      D.partB.forEach((unit, i) => {
        s +=
          Circ.math(t, u[i], X[1] + 60, 570 + i * 78, `${i + 1}.`, 46, W.INK2) +
          Circ.math(t, u[i], X[1] + 150, 570 + i * 78, `6 ${unit}`, 58, W.GREEN_D);
      });
      s +=
        Circ.math(t, v1, X[2] + 28, 580, `1 g = ${D.partC.ug} µg`, 52) +
        Circ.math(t, v2, X[2] + 28, 670, '1 g = 1000 mg', 52) +
        Circ.math(t, v3, X[2] + 28, 760, `${D.partC.ug} ÷ 1000 = 1000`, 48) +
        Circ.math(t, v4, X[2] + 28, 870, '✓ Yes, she is correct', 52, W.GREEN_D);
      s += HUD.banner(t, 0.4, 'Your turn', { x: 960, y: 480, size: 110, out: a0 - 0.3 });
      s += HUD.pauseCard(t, tPause, 5, 960, 700);
      return s;
    },
  });
})();
