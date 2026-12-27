// Scene 1, hook: the school trip. Mohamed must order one big and one small bus for the beach. Nadeen says
// Year 9, because its beach sector is bigger. Hana thinks about pizza.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const NAMES = ['beach', 'museum', 'lake'];
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tVote = S.said('Everybody votes'),
        pl = [S.said('The beach'), S.said('the museum'), S.said('or the lake')],
        tMo = S.said('Mohamed has'),
        b8 = S.said('One bus for'),
        b9 = S.said('and one for'),
        tBig = S.said('One bus is'),
        tSm = S.said('and one is'),
        tLook = S.said('He looks at'),
        tNa = S.said('Nadeen points'),
        tPiece = S.said('Look their'),
        tGive = S.said('So give'),
        tRight = S.said('It looks right'),
        tBut = S.said('But is it'),
        tHa = S.said('Hana is'),
        tSave = S.said('And pizza is');
      let s = Board.board(t);
      s += `<rect x="42" y="26" width="1836" height="700" fill="#EAF2F8"/><rect x="42" y="726" width="1836" height="216" fill="#C9D3DF"/><path d="M 42 830 H 1878" stroke="#FFFFFF" stroke-width="8" stroke-dasharray="60 40"/>`;
      const early = 1 - W.fadeIn(t, tMo - 0.1);
      s += HUD.timedPill(t, 960, 120, 'School trip!', 0.7, {
        tone: 'dark',
        size: 78,
        out: tMo - 0.1,
      });
      s += HUD.timedPill(t, 960, 270, 'everybody votes', tVote, {
        tone: 'brass',
        size: 56,
        out: tMo - 0.1,
      });
      NAMES.forEach((n, i) => {
        const k = K.pop(t, pl[i], 0.4);
        if (k > 0)
          s += g(
            early,
            Draw.place(
              500 + i * 460,
              510,
              k,
              `<circle r="130" fill="${Pie.COLS[i]}" stroke="#0A1A30" stroke-width="6"/>${HUD.T(0, 20, n, { size: 58 })}`,
            ),
          );
      });
      // the two buses
      const drive = (a) => (1 - K.ease.out(K.prog(t, a, 1.2))) * -900;
      if (t > b8) s += Draw.bus(490 + drive(b8), 880, 1, 6, '#F2B84B', t < b8 + 1.2 ? t : 0);
      if (t > b9) s += Draw.bus(1060 + drive(b9), 880, 0.82, 3, '#E58A5B', t < b9 + 1.2 ? t : 0);
      s += HUD.timedPill(t, 490, 560, 'big', tBig, { tone: 'dark', size: 56, out: tLook - 0.1 });
      s += HUD.timedPill(t, 1060, 590, 'small', tSm, { tone: 'dark', size: 56, out: tLook - 0.1 });
      // the two charts
      const hot = (yr) => (i) => (i === 0 ? 26 * W.fadeIn(t, yr === 9 ? tPiece : 99) : 0);
      const pie = (cx, c, title, yr, a) =>
        g(
          W.fadeIn(t, a),
          HUD.T(cx, 92, title, { size: 54 }) +
            Pie.chart({
              cx,
              cy: 320,
              r: 195,
              angles: c.angles,
              text: (i) => NAMES[i],
              pull: hot(yr),
              size: 38,
            }),
        );
      s += pie(490, D.y8, 'Year 8', 8, tLook);
      s += pie(1060, D.y9, 'Year 9', 9, tLook + 0.4);
      s += HUD.timedPill(t, 1560, 120, 'a bigger piece!', tPiece, {
        tone: 'brass',
        size: 54,
        out: tGive - 0.1,
      });
      s += HUD.timedPill(t, 1560, 120, 'big bus for Year 9!', tGive, {
        tone: 'red',
        size: 54,
        out: tRight - 0.1,
      });
      s += HUD.timedPill(t, 1560, 120, 'It looks right …', tRight, {
        tone: 'plain',
        size: 54,
        out: tBut - 0.1,
      });
      s += HUD.timedPill(t, 1560, 120, 'But is it?', tBut, {
        tone: 'dark',
        size: 64,
        out: tHa - 0.1,
      });
      const th = W.fadeIn(t, tHa);
      s += g(
        th,
        `<ellipse cx="1590" cy="190" rx="180" ry="140" fill="#FFFFFF" stroke="#0F2542" stroke-width="6"/><circle cx="1690" cy="366" r="22" fill="#FFFFFF" stroke="#0F2542" stroke-width="6"/><circle cx="1722" cy="418" r="13" fill="#FFFFFF" stroke="#0F2542" stroke-width="6"/>` +
          Draw.pizza(1590, 190, 105 + 6 * Math.sin(t * 3) * W.fadeIn(t, tSave), { cut: 1 }),
      );
      const kid = (id, x, a, list) => Board.kid(t, id, by(t, list), { x, a, h: 420, y: 930 });
      s += kid('mohamed', 1570, tMo, [
        [0, P('think', 'thinking', -10)],
        [tGive, P('stand', 'happy', 15)],
        [tBut, P('think', 'puzzled', 10)],
      ]);
      s += kid('nadeen', 1360, tNa, [
        [0, P('point', 'happy', -20)],
        [tBut, P('stand', 'puzzled', -10)],
      ]);
      s += kid('hana', 1770, tHa, [
        [0, P('stand', 'thinking', -10)],
        [tSave, P('stand', 'happy', -10)],
      ]);
      return s;
    },
  });
})();
