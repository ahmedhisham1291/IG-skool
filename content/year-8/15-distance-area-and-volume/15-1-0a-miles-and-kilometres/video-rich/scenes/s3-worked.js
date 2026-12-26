// Scene 3, worked examples on the road. The sign: 65 miles is 13 groups of 5 miles, each 8 km:
// 13 x 8 = 104 km. The way home: 120 km is 15 groups of 8 km, each 5 miles: 15 x 5 = 75 miles.
// The coach moves along as the groups are counted; a size check after each answer.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Rd;
  const { sign: Sg, home: Hm } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tQ = S.said('Sixty-five miles. How'),
        tG = S.said('Start with miles'),
        tDiv = S.said('Sixty-five divided'),
        tEach = S.said('Each group of five'),
        tMul = S.said('Thirteen times eight'),
        tSo = S.said('So Seaview is'),
        tChk = S.said('Check the size'),
        tChk2 = S.said('One hundred and four is bigger'),
        tWay = S.said('Now the other way'),
        tMap = S.said("Rehab's map"),
        tHow = S.said('How many miles?'),
        tG2 = S.said('Start with kilometres'),
        tDiv2 = S.said('One hundred and twenty divided'),
        tEach2 = S.said('Each group of eight'),
        tMul2 = S.said('Fifteen times five'),
        tChk3 = S.said('Check: seventy-five');
      const second = t > tWay - 0.2;
      let s = Rd.land(t) + Rd.road(Rd.ROAD.y, Rd.ROAD.h);
      const kA = 1 - W.fadeIn(t, tWay - 0.5, 0.3),
        kB = W.fadeIn(t, tWay, 0.4);
      const flow = (at, n, px, step) =>
        Rd.coach(t, Rd.X0 + (n * px - 210) * K.ease.io(K.prog(t, at, n * step)), 556, 190, {
          turn: t < at + n * step && t > at ? t * 400 : 0,
        });
      const line = (a, y, text, col = W.INK, size = 62) => ink(t, a, 120, y, text, J(size, col));
      if (!second) {
        const px = 1700 / Sg.groups,
          step = 0.17;
        let a = Rd.groups(t, 'miles', Sg.groups, px, {
          at: tDiv,
          step,
          label: () => '5 miles',
          size: 32,
        });
        a += Rd.groups(t, 'km', Sg.groups, px, {
          at: tEach + 0.8,
          step: 0.1,
          label: () => '8 km',
          size: 42,
        });
        a += Rd.card(1, 60, 1190);
        a += line(0.2, 110, `Seaview: ${Sg.miles} miles.  How many km?`, W.INK, 60);
        a += line(tG, 185, 'miles, so groups of 5', W.INK2, 46);
        a += line(tDiv, 268, `${Sg.miles} ÷ 5 = ${Sg.groups} groups`, W.SKY_D);
        a += line(tMul, 348, `${Sg.groups} × 8 = ${Sg.km} km`, W.BRASS_D);
        a += line(tChk, 424, 'Check: km must be bigger.', W.INK2, 44);
        a += ink(t, tChk2, 720, 424, `${Sg.km} > ${Sg.miles}  ✓`, J(50, W.GREEN_D));
        a += Rd.sign(
          1420,
          60,
          390,
          290,
          [
            ['Seaview', 84],
            [String(Sg.miles), 116],
          ],
          { post: 206 },
        );
        a += flow(tDiv, Sg.groups, px, step);
        a += HUD.timedPill(t, 960, 850, `About ${Sg.km} km to Seaview`, tSo, {
          size: 60,
          tone: 'green',
        });
        if (t > tQ && t < tDiv)
          a += Board.kid(t, 'omar', P('think', 'puzzled', 20), {
            x: 960,
            y: 940,
            h: 150,
            a: tQ,
            out: tDiv - 0.2,
          });
        s += `<g opacity="${kA.toFixed(3)}">${a}</g>`;
      }
      if (kB > 0) {
        const px = 1700 / Hm.groups,
          step = 0.16;
        let a = Rd.groups(t, 'km', Hm.groups, px, {
          at: tDiv2,
          step,
          label: () => '8 km',
          size: 38,
        });
        a += Rd.groups(t, 'miles', Hm.groups, px, {
          at: tEach2 + 0.8,
          step: 0.09,
          label: () => '5 mi',
          size: 40,
        });
        a += flow(tDiv2, Hm.groups, px, step);
        a += Rd.card(1, 60, 1190);
        a += line(tMap, 110, `Home: ${Hm.km} km.  How many miles?`, W.INK, 60);
        a += line(tG2, 185, 'km, so groups of 8', W.INK2, 46);
        a += line(tDiv2, 268, `${Hm.km} ÷ 8 = ${Hm.groups} groups`, W.BRASS_D);
        a += line(tMul2, 348, `${Hm.groups} × 5 = ${Hm.miles} miles`, W.SKY_D);
        a += line(tChk3, 424, 'Check: miles must be smaller.', W.INK2, 44);
        a += ink(t, tChk3 + 0.8, 790, 424, `${Hm.miles} < ${Hm.km}  ✓`, J(50, W.GREEN_D));
        a += Rd.phone(1400, 34, 410, 420, 'Home', `${Hm.km} km`);
        a += HUD.timedPill(t, 960, 850, `About ${Hm.miles} miles home`, tMul2 + 1.6, {
          size: 60,
          tone: 'green',
        });
        a += Board.kid(t, 'rehab', P('present', 'happy', 20), {
          x: 960,
          y: 940,
          h: 150,
          a: tMap,
          out: tHow + 1.4,
        });
        s += `<g opacity="${kB.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
