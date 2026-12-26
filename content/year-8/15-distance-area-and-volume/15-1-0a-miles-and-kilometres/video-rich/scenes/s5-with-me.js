// Scene 5, with me: 12 miles is 2 2/5 groups, 16 + 3 1/5 = 19 1/5 km (19.2 km); then 90 km or 60
// miles: 60 divides by 5, 90 does not divide by 8, so change the miles: 96 km.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Rd;
  const { castle: Ca, cm, race: Ra } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tC = S.said('A castle is'),
        tHave = S.said('We have miles'),
        t5 = S.said('Five.'),
        tDiv = S.said('Twelve divided'),
        tTwo = S.said('Two full groups, and'),
        tWorth = S.said('Now, what is each'),
        t8 = S.said('Eight kilometres.'),
        tF16 = S.said('Two full groups are'),
        tFif = S.said('Two fifths of eight'),
        tAll = S.said('Altogether'),
        tDec = S.said('As a decimal'),
        n2 = S.said('One more'),
        tWh = S.said('Which is further'),
        tCan = S.said('Can we compare'),
        tNo = S.said('No. The units'),
        tOne = S.said('We must change'),
        tEas = S.said('Which one is easier'),
        t90 = S.said('Ninety does not'),
        t60 = S.said('But sixty divides'),
        tSo = S.said('So change the'),
        t12 = S.said('Sixty divided'),
        t96 = S.said('Twelve times'),
        tBoth = S.said('Now both'),
        tMore = S.said('Ninety-six is more'),
        tEnd = S.said('So sixty miles is');
      const kA = 1 - W.fadeIn(t, n2 + 0.2, 0.3),
        kB = W.fadeIn(t, n2 + 0.5, 0.4);
      let s = Rd.land(t) + Rd.road(Rd.ROAD.y, Rd.ROAD.h);
      const L = (a, y, text, col = W.INK, size = 62, out, x = 120) =>
        ink(t, a, x, y, text, { ...J(size, col), out });
      if (kA > 0) {
        const px = 1700 / Ca.groups,
          part = px * (cm.n / 5);
        let g = '';
        for (let i = 0; i < cm.whole; i++) {
          g += Rd.piece(t, 'miles', Rd.X0 + i * px, px, tTwo + i * 0.5, '5 miles', { size: 58 });
          g += Rd.piece(t, 'km', Rd.X0 + i * px, px, t8 + i * 0.4, '8 km', { size: 58 });
        }
        g += Rd.piece(t, 'miles', Rd.X0 + 2 * px, part, tTwo + 1.4, `${cm.n} miles`, { size: 52 });
        const xk = Rd.X0 + 2 * px;
        g += Rd.piece(t, 'km', xk, part, tFif, '', {});
        g += Rd.math(
          t,
          tFif + 0.9,
          xk + 52,
          Rd.LANE.km + 58,
          [String(cm.plus), [cm.over, 5], ' km'],
          52,
          '#0A1A30',
        );
        g += Rd.names(t, 0.3);
        const kp = W.fadeIn(t, tTwo + 1.6);
        if (kp > 0)
          g += Rd.math(t, tTwo + 1.6, xk + 4, 850, [[cm.n, 5], ' of a group'], 52, '#FFE08A');
        g += Rd.card(1, 60, 1190, 400);
        g += L(tC, 112, `Castle: ${Ca.miles} miles.  How many km?`, W.INK, 58);
        g += L(tHave, 196, 'We have miles. Groups of …?', W.INK2, 50, t5 - 0.05);
        g += L(t5, 196, 'Miles: groups of 5', W.SKY_D, 54, tDiv - 0.1);
        g += Rd.math(
          t,
          tDiv,
          120,
          210,
          [`${Ca.miles} ÷ 5 = ${cm.whole}`, [cm.n, 5], ' groups'],
          68,
          W.SKY_D,
        );
        g += L(tWorth, 300, 'Each group is worth …?', W.INK2, 50, tF16 - 0.1);
        g += L(tF16, 300, `2 × 8 = ${cm.km} km`, W.BRASS_D, 60);
        g += Rd.math(
          t,
          tFif,
          590,
          300,
          [[cm.n, 5], ` of 8 = ${cm.plus}`, [cm.over, 5], ' km'],
          60,
          W.BRASS_D,
        );
        g += Rd.math(t, tAll, 120, 400, [`${cm.km + cm.plus}`, [cm.over, 5], ' km'], 84, W.GREEN_D);
        g += L(tDec, 400, `= ${Ca.km} km`, W.GREEN_D, 66, null, 520);
        g += Rd.sign(
          1420,
          60,
          390,
          290,
          [
            ['Castle', 84],
            [`${Ca.miles} miles`, 84],
          ],
          { post: 206 },
        );
        s += `<g opacity="${kA.toFixed(3)}">${g}</g>`;
      }
      if (kB > 0) {
        const u = 1700 / Ra.other.km; // pixels a kilometre
        let g = '';
        const px = 1700 / Ra.other.groups;
        for (let i = 0; i < Ra.other.groups; i++)
          g += Rd.piece(t, 'miles', Rd.X0 + i * px, px, t12 + i * 0.12, '5', { size: 56 });
        g += Rd.piece(t, 'km', Rd.X0, Ra.km * u, tBoth, `${Ra.km} km`, { size: 58 });
        g += HUD.timedPill(t, 960, 512, `${Ra.other.miles} miles ≈ ${Ra.other.km} km`, t96 + 1.6, {
          size: 52,
          tone: 'sky',
        });
        g += Rd.names(t, t12);
        g += `<rect x="${Rd.X0 + Ra.km * u + 4}" y="${Rd.LANE.km}" width="${(Ra.other.km - Ra.km) * u - 8}" height="${Rd.LANE.h}" rx="10" fill="none" stroke="#FFE08A" stroke-width="9" stroke-dasharray="18 10" opacity="${W.fadeIn(t, tMore).toFixed(3)}"/>`;
        g += Rd.card(1, 60, 1190, 400);
        g += L(tWh, 112, `Which is further, ${Ra.km} km or ${Ra.other.miles} miles?`, W.INK, 54);
        g += L(tCan, 200, 'Can we compare them now?', W.INK2, 52, tNo - 0.1);
        g += L(tNo, 200, 'No: different units.', W.RED_D, 58, tEas - 0.1);
        g += L(tOne, 285, 'Change one of them.', W.INK2, 54, tEas - 0.1);
        g += L(tEas, 200, 'Which one is easier to change?', W.INK2, 52, t12 - 0.1);
        g += L(t90, 288, `${Ra.km} ÷ 8:  not exact  ✗`, W.RED_D, 58, t12 - 0.1);
        g += L(t60, 372, `${Ra.other.miles} ÷ 5:  exact  ✓`, W.GREEN_D, 58, t12 - 0.1);
        g += L(tSo, 372, 'change the miles', W.GREEN_D, 52, t12 - 0.1, 760);
        g += L(t12, 210, `${Ra.other.miles} ÷ 5 = ${Ra.other.groups} groups`, W.SKY_D, 66);
        g += L(t96, 300, `${Ra.other.groups} × 8 = ${Ra.other.km} km`, W.BRASS_D, 66);
        g += L(tMore, 392, `${Ra.other.km} km > ${Ra.km} km`, W.GREEN_D, 70);
        g += Rd.sign(
          1330,
          70,
          230,
          250,
          [
            [`${Ra.km}`, 100],
            ['km', 66],
          ],
          { post: 236 },
        );
        g += Rd.sign(
          1600,
          70,
          230,
          250,
          [
            [`${Ra.other.miles}`, 100],
            ['miles', 66],
          ],
          { post: 236 },
        );
        g += HUD.timedPill(t, 960, 850, `${Ra.other.miles} miles is further`, tEnd, {
          size: 64,
          tone: 'green',
        });
        s += `<g opacity="${kB.toFixed(3)}">${g}</g>`;
      }
      return s;
    },
  });
})();
