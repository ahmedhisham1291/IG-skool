// Scene 6, the mistake on the same road: Omar uses groups of 8 for miles and gets about 41 km, a
// bar that stops far too early. Miles go in groups of 5: 13 groups, 104 km.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Rd;
  const { sign: Sg, wrong: Wr } = D;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tTry = S.said('Omar tries'),
        tDiv = S.said('He divides'),
        tMul = S.said('and multiplies by five'),
        t41 = S.said('He gets about'),
        tRoad = S.said('Look at the road'),
        tNeed = S.said('Kilometres are shorter'),
        tLess = S.said('Forty-one is less'),
        tWrong = S.said('So something'),
        tDid = S.said('He made groups'),
        tBut = S.said('But eight is'),
        tM5 = S.said('Miles go in'),
        t13 = S.said('Thirteen groups'),
        t104 = S.said('One hundred and four'),
        tAlw = S.said('So always look'),
        tTells = S.said('It tells you');
      const px = 1700 / Sg.groups;
      let s = Rd.land(t) + Rd.road(Rd.ROAD.y, Rd.ROAD.h);
      for (let i = 0; i < Sg.groups; i++) {
        const x = Rd.X0 + i * px;
        s += t < tM5 ? '' : Rd.piece(t, 'miles', x, px, tM5 + i * 0.05, '5', { size: 60 });
        s += Rd.piece(t, 'km', x, px, t13 + i * 0.1, '8', { size: 60 });
      }
      if (t < tM5 + 0.8)
        s =
          Rd.land(t) +
          Rd.road(Rd.ROAD.y, Rd.ROAD.h) +
          Rd.piece(t, 'miles', Rd.X0, 1700, tTry, `${Sg.miles} miles`, { size: 60 });
      const kw = 1 - W.fadeIn(t, tM5, 0.3);
      if (kw > 0)
        s += `<g opacity="${kw.toFixed(3)}">${Rd.piece(t, 'km', Rd.X0, (Wr.said / Sg.km) * 1700, t41, `about ${Wr.said} km?`, { size: 54, fill: '#F3B4B0' })}</g>`;
      const kg = W.fadeIn(t, tLess) * kw;
      const xe = Rd.X0 + (Wr.said / Sg.km) * 1700;
      s += `<g opacity="${kg.toFixed(3)}"><path d="M ${xe + 16} ${Rd.LANE.km + 42} H 1796" stroke="#FF8585" stroke-width="10" stroke-dasharray="26 18"/>${HUD.pill((xe + 1810) / 2, Rd.LANE.km + 42, 'too short', 1, { size: 50, bg: '#FDE3E1', border: '#C23B3B', fill: '#9E2B2B', sw: 3 })}</g>`;
      s += Rd.names(t, 0.3);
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
      const L = (a, y, text, col = W.INK, size = 62, out, x = 120) =>
        ink(t, a, x, y, text, { ...J(size, col), out });
      const o1 = tDid - 0.2,
        o2 = tAlw - 0.2;
      s += L(0.2, 112, 'Mistake: the wrong group', W.INK2, 54, tAlw - 0.2);
      s +=
        L(tDiv, 206, `✗  ${Sg.miles} ÷ 8`, W.RED_D, 70, tM5 - 0.1) +
        L(tMul, 206, 'then × 5', W.RED_D, 70, tM5 - 0.1, 440);
      s += L(t41, 206, `≈ ${Wr.said} km`, W.RED_D, 70, tM5 - 0.1, 830);
      s += L(tNeed, 300, `km are shorter: we need more than ${Sg.miles}`, W.INK2, 50, o1);
      s += L(tWrong, 385, 'Something is wrong.', W.RED_D, 58, o1);
      s += L(tDid, 300, 'groups of 8: for kilometres', W.BRASS_D, 58, tM5 - 0.1);
      s += L(tBut + 1.6, 385, 'the sign: miles', W.SKY_D, 58, tM5 - 0.1);
      s += L(tM5, 210, '✓  miles: groups of 5', W.SKY_D, 66, o2);
      s += L(t13, 300, `${Sg.groups} groups × 8`, W.BRASS_D, 66, o2);
      s += L(t104, 394, `= ${Sg.km} km`, W.GREEN_D, 80, o2);
      s += L(tAlw, 170, 'Look at the unit first.', W.RED_D, 86);
      s +=
        L(tTells, 280, 'miles: groups of 5', W.SKY_D, 68) +
        L(tTells + 0.6, 380, 'km: groups of 8', W.BRASS_D, 68);
      s += Board.kid(t, 'omar', P('oops', 'oops', -20), {
        x: 1700,
        y: 942,
        h: 150,
        a: t41,
        out: tM5,
      });
      s += HUD.timedPill(t, 960, 850, `Seaview: about ${Sg.km} km`, t104 + 0.6, {
        size: 64,
        tone: 'green',
      });
      return s;
    },
  });
})();
