// Scene 3, 65 miles the long way: groups drop onto the road to Seaview, 5, 10, 15 miles against 8,
// 16, 24 km. Then the quicker way: 65 / 5 = 13 groups, 13 x 8 = 104 km. A sense check at the end.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Rd;
  const { sign: Sg } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tFill = S.said("Let's fill"),
        g = [S.said('One group'), S.said('Two groups'), S.said('Three groups')],
        tOn = S.said('We could go on'),
        tHow = S.said('How many fives'),
        tDiv = S.said('Sixty-five divided'),
        tSo13 = S.said('So there are thirteen'),
        tEach = S.said('Each group is'),
        tMul = S.said('Thirteen times'),
        tSo = S.said('So Seaview is'),
        tNot = S.said('Not sixty-five'),
        tLate = S.said('Lunch will'),
        tSense = S.said('Does that make'),
        tShort = S.said('A kilometre is shorter'),
        tMore = S.said('So you need more'),
        tMust = S.said('The number of kilometres'),
        tItIs = S.said('It is.', tMust);
      const px = 1700 / Sg.groups;
      let s = Rd.land(t) + Rd.road(Rd.ROAD.y, Rd.ROAD.h);
      const at = (i) => (i < 3 ? g[i] : tSo13 + (i - 3) * 0.16);
      for (let i = 0; i < Sg.groups; i++) {
        const x = Rd.X0 + i * px;
        s += Rd.piece(t, 'miles', x, px, at(i), '5', { size: 60 });
        s += Rd.piece(t, 'km', x, px, at(i) + (i < 3 ? 1.1 : 0), '8', { size: 60 });
        if (i < 3) s += Rd.box(x, px, W.fadeIn(t, g[i]) * (1 - W.fadeIn(t, g[i + 1] ?? tOn, 0.3)));
      }
      s += Rd.names(t, 0.3);
      const done =
        t < g[0]
          ? 0
          : t < tSo13
            ? g.filter((a) => t >= a).length
            : Math.min(Sg.groups, 3 + (t - tSo13) / 0.16);
      s += Rd.coach(t, Rd.X0 + Math.max(-60, done * px - 200), 556, 190, { turn: t * 60 });
      s += Rd.sign(
        1420,
        60,
        390,
        290,
        [
          ['Seaview', 84],
          [`${Sg.miles} miles`, 84],
        ],
        { post: 206 },
      );
      s += Rd.card(1, 60, 1190, 400);
      const L = (a, y, text, col = W.INK, size = 64, out, x = 120) =>
        ink(t, a, x, y, text, { ...J(size, col), out });
      const o1 = tHow - 0.2,
        o2 = tSense - 0.2;
      s += L(0.2, 116, `Seaview: ${Sg.miles} miles.  How many km?`, W.INK, 60, o2);
      s += L(tFill, 190, 'Fill the road with groups.', W.INK2, 48, g[0] - 0.1);
      g.forEach((a, i) => {
        const n = i + 1,
          y = 205 + i * 82;
        s += L(a, y, `${n} group${i ? 's' : ''}`, W.INK, 58, o1);
        s += L(a + 0.6, y, `${n * 5} miles`, W.SKY_D, 58, o1, 480);
        s += L(a + 1.4, y, `${n * 8} km`, W.BRASS_D, 58, o1, 850);
      });
      s += L(tHow, 205, `How many 5s in ${Sg.miles}?`, W.INK2, 54, tDiv - 0.1);
      s += L(tDiv, 215, `${Sg.miles} ÷ 5 = ${Sg.groups} groups`, W.SKY_D, 72, o2);
      s += L(tMul, 320, `${Sg.groups} × 8 = ${Sg.km} km`, W.BRASS_D, 72, o2);
      s += L(tNot, 400, `not ${Sg.miles} km`, W.RED_D, 48, o2);
      s += L(tSense, 116, 'Does it make sense?', W.INK, 64);
      s += L(tShort, 215, 'A kilometre is shorter than a mile.', W.INK2, 56);
      s += L(tMore, 300, 'Same road: you need more of them.', W.INK2, 56);
      s += L(tMust, 390, `${Sg.km} km ≈ ${Sg.miles} miles`, W.GREEN_D, 72);
      s += L(tItIs, 390, '✓', W.GREEN_D, 80, null, 800);
      s += HUD.timedPill(t, 960, 850, `Seaview: about ${Sg.km} km`, tSo, {
        size: 64,
        tone: 'green',
      });
      s += HUD.timedPill(t, 1580, 850, 'Lunch: late', tLate, { size: 50, tone: 'red', out: o2 });
      s += Rd.box(Rd.X0, px, W.fadeIn(t, tEach) * (1 - W.fadeIn(t, tMul, 0.3)));
      return s;
    },
  });
})();
