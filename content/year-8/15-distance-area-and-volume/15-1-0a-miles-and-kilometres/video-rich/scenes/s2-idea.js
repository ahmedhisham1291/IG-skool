// Scene 2, the idea, on the road: 1 km next to 1 mile, to scale (1 mile is 1.6 km); then five
// miles reach as far as eight kilometres. The number of kilometres is always the bigger one. The
// two rules: x 5/8 (divide by 8, times 5) and x 8/5 (divide by 5, times 8).
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Rd;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tKm = S.said('This is one kilometre'),
        tMi = S.said('And this is one mile'),
        tLong = S.said('The mile is longer'),
        tMore = S.said('Now add more'),
        tFive = S.said('Five miles reach'),
        tEight = S.said('as far as eight'),
        tFact = S.said('That is the one fact'),
        tFactN = S.said('five miles is about'),
        tBig = S.said('So for the same'),
        tA = S.said('Kilometres to miles'),
        tA1 = S.said('multiply by five eighths'),
        tA2 = S.said('divide by eight, then'),
        tB = S.said('Miles to kilometres'),
        tB1 = S.said('multiply by eight fifths'),
        tB2 = S.said('divide by five, then');
      const px = 1700 / 8; // one kilometre on the road; a mile is 1.6 of them
      let s = Rd.land(t) + Rd.road(Rd.ROAD.y, Rd.ROAD.h);
      const step = (tFive - tMore + 1.2) / 8;
      // kilometres in the bottom lane, miles in the top lane
      s += Rd.groups(t, 'km', 1, px, { at: tKm, label: () => '1 km', size: 52 });
      if (t > tMore)
        s += Rd.groups(t, 'km', 8, px, { at: tMore - step, step, label: () => '1 km', size: 52 });
      s += Rd.groups(t, 'miles', 1, px * 1.6, { at: tMi, label: () => '1 mile', size: 56 });
      if (t > tMore)
        s += Rd.groups(t, 'miles', 5, px * 1.6, {
          at: tMore - step * 1.6,
          step: step * 1.6,
          label: () => '1 mile',
          size: 56,
        });
      if (t > tMi && t < tMore + 0.4) {
        // how much longer the mile is
        const x = Rd.X0 + px,
          k = W.fadeIn(t, tLong) * (1 - W.fadeIn(t, tMore, 0.4));
        s += `<rect x="${x}" y="${Rd.LANE.miles - 8}" width="${px * 0.6}" height="100" rx="12" fill="none" stroke="#FFE08A" stroke-width="10" opacity="${k.toFixed(3)}"/>`;
      }
      // both ends at the same place
      const ke = W.fadeIn(t, tFive + 0.6, 0.5);
      if (ke > 0) {
        s += `<path d="M ${Rd.X1} 480 V 860" stroke="#FFE08A" stroke-width="9" stroke-dasharray="20 12" opacity="${ke.toFixed(3)}"/>`;
        s += HUD.timedPill(t, 1700, 505, '5 miles', tFive, { size: 52, tone: 'sky' });
        s += HUD.timedPill(t, 1700, 845, '8 km', tEight, { size: 52, tone: 'brass' });
      }
      // the sky: first the headline, then the fact, then the two rules
      s += HUD.timedPill(t, 960, 240, 'A mile is longer than a kilometre', tLong, {
        size: 72,
        tone: 'dark',
        out: tFact - 0.3,
      });
      s += Rd.card(W.fadeIn(t, tFact, 0.4));
      s += ink(t, tFactN, 960, 122, '5 miles ≈ 8 km', { anchor: 'middle', ...J(88, W.RED_D) });
      s += ink(t, tBig, 960, 240, 'Same distance: the number of kilometres is bigger.', {
        anchor: 'middle',
        ...J(50),
        out: tA - 0.3,
      });
      s += ink(t, tBig + 1.4, 960, 330, '8 is bigger than 5', {
        anchor: 'middle',
        ...J(50, W.INK2),
        out: tA - 0.3,
      });
      const rule = (x, a, a1, a2, name, n, d, col) => {
        let r = ink(t, a, x, 210, name, J(54, col));
        r += ink(t, a1, x, 304, 'multiply by', J(46)) + Rd.frac(t, a1, x + 280, 290, n, d, 50, col);
        return r + ink(t, a2, x, 414, `÷ ${d},  then  × ${n}`, J(64, col));
      };
      s += rule(130, tA, tA1, tA2, 'km → miles', 5, 8, W.SKY_D);
      s += rule(1010, tB, tB1, tB2, 'miles → km', 8, 5, W.BRASS_D);
      s += `<path d="M 960 160 V 430" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, tA).toFixed(3)}"/>`;
      s += Board.kid(t, 'layla', P('present', 'explaining', -25), {
        x: 1500,
        y: 940,
        h: 250,
        a: 0.3,
        out: tMore,
      });
      return s;
    },
  });
})();
