// Scene 5, two common mistakes on the road. One: 65 miles x 5/8, about 41 km: smaller than 65, so
// it stops far short of Seaview; miles to km is x 8/5 = 104. Two: 100 km against 80 miles judged
// by the numbers alone; 80 miles is 128 km. Bars to one scale.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Rd;
  const { sign: Sg, wrong: Wr, mixed: Mx } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tMul = S.said('He multiplies'),
        t41 = S.said('and gets about'),
        tChk = S.said('Check the size'),
        tSmall = S.said('and forty-one is smaller'),
        tUsed = S.said('He used the rule'),
        tRight = S.said('For miles to kilometres'),
        t104 = S.said('One hundred and four'),
        m2 = S.said('Mistake two'),
        tSays = S.said('Omar says one'),
        tBec = S.said('because one hundred'),
        tBut = S.said('But the units'),
        t128 = S.said('Eighty miles is'),
        tFur = S.said('So eighty miles'),
        tNever = S.said('Never compare');
      let s = Rd.land(t) + Rd.road(Rd.ROAD.y, Rd.ROAD.h);
      const kA = 1 - W.fadeIn(t, m2 - 0.4, 0.3),
        kB = W.fadeIn(t, m2, 0.4);
      const line = (a, y, text, col = W.INK, size = 60) => ink(t, a, 120, y, text, J(size, col));
      if (kA > 0) {
        const px = 1700 / Sg.km;
        let a = Rd.bar(t, 'miles', Sg.km * px, 0.3, `${Sg.miles} miles`);
        const gone = 1 - W.fadeIn(t, t104 - 0.2, 0.3);
        a += `<g opacity="${gone.toFixed(3)}">${Rd.bar(t, 'km', Wr.km * px, t41, `${Wr.said} km?`, { fill: '#B23434' })}</g>`;
        a += Rd.bar(t, 'km', Sg.km * px, t104, `${Sg.km} km`);
        a += Rd.card(1, 60, 1190);
        a += line(0.2, 108, 'Mistake 1: the wrong rule', W.INK, 58);
        a +=
          line(tMul, 196, `✗  ${Sg.miles} ×`, W.RED_D) +
          Rd.frac(t, tMul, 400, 176, 5, 8, 46, W.RED_D);
        a += ink(t, t41, 450, 196, `≈ ${Wr.said} km`, J(60, W.RED_D));
        a += line(tChk, 292, 'Miles into km: must be bigger.', W.INK2, 44);
        a += ink(t, tSmall, 790, 292, `${Wr.said} < ${Sg.miles}  ✗`, J(50, W.RED_D));
        a += ink(t, tUsed, 700, 196, 'rule for km → miles', J(42, W.RED_D));
        a +=
          line(tRight, 402, `✓  ${Sg.miles} ×`, W.GREEN_D) +
          Rd.frac(t, tRight + 1, 400, 382, 8, 5, 46, W.GREEN_D);
        a += ink(t, t104, 450, 402, `= ${Sg.km} km`, J(66, W.GREEN_D));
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
        a += Board.kid(
          t,
          'omar',
          by(t, [
            [0, P('stand', 'smug', 20)],
            [tSmall, P('oops', 'oops', 20)],
          ]),
          { x: 300, y: 940, h: 150, a: 0.3, out: tRight },
        );
        s += `<g opacity="${kA.toFixed(3)}">${a}</g>`;
      }
      if (kB > 0) {
        const px = 1700 / 136;
        let a = Rd.bar(t, 'km', Mx.km * px, tSays, `${Mx.km} km`);
        a += Rd.bar(
          t,
          'miles',
          Mx.other.km * px,
          t128,
          `${Mx.other.miles} miles = ${Mx.other.km} km`,
        );
        a += Rd.card(1);
        a += line(m2, 108, 'Mistake 2: comparing different units', W.INK, 58);
        a += line(
          tSays,
          200,
          `✗  ${Mx.km} km is further than ${Mx.other.miles} miles,`,
          W.RED_D,
          52,
        );
        a += ink(t, tBec, 1080, 200, `because ${Mx.km} > ${Mx.other.miles}`, J(52, W.RED_D));
        a += line(tBut, 290, 'The units are different.', W.INK2, 48);
        a += line(t128, 396, `✓  ${Mx.other.miles} miles = ${Mx.other.km} km`, W.GREEN_D, 62);
        a += ink(t, tFur, 900, 396, `so ${Mx.other.miles} miles is further`, J(62, W.GREEN_D));
        a += HUD.timedPill(t, 960, 850, 'Same unit first. Then compare.', tNever, {
          size: 60,
          tone: 'dark',
        });
        a += Board.kid(t, 'omar', P('armsFolded', 'smug', 20), {
          x: 1700,
          y: 940,
          h: 150,
          a: tSays,
          out: tBut,
        });
        s += `<g opacity="${kB.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
