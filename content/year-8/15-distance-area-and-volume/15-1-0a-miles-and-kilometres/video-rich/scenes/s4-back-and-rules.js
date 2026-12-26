// Scene 4, the other way: 120 km is 15 groups of 8 km, 15 x 5 = 75 miles. Then the two rules, each
// read off the picture of one group; the fraction form comes last.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Rd;
  const { home: Hm } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tMap = S.said("Rehab's map"),
        tHow = S.said('How many miles'),
        tKnow = S.said('This time'),
        tG8 = S.said('So we make groups'),
        tWhy = S.said('Because one group'),
        tDiv = S.said('One hundred and twenty divided'),
        tEach = S.said('Each group is'),
        tMul = S.said('Fifteen times'),
        tR = S.said('So here are'),
        a1 = S.said('Miles to kilometres'),
        a2 = S.said('Each one is eight'),
        a3 = S.said('Divide by five'),
        b1 = S.said('Kilometres to miles'),
        b2 = S.said('Each one is five'),
        b3 = S.said('Divide by eight'),
        tOne = S.said('You can also'),
        a4 = S.said('multiply by eight fifths'),
        b4 = S.said('multiply by five eighths');
      const kA = 1 - W.fadeIn(t, tR - 0.1, 0.35),
        kB = W.fadeIn(t, tR + 0.2, 0.4);
      let s = Rd.land(t) + Rd.road(Rd.ROAD.y, Rd.ROAD.h);
      const L = (a, x, y, text, col = W.INK, size = 64, out) =>
        ink(t, a, x, y, text, { ...J(size, col), out });
      if (kA > 0) {
        const px = 1700 / Hm.groups;
        let g = '';
        for (let i = 0; i < Hm.groups; i++) {
          g += Rd.piece(t, 'km', Rd.X0 + i * px, px, tDiv + i * 0.2, '8', { size: 60 });
          g += Rd.piece(t, 'miles', Rd.X0 + i * px, px, tEach + 0.5 + i * 0.1, '5', { size: 60 });
        }
        g += Rd.names(t, 0.3);
        g += Rd.card(1, 60, 1190, 400);
        g += L(tMap, 120, 116, `Home: ${Hm.km} km.  How many miles?`, W.INK, 60);
        g += L(tKnow, 120, 196, 'We know the kilometres:', W.INK2, 50, tDiv - 0.1);
        g += L(tG8, 120, 276, 'groups of 8', W.BRASS_D, 72, tDiv - 0.1);
        g += L(tWhy, 120, 360, 'one group is 8 km long', W.INK2, 54, tDiv - 0.1);
        g += L(tDiv, 120, 230, `${Hm.km} ÷ 8 = ${Hm.groups} groups`, W.BRASS_D, 76);
        g += L(tMul, 120, 350, `${Hm.groups} × 5 = ${Hm.miles} miles`, W.SKY_D, 76);
        g += Rd.phone(1400, 34, 410, 420, 'Home', `${Hm.km} km`);
        g += HUD.timedPill(t, 960, 850, `Home: about ${Hm.miles} miles`, tMul + 1.6, {
          size: 64,
          tone: 'green',
        });
        g += Board.kid(t, 'rehab', P('present', 'happy', 20), {
          x: 1720,
          y: 940,
          h: 150,
          a: tMap,
          out: tHow + 1.4,
        });
        s += `<g opacity="${kA.toFixed(3)}">${g}</g>`;
      }
      if (kB > 0) {
        // one group, seen big: 5 miles over 8 km
        let g = Rd.piece(t, 'miles', Rd.X0, 1700, tR, '5 miles', { size: 60 });
        g += Rd.piece(t, 'km', Rd.X0, 1700, tR, '8 km', { size: 60 });
        g +=
          Rd.box(Rd.X0, 1700, 1) +
          HUD.pill(960, 846, 'one group', 1, { size: 52, bg: '#FFE08A', border: '#0A1A30', sw: 3 });
        const on =
          t >= b1 && t < tOne ? 1 : t < b1 ? 0 : t >= S.said('Kilometres to miles', tOne) ? 1 : 0;
        const tile = (i, x) =>
          `<rect x="${x}" y="30" width="885" height="430" rx="26" fill="${on === i ? '#FFFDF8' : '#F5F7FA'}" stroke="${on === i ? W.BRASS : '#C9D3DF'}" stroke-width="${on === i ? 7 : 3}"/>`;
        g += tile(0, 60) + tile(1, 975);
        g +=
          L(a1, 105, 104, 'miles → km', W.SKY_D, 60) +
          L(b1, 1020, 104, 'km → miles', W.BRASS_D, 60);
        g +=
          L(a1 + 1.2, 105, 176, 'groups of 5 miles', W.INK2, 50) +
          L(a2, 105, 238, 'each one is 8 km', W.INK2, 50);
        g +=
          L(b1 + 1.2, 1020, 176, 'groups of 8 km', W.INK2, 50) +
          L(b2, 1020, 238, 'each one is 5 miles', W.INK2, 50);
        g +=
          L(a3, 105, 340, '÷ 5,  then × 8', W.INK, 84) +
          L(b3, 1020, 340, '÷ 8,  then × 5', W.INK, 84);
        g += Rd.math(t, a4, 105, 424, ['in one step:  × ', [8, 5]], 54, W.RED_D);
        g += Rd.math(t, b4, 1020, 424, ['in one step:  × ', [5, 8]], 54, W.RED_D);
        s += `<g opacity="${kB.toFixed(3)}">${g}</g>`;
      }
      return s;
    },
  });
})();
