// Scene 3, worked example on the stage: parallel sides 7 m and 13 m, height 4 m, the sloping 5 m not
// needed; 1/2 x 20 x 4 = 40 m2, between 28 and 52; 40 / 5 = 8 rolls of carpet.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { stage: Sg, big, small, roll: Rl } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tSides = S.said('First, find'),
        tS7 = S.said('Seven metres'),
        tS13 = S.said('and thirteen metres'),
        tH = S.said('Next, find'),
        tH4 = S.said('Four metres'),
        t5 = S.said('The five metres'),
        tNo = S.said('We do not need'),
        tF = S.said('Write the formula'),
        tPut = S.said('A half, times'),
        tSum = S.said('Seven plus thirteen is'),
        tTen = S.said('Half of twenty'),
        tForty = S.said('Ten times four'),
        tA = S.said('So the area is'),
        tChk = S.said('Check the size'),
        tBet = S.said('Forty is between'),
        tRoll = S.said('One roll'),
        tDiv = S.said('Forty divided'),
        tEight = S.said('The stage needs');
      const { a, b, h, lean, slope, sum, area } = Sg;
      const F = Hall.frame(375, 850, 90);
      let s = Hall.floor();
      s += Hall.poly(F, Hall.trap(a, b, h));
      // the carpet covers the stage from the left when the rolls are counted
      const u = K.ease.io(K.prog(t, tEight, 1.6));
      if (u > 0)
        s += `<clipPath id="lay"><rect x="${F.X(0)}" y="0" width="${(b * F.u * u).toFixed(1)}" height="1080"/></clipPath><g clip-path="url(#lay)">${Hall.poly(F, Hall.trap(a, b, h), { fill: Hall.CARPET })}</g>`;
      s += Hall.seg(t, tS7, F, [lean, h], [lean + a, h]);
      s += Hall.seg(t, tS13, F, [0, 0], [b, 0]);
      s += Hall.under(t, tS13, F, 0, b, `${b} m`, { size: 54 });
      s += Hall.label(t, tS7, F.X(b / 2), F.Y(h) + 2, `${a} m`, 'plain', 54);
      const dark = { col: Hall.OUT, dash: '24 16', sw: 10 };
      s += Hall.seg(t, tH, F, [lean, 0], [lean, h], dark);
      s += Hall.right(t, tH + 0.5, F, lean, 0, { col: Hall.OUT, size: 46 });
      s += Hall.label(t, tH4, F.X(lean) + 95, 690, `${h} m`, 'plain', 54);
      s += Hall.label(t, 0.4, 370, 660, `${slope} m`, 'plain', 54, tNo);
      s += Hall.label(t, tNo, 360, 660, `${slope} m  ✗`, 'red', 54);
      s += Hall.label(t, tA, F.X(8.2), 690, `${area} m²`, 'green', 76);
      s += Hall.card(1, 400);
      const L = (at, x, y, text, size, col = W.INK, out) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      s += L(tSides, 110, 118, 'Parallel sides', 54, W.INK2);
      s +=
        L(tS7, 110, 206, `${a} m`, 74, W.SKY_D) + L(tS13, 270, 206, `and  ${b} m`, 74, W.BRASS_D);
      s += L(tH, 110, 304, 'Height', 54, W.INK2) + L(tH4, 300, 304, `${h} m`, 74);
      s += L(t5, 110, 396, `Sloping side ${slope} m:`, 50, W.INK2);
      s += L(tNo, 555, 396, 'not needed', 50, W.RED_D);
      s += `<path d="M 850 80 V 390" stroke="${W.LINE}" stroke-width="4"/>`;
      const x = 910,
        out = tChk - 0.2;
      s += L(tF, x, 116, 'A = ½ × (a + b) × h', 68, W.INK2, out);
      s += L(tPut, x, 208, `A = ½ × (${a} + ${b}) × ${h}`, 72, W.INK, out);
      s += L(tSum, x, 300, `A = ½ × ${sum} × ${h}`, 72, W.INK, out);
      s += L(tTen, x, 396, `A = ${sum / 2} × ${h}`, 72, W.INK, out);
      s += L(tForty, 1320, 396, `= ${area} m²`, 84, W.GREEN_D, out);
      s += L(tChk, x, 118, `A = ${area} m²`, 80, W.GREEN_D);
      s += L(tBet, 1350, 116, `${small} < ${area} < ${big}  ✓`, 58, W.GREEN_D);
      s += L(tRoll, x, 222, `1 roll covers ${Rl.covers} m²`, 62, W.INK2);
      s += L(tDiv, x, 324, `${area} ÷ ${Rl.covers} = ${Rl.need} rolls`, 80, W.GREEN_D);
      s += Hall.rolls(t, tEight, Rl.need, 960, 385, 78, 110, 0.12);
      return s;
    },
  });
})();
