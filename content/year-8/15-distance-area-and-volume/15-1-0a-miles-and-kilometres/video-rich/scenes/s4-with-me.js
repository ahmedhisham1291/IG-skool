// Scene 4, with me. The castle: 12 miles is 2.4 groups of 5 (a part group is fine), 2.4 x 8 = 19.2
// km. Then which is further, 90 km or 60 miles: 60 miles is 12 x 8 = 96 km, so 60 miles. Both
// distances lie on the road to one scale.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Rd;
  const { castle: C, race: R } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tCas = S.said('A sign says'),
        tHow = S.said('How many kilometres'),
        tM = S.said('Miles, so divide'),
        tDiv = S.said('Twelve divided'),
        tFine = S.said('That is fine'),
        tMul = S.said('Two point four times'),
        tKm = S.said('nineteen point two'),
        tNext = S.said('Next one'),
        t90 = S.said('ninety kilometres, or'),
        tUnits = S.said('The units are different'),
        tD2 = S.said('Sixty divided'),
        tM2 = S.said('Twelve times eight'),
        tBoth = S.said('Now both are'),
        tMore = S.said('Ninety-six is more'),
        tFur = S.said('so sixty miles');
      let s = Rd.land(t) + Rd.road(Rd.ROAD.y, Rd.ROAD.h);
      const kA = 1 - W.fadeIn(t, tNext - 0.4, 0.3),
        kB = W.fadeIn(t, tNext, 0.4);
      const line = (a, y, text, col = W.INK, size = 62) => ink(t, a, 120, y, text, J(size, col));
      if (kA > 0) {
        const px = 1700 / 3;
        let a = Rd.groups(t, 'miles', C.groups, px, {
          at: tDiv,
          step: 0.5,
          label: (i) => (i < 2 ? '5 miles' : '2 miles'),
          size: 54,
        });
        a += Rd.groups(t, 'km', C.groups, px, {
          at: tMul,
          step: 0.3,
          label: (i) => (i < 2 ? '8 km' : '3.2 km'),
          size: 54,
        });
        a += Rd.card(W.fadeIn(t, tCas, 0.4), 60, 1190);
        a +=
          line(tCas, 112, `Castle: ${C.miles} miles.`, W.INK, 60) +
          ink(t, tHow, 640, 112, 'How many km?', J(60));
        a += line(tM, 190, 'miles, so ÷ 5 first', W.INK2, 46);
        a += line(tDiv, 278, `${C.miles} ÷ 5 = ${C.groups} groups`, W.SKY_D);
        a += line(tFine + 0.5, 336, 'not a whole number: that is fine', W.INK2, 40);
        a +=
          line(tMul, 422, `${C.groups} × 8 = `, W.BRASS_D) +
          ink(t, tKm, 384, 422, `${C.km} km`, J(62, W.BRASS_D));
        a += Rd.sign(
          1420,
          60,
          390,
          290,
          [
            ['Castle', 84],
            [String(C.miles), 116],
          ],
          { post: 206 },
        );
        a += HUD.timedPill(t, 960, 850, `${C.miles} miles ≈ ${C.km} km`, tKm + 0.5, {
          size: 60,
          tone: 'green',
        });
        s += `<g opacity="${kA.toFixed(3)}">${a}</g>`;
      }
      s += HUD.banner(t, 0.1, 'Your go, with me', { size: 72, y: 240, out: tCas - 0.1 });
      if (kB > 0) {
        const px = 1700 / 104, // pixels for one kilometre
          k = (km) => km * px;
        let a = Rd.bar(t, 'km', k(R.km), t90, `${R.km} km`);
        a += Rd.bar(
          t,
          'miles',
          k(R.other.km),
          tM2 + 0.6,
          `${R.other.miles} miles = ${R.other.km} km`,
        );
        a += Rd.card(1);
        a += line(
          tNext,
          112,
          `Which is further:  ${R.km} km  or  ${R.other.miles} miles?`,
          W.INK,
          62,
        );
        a += line(tUnits, 196, 'Different units: change one of them.', W.INK2, 50);
        a += line(tD2, 292, `${R.other.miles} ÷ 5 = ${R.other.groups}`, W.SKY_D, 66);
        a += ink(t, tM2, 660, 292, `${R.other.groups} × 8 = ${R.other.km} km`, J(66, W.BRASS_D));
        a += line(tBoth, 398, 'Both in km:', W.INK2, 50);
        a += ink(t, tMore, 450, 400, `${R.other.km} km > ${R.km} km`, J(66, W.GREEN_D));
        if (t > tMore) {
          const u = W.fadeIn(t, tMore, 0.4);
          a += `<path d="M ${Rd.X0 + k(R.km)} 566 V 780" stroke="#FFE08A" stroke-width="8" stroke-dasharray="16 10" opacity="${u.toFixed(3)}"/>`;
        }
        a += HUD.timedPill(t, 960, 850, `${R.other.miles} miles is further`, tFur, {
          size: 60,
          tone: 'green',
        });
        s += `<g opacity="${kB.toFixed(3)}">${a}</g>`;
      }
      s += Board.kid(t, 'layla', St.P('count', 'thinking', -20), {
        x: 1660,
        y: 940,
        h: 150,
        a: tUnits,
        out: tFur - 0.2,
      });
      return s;
    },
  });
})();
