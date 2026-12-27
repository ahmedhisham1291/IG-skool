// Scene 6, your turn [4 marks]: club P has 180 members and a padel sector of 140 degrees, club Q 270 and 100.
// (A) P has the greater proportion; (B) P has 70 padel players, Q has 75.
(() => {
  const W = Work;
  const { P, by, g, frac, ink } = St;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tP = S.said('Club P has'),
        aP = S.said('one hundred and forty degrees'),
        tQ = S.said('Club Q has'),
        aQ = S.said('one hundred degrees'),
        qA = S.said('Part A'),
        qB = S.said('Part B'),
        tShow = S.said('Show your'),
        tPause = S.said('Pause the video'),
        tR = S.said('Ready'),
        rA = S.said('Part A', tR),
        cmp = S.said('One hundred and forty is more', tR),
        a1 = S.said('So it is club', tR),
        rB = S.said('Part B', tR),
        p1 = S.said('One hundred and forty over', tR),
        p2 = S.said('times one hundred', tR),
        p3 = S.said('is seventy players', tR),
        q1 = S.said('One hundred over', tR),
        q2 = S.said('times two hundred', tR),
        q3 = S.said('is seventy-five players', tR),
        a2 = S.said('So club Q', tR),
        tDif = S.said('Different questions', tR);
      let s = Board.board(t);
      s += HUD.timedPill(t, 960, 200, 'Your turn', 0.6, { tone: 'dark', size: 90, out: tP - 0.3 });
      const club = (cx, name, c, a, deg, aDeg) =>
        g(
          W.fadeIn(t, a),
          HUD.T(cx, 100, name, { size: 56 }) +
            HUD.T(cx, 160, `${c.total} members`, {
              size: 42,
              fam: 'Inter',
              weight: 500,
              fill: W.BRASS_D,
            }) +
            Pie.chart({
              cx,
              cy: 410,
              r: 200,
              angles: c.angles,
              cols: ['#8EC5EE', '#E8EEF5'],
              text: (i) => (i ? 'other' : t > aDeg ? ['padel', `${deg}°`] : 'padel'),
              pull: (i) => (i ? 0 : 20),
              size: 42,
            }),
        );
      s += club(290, 'Club P', D.p, tP, 140, aP);
      s += club(780, 'Club Q', D.q, tQ, 100, aQ);
      s += g(W.fadeIn(t, tP), Draw.padel(230, 770, 0.62, -18) + Draw.padel(790, 770, 0.62, 14));
      const card = (y, h, a, n, l1, l2, marks, on) =>
        g(
          W.fadeIn(t, a),
          `<rect x="1070" y="${y}" width="780" height="${h}" rx="24" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS_D : W.LINE}" stroke-width="5"/>` +
            HUD.T(1122, y + 72, n, { size: 62, fill: W.BRASS_D }) +
            HUD.T(1170, y + 66, l1, { size: 38, fam: 'Inter', weight: 500, anchor: 'start' }) +
            HUD.T(1170, y + 116, l2, { size: 38, fam: 'Inter', weight: 500, anchor: 'start' }) +
            HUD.T(1826, y + h - 24, marks, {
              size: 34,
              fam: 'Inter',
              weight: 500,
              fill: W.INK2,
              anchor: 'end',
            }),
        );
      s += card(
        50,
        262,
        qA,
        'A',
        'Which club has the greater',
        'proportion of padel players?',
        '[1]',
        t > rA && t < rB,
      );
      s += card(
        330,
        600,
        qB,
        'B',
        'Which club has more padel players?',
        t > tShow ? 'Show your working.' : '',
        '[3]',
        t > rB,
      );
      s += HUD.timedPill(t, 1430, 240, '140° > 100°', cmp, {
        tone: 'sky',
        size: 54,
        out: a1 - 0.1,
      });
      s += HUD.timedPill(t, 1430, 240, 'club P', a1, { tone: 'green', size: 60 });
      const line = (y, name, deg, tot, n, t1, t2, t3) =>
        ink(t, t1 - 0.8, 1096, y + 4, name, { j: 1, size: 54 }) +
        frac(t, t1, 1230, y, deg, 360, { size: 54 }) +
        ink(t, t2, 1310, y + 4, `× ${tot}`, { j: 1, size: 58 }) +
        ink(t, t3, 1500, y + 4, `= ${n} players`, { j: 1, size: 58, fill: W.GREEN_D });
      s += line(560, 'P:', 140, 180, 70, p1, p2, p3);
      s += line(710, 'Q:', 100, 270, 75, q1, q2, q3);
      s += HUD.timedPill(t, 1390, 850, 'club Q has more players', a2, { tone: 'green', size: 50 });
      s += HUD.timedPill(t, 535, 690, 'different questions, different answers', tDif, {
        tone: 'brass',
        size: 44,
      });
      s += `<g transform="translate(535 760) scale(0.7)">${HUD.pauseCard(t, tPause + 0.5, tR - tPause - 1.1, 0, 0)}</g>`;
      s += Board.kid(t, 'mohamed', by(t, [[0, P('wave', 'happy', 0)]]), {
        x: 960,
        a: 0.4,
        out: tP - 0.3,
        h: 480,
      });
      return s;
    },
  });
})();
