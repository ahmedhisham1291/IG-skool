// Scene 2, the idea, on one road: a mile next to a kilometre, to scale; then one strip lands for
// each word until 5 miles and 8 km end together. One kilometre is 5 of the 8 equal parts of a
// mile. The matching piece of road is "one group", the picture of the whole video.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Rd;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tUnit = S.said('A mile is a unit'),
        tWhy = S.said('Why are there two'),
        tLong = S.said('Long ago'),
        tMost = S.said('Most countries'),
        tUK = S.said('Roads in the UK'),
        tConv = S.said('We call that'),
        tRoad = S.said("Let's put them"),
        tKm = S.said('This is one kilometre'),
        tMi = S.said('And this is one mile'),
        tFar = S.said('The mile goes further'),
        tLonger = S.said('A mile is longer'),
        tDo = S.said('Do they ever'),
        tLook = S.said('Look. The ends'),
        tFive = S.said('Five miles is about'),
        tAbout = S.said('We say about'),
        tShare = S.said('Now share'),
        t58 = S.said('One kilometre is about'),
        tGroup = S.said("Let's call this"),
        tTop = S.said('One group is five'),
        tUnder = S.said('and eight kilometres underneath');
      const km = 1700 / 8,
        mi = 1700 / 5;
      // each strip lands on its own word
      const seq = (first, words) => {
        let a = first;
        return words.map((w) => (a = S.said(w, a) + 0.02));
      };
      const mt = [tMi, ...seq(S.said('Two miles'), ['Two', 'Three', 'Four', 'Five'])];
      const kt = [
        tKm,
        ...seq(S.said('Now the kilometres'), [
          'Two',
          'Three',
          'Four',
          'Five',
          'Six',
          'Seven',
          'Eight',
        ]),
      ];
      let s = Rd.land(t) + Rd.road(Rd.ROAD.y, Rd.ROAD.h);
      kt.forEach((a, i) => (s += Rd.piece(t, 'km', Rd.X0 + i * km, km, a, '1 km', { size: 52 })));
      mt.forEach(
        (a, i) => (s += Rd.piece(t, 'miles', Rd.X0 + i * mi, mi, a, '1 mile', { size: 56 })),
      );
      s += Rd.names(t, tRoad + 0.6);
      const kf = W.fadeIn(t, tFar) * (1 - W.fadeIn(t, tDo, 0.4));
      s += `<rect x="${Rd.X0 + km}" y="${Rd.LANE.miles - 8}" width="${mi - km}" height="100" rx="12" fill="none" stroke="#FFE08A" stroke-width="10" opacity="${kf.toFixed(3)}"/>`;
      // the same start, then the same end
      const mark = (x, k) =>
        `<path d="M ${x} 500 V 830" stroke="#FFE08A" stroke-width="9" stroke-dasharray="20 12" opacity="${k.toFixed(3)}"/>`;
      s += mark(Rd.X0, W.fadeIn(t, S.said('They start at')) * (1 - W.fadeIn(t, tDo, 0.4)));
      s += mark(Rd.X1, W.fadeIn(t, tLook) * (1 - W.fadeIn(t, tGroup, 0.4)));
      s += Rd.box(Rd.X0, 1700, W.fadeIn(t, tGroup));
      s += HUD.timedPill(t, 960, 846, 'one group', tGroup + 0.1, { size: 54, tone: 'brass' });
      const count = (list, name, y, tone) => {
        const n = list.filter((a) => t >= a).length;
        return t < list[1] || t > tGroup
          ? ''
          : HUD.pill(960, y, n === 1 ? `1 ${name.replace('miles', 'mile')}` : `${n} ${name}`, 1, {
              size: 54,
              bg: tone,
              border: '#0A1A30',
              sw: 3,
            });
      };
      s += count(mt, 'miles', 512, '#D9ECF8') + count(kt, 'km', 842, '#FBE9BF');
      // the sky: words first, then the fact, then five eighths, then the group
      const mid = (a, y, text, size, col, out) =>
        ink(t, a, 960, y, text, { anchor: 'middle', ...J(size, col), out });
      s += Rd.card(1, 60, 1800, 400);
      const o1 = tRoad - 0.2,
        o2 = tDo - 0.2,
        o3 = tFive - 0.2,
        o4 = tShare - 0.2,
        o5 = tTop - 0.2;
      s += mid(tUnit, 130, 'mile: a unit of distance', 78, W.SKY_D, o1);
      s += mid(tWhy, 215, 'Why two units?', 54, W.INK2, tLong - 0.2);
      s += mid(tLong, 215, 'Long ago: a different unit in each country', 54, W.INK2, tConv - 0.2);
      s += mid(tMost, 295, 'most countries now: kilometres', 56, W.BRASS_D, tConv - 0.2);
      s += mid(tUK, 370, 'roads in the UK: miles', 56, W.SKY_D, tConv - 0.2);
      s += mid(tConv, 270, 'Changing one into the other:', 58, W.INK2, o1);
      s += mid(tConv + 0.7, 370, 'converting', 96, W.RED_D, o1);
      s += mid(tRoad, 200, 'The same road, the same start', 72, W.INK, o2);
      s += mid(tLonger, 320, 'A mile is longer than a kilometre.', 72, W.RED_D, o2);
      s += mid(tDo, 200, 'Do the ends ever meet?', 78, W.INK, tLook - 0.2);
      s += mid(tLook, 200, 'The ends are together.', 78, W.GREEN_D, o3);
      s += mid(tFive, 190, '5 miles ≈ 8 km', 120, W.RED_D, o4);
      s += mid(tAbout, 310, '≈  means “is about”: very close, not exact', 56, W.INK2, o4);
      // one mile in 8 equal parts, one kilometre is 5 of them
      const ks = W.fadeIn(t, tShare) * (1 - W.fadeIn(t, o5, 0.35));
      if (ks > 0) {
        const u = 100,
          x0 = 130;
        let g = '';
        for (let i = 0; i < 8; i++)
          g += `<rect x="${x0 + i * u}" y="90" width="${u - 4}" height="76" rx="8" fill="${Rd.COL.miles}" stroke="#0A1A30" stroke-width="3"/>`;
        g += HUD.T(x0 + 8 * u + 24, 144, '1 mile: 8 equal parts', {
          anchor: 'start',
          size: 52,
          fill: W.SKY_D,
        });
        const kk = W.fadeIn(t, t58);
        for (let i = 0; i < 5; i++)
          g += `<rect x="${x0 + i * u}" y="186" width="${u - 4}" height="76" rx="8" fill="${Rd.COL.km}" stroke="#0A1A30" stroke-width="3" opacity="${kk.toFixed(3)}"/>`;
        s += `<g opacity="${ks.toFixed(3)}">${g}</g>`;
        s += Rd.math(t, t58, x0 + 5 * u + 24, 242, ['1 km: 5 of them'], 52, W.BRASS_D, { out: o5 });
        s += Rd.math(t, t58 + 0.8, 560, 372, ['1 km ≈ ', [5, 8], ' of a mile'], 86, W.RED_D, {
          out: o5,
        });
      }
      s += mid(tTop, 160, 'One group', 104, W.RED_D);
      s += mid(tTop + 0.5, 270, '5 miles on the top', 70, W.SKY_D);
      s += mid(tUnder, 365, '8 km underneath', 70, W.BRASS_D);
      return s;
    },
  });
})();
