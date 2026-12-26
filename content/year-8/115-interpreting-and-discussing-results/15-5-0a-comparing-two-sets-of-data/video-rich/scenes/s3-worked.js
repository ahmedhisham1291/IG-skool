// Scene 3, worked example: what proportion of each campus walks? Each number becomes a percentage
// of its own group: 20 / 50 = 40%, 24 / 80 = 30%, and so on; then a percentage compound bar
// chart, each bar 100% tall. The order flips: South has more walkers, North the greater proportion.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Cp;
  const { north: N, south: Z, ways } = D;
  const mid = { anchor: 'middle' };
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tProp = S.said('What proportion'),
        tSizes = S.said('The groups are different'),
        tTurn = S.said('So turn each number'),
        tN = S.said('North: twenty out'),
        tNp = S.said('is forty percent'),
        tZ = S.said('South: twenty-four out'),
        tZp = S.said('is thirty percent'),
        tBus = S.said('Do the same for'),
        bN = S.said('North, forty percent', tBus),
        bZ = S.said('South, forty-five'),
        tCar = S.said('And for the car'),
        cN = S.said('twenty percent, and', tCar),
        cZ = S.said('twenty-five percent'),
        tDraw = S.said('Now draw a percentage'),
        tTall = S.said('Each bar is one hundred'),
        tLook = S.said('Look at walking'),
        lN = S.said('North, forty', tLook),
        lZ = S.said('South, thirty', tLook),
        tFlip = S.said('The order flips'),
        tMore = S.said('South has more walkers'),
        tGreat = S.said('North has the greater'),
        tBoth = S.said('Both are true');
      let s = Board.board(t, { label: 'Question 3: compare proportions' });
      s += ink(t, tProp, 88, 160, 'What proportion of each campus walks?', J(54, W.BRASS_D));
      s += ink(t, tSizes, 88, 230, `Different sizes: North ${N.n}, South ${Z.n}.`, { size: 42 });
      s += ink(t, tTurn, 88, 288, 'Percentage of its own group:', { size: 42, fill: W.INK2 });
      // the working: one row for each way to travel, one column for each campus
      const at = [
        [tN, tNp, tZ, tZp],
        [bN - 0.5, bN, bZ - 0.4, bZ],
        [cN - 0.4, cN, cZ - 0.4, cZ],
      ];
      [
        ['North', 450, Cp.NC],
        ['South', 850, Cp.ST],
      ].forEach(([n, x, col]) => (s += ink(t, tTurn + 0.6, x, 370, n, { ...mid, ...J(50, col) })));
      ways.forEach((w, i) => {
        const y = 462 + i * 100,
          from = at[i][0],
          to = i < 2 ? at[i + 1][0] : tDraw,
          again = i === 0 && t > tLook;
        if ((t > from && t < to) || again)
          s += `<rect x="70" y="${y - 64}" width="980" height="90" rx="18" fill="#F6E9C9" opacity="${W.fadeIn(t, again ? tLook : from).toFixed(3)}"/>`;
        s += ink(t, from, 100, y, w, J(50));
        [
          [N, 260, at[i][0], at[i][1], Cp.NC],
          [Z, 670, at[i][2], at[i][3], Cp.ST],
        ].forEach(([c, x, a, b, col]) => {
          s += ink(t, a, x, y, `${c.freq[i]} ÷ ${c.n}`, J(46));
          s += ink(t, b, x + 182, y, `= ${c.pct[i]}%`, J(50, col));
        });
      });
      s += ink(t, tFlip, 88, 752, 'Walking: the order flips.', J(46, W.RED_D));
      s += ink(
        t,
        tMore,
        88,
        812,
        `South: more walkers (${Z.freq[0]} > ${N.freq[0]})`,
        J(46, Cp.ST),
      );
      s += ink(
        t,
        tGreat,
        88,
        868,
        `North: greater proportion (${N.pct[0]}% > ${Z.pct[0]}%)`,
        J(46, Cp.NC),
      );
      s += ink(t, tBoth, 88, 922, 'Both true: different questions.', J(42, W.GREEN_D));
      // the percentage compound bar chart
      const k = W.fadeIn(t, tDraw, 0.5);
      if (k > 0) {
        const o = {
          ...Ch.BIG,
          x: 1230,
          y: 850,
          w: 430,
          h: 610,
          max: 100,
          tick: 20,
          cols: Cp.WAY,
          yTitle: 'Percentage (%)',
          yt: 92,
          labels: ['North', 'South'],
        };
        const slot = o.w / 2;
        s += ink(t, tDraw + 0.6, 1450, 112, 'Percentage compound', { ...mid, ...J(50, W.BRASS_D) });
        s += ink(t, tDraw + 0.6, 1450, 168, 'bar chart', { ...mid, ...J(50, W.BRASS_D) });
        s += Ch.axes(o, k);
        const g = (i, j) => K.ease.io(K.prog(t, tDraw + 0.8 + i * 0.3 + j * 0.5, 0.6));
        s += `<g opacity="${k.toFixed(3)}">${Ch.compound(o, [N.pct, Z.pct], g)}</g>`;
        [N, Z].forEach((c, i) => {
          let base = 0;
          const x = o.x + slot * (i + 0.5),
            lit = t > (i ? lZ : lN);
          c.pct.forEach((v, j) => {
            s += ink(t, tDraw + 1.4 + i * 0.3 + j * 0.5, x, Ch.yOf(o, base + v / 2) + 16, `${v}%`, {
              ...mid,
              ...J(44, j === 2 ? W.INK : '#FFFFFF'),
            });
            base += v;
          });
          const top = Ch.yOf(o, c.pct[0]);
          if (lit)
            s += `<rect x="${x - slot * 0.25}" y="${top}" width="${slot * 0.5}" height="${o.y - top}" fill="none" stroke="${W.BRASS}" stroke-width="10"/>`;
        });
        if (t > tTall)
          s += `<path d="M ${o.x} ${o.y - o.h} H ${o.x + o.w * K.ease.io(K.prog(t, tTall, 0.8))}" stroke="${W.RED_D}" stroke-width="6" stroke-dasharray="14 10"/>`;
        [...ways].reverse().forEach((w, j) => {
          s += Cp.key(1690, 420 + j * 80, [[w, Cp.WAY[2 - j]]], W.fadeIn(t, tDraw + 1, 0.4), 40);
        });
      }
      s += Board.kid(t, 'omar', P('think', 'puzzled', 20), { x: 1450, h: 260, a: tProp, out: tZ });
      s += Board.kid(t, 'rehab', P('present', 'explaining', 20), {
        x: 1450,
        h: 260,
        a: tZ + 0.5,
        out: tDraw - 0.4,
      });
      return s;
    },
  });
})();
