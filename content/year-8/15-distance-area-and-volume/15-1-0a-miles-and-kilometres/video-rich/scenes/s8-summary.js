// Scene 8, summary: one group, read both ways, and the same unit to compare. Then Seaview: lunch is
// finished, the next cafe is 5 miles away, and Omar knows that one: 8 km.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Rd;
  const { cafe: Cf } = D;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tFive = S.said('Five miles is about'),
        tG = S.said('That is one group'),
        tM = S.said('Miles go in'),
        tK = S.said('Kilometres go in'),
        tC = S.said('And to compare'),
        tRem = S.said('Remember'),
        tSea = S.said('At last'),
        tLunch = S.said('But lunch is'),
        tCafe = S.said('The next café'),
        tKnow = S.said('Omar knows'),
        t8 = S.said('Eight kilometres.', tKnow),
        tNext = S.said('Next time');
      const SW = tSea - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Rd.land(t) + Rd.road(Rd.ROAD.y, Rd.ROAD.h);
        s += Rd.piece(t, 'miles', Rd.X0, 1700, tFive, '5 miles', { size: 60 });
        s += Rd.piece(t, 'km', Rd.X0, 1700, tFive + 1, '8 km', { size: 60 });
        s += Rd.box(Rd.X0, 1700, W.fadeIn(t, tG));
        s += HUD.timedPill(t, 960, 846, 'one group', tG, { size: 52, tone: 'brass' });
        s += Rd.card(1, 60, 1800, 430);
        const L = (a, x, y, text, col, size) =>
          ink(t, a, x, y, text, { anchor: 'middle', ...J(size, col) });
        s += L(0.8, 960, 112, 'A mile is longer than a kilometre.', W.INK2, 56);
        s += L(tFive, 960, 212, '5 miles ≈ 8 km', W.RED_D, 100);
        s +=
          L(tM, 510, 308, 'miles: groups of 5', W.SKY_D, 66) +
          L(tK, 1410, 308, 'km: groups of 8', W.BRASS_D, 66);
        s += ink(t, tC, 960, 408, 'To compare: the same unit first', {
          anchor: 'middle',
          ...J(60, W.GREEN_D),
          out: tRem - 0.2,
        });
        s += L(tRem, 960, 408, 'Same road, more kilometres!', W.GREEN_D, 72);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      const go = K.ease.out(K.prog(t, SW, 2.4));
      let a = Rd.land(t, { sea: true, horizon: 430 }) + Rd.road(620, 130);
      a += Rd.coach(t, -900 + 1000 * go, 730, 800, { turn: go * 1400 });
      a += `<g opacity="${W.fadeIn(t, tCafe - 0.2, 0.5).toFixed(3)}">${Rd.sign(
        1330,
        250,
        470,
        330,
        [
          ['Café', 100],
          [`${Cf.miles} miles`, 100],
        ],
        { post: 230 },
      )}</g>`;
      const K1 = (id, pose, x) => Board.kid(t, id, pose, { x, y: 942, h: 230, a: tSea + 0.4 });
      a += K1(
        'rehab',
        by(t, [
          [0, P('stand', 'happy', 20)],
          [tLunch, P('stand', 'worried', 25)],
          [t8, P('stand', 'laughing', 25)],
        ]),
        560,
      );
      a += K1(
        'omar',
        by(t, [
          [0, P('celebrate', 'excited', 15)],
          [tLunch, P('oops', 'worried', 15)],
          [tCafe, P('think', 'thinking', 30)],
          [tKnow, P('thumbsUp', 'smug', 15)],
        ]),
        860,
      );
      a += K1(
        'layla',
        by(t, [
          [0, P('stand', 'happy', -20)],
          [tCafe, P('point', 'explaining', 25)],
          [t8, P('stand', 'laughing', -20)],
        ]),
        1160,
      );
      a += HUD.timedPill(t, 700, 110, 'Seaview!', tSea, {
        size: 66,
        tone: 'dark',
        out: tNext - 0.2,
      });
      a += HUD.timedPill(t, 700, 220, 'Lunch: finished', tLunch, {
        size: 54,
        tone: 'red',
        out: tKnow - 0.2,
      });
      a += HUD.timedPill(t, 860, 560, `${Cf.km} km!`, t8, { size: 66, tone: 'plain' });
      a += HUD.timedPill(t, 760, 110, 'Next time: a giant shape, and its area', tNext, {
        size: 58,
        tone: 'dark',
      });
      return s + `<g opacity="${k.toFixed(3)}">${a}</g>`;
    },
  });
})();
