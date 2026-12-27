// Scene 3: from the angle to the number. Year 8: 120/360 = 1/3 of 240 = 80. Year 9: 135/360 = 3/8 of 160 = 60.
// Year 9 has the greater proportion, Year 8 the greater number.
(() => {
  const W = Work;
  const { P, by, g, frac, ink } = St;
  const NAMES = ['beach', '', ''];
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tFull = S.said('A full circle'),
        t8 = S.said('In Year eight'),
        a120 = S.said('one hundred and twenty degrees'),
        tWhat = S.said('What fraction'),
        f1 = S.said('One hundred and twenty over'),
        s1 = S.said('Make it simpler'),
        th = S.said('One third'),
        tTot = S.said('Year eight has'),
        o1 = S.said('One third of'),
        r1 = S.said('is eighty'),
        t9 = S.said('Now Year nine'),
        a135 = S.said('one hundred and thirty-five degrees'),
        f2 = S.said('One hundred and thirty-five over'),
        e2 = S.said('is three eighths'),
        tTot9 = S.said('Year nine has one'),
        o8 = S.said('One eighth'),
        r20 = S.said('is twenty'),
        o3 = S.said('So three eighths'),
        r2 = S.said('is sixty'),
        tCmp = S.said('Now compare'),
        c1 = S.said('Year nine has the'),
        c2 = S.said('But Year eight has'),
        c3 = S.said('Eighty is more'),
        tBus = S.said('So Year eight gets'),
        tTh = S.said('Thank you');
      let s = Board.board(t);
      const big = W.fadeIn(t, tFull) * (1 - W.fadeIn(t, t8 - 0.1));
      s += g(
        big,
        `<circle cx="960" cy="480" r="300" fill="#E8F2FA" stroke="#0A1A30" stroke-width="7"/><path d="M 960 480 V 180" stroke="#0A1A30" stroke-width="7"/><path d="M 960 100 A 380 380 0 1 1 900 105" fill="none" stroke="${W.BRASS}" stroke-width="12" stroke-linecap="round"/>` +
          HUD.T(960, 520, '360°', { size: 130 }),
      );
      const row = (cy, c, title, a, deg, aDeg, quiet) =>
        g(
          W.fadeIn(t, a),
          Pie.chart({
            cx: 260,
            cy,
            r: 185,
            angles: c.angles,
            text: (i) => (i === 0 ? (t > aDeg ? [NAMES[0], `${deg}°`] : NAMES[0]) : ''),
            pull: (i) => (i === 0 ? 22 : 0),
            dim: (i) => i !== 0,
            size: 40,
          }) + HUD.T(520, cy - 140, title, { size: 52, anchor: 'start', fill: quiet }),
        );
      s += row(250, D.y8, 'Year 8', t8, 120, a120, W.INK);
      s += row(700, D.y9, 'Year 9', t9, 135, a135, W.INK);
      s += `<g opacity="${W.fadeIn(t, t9).toFixed(2)}"><path d="M 90 475 H 1240" stroke="${W.LINE}" stroke-width="5"/></g>`;
      s += HUD.timedPill(t, 860, 250, 'what fraction of 360°?', tWhat, {
        tone: 'brass',
        size: 50,
        out: f1 - 0.1,
      });
      // Year 8
      s += frac(t, f1, 610, 260, 120, 360, { size: 62 });
      s +=
        ink(t, s1, 710, 265, '=', { j: 1, size: 66 }) +
        frac(t, th, 800, 260, 1, 3, { size: 66, fill: W.GREEN_D });
      s += ink(t, tTot, 1000, 115, 'total: 240', { j: 1, size: 52, fill: W.BRASS_D });
      s += frac(t, o1, 560, 410, 1, 3, { size: 58 });
      s += ink(t, o1 + 0.3, 605, 412, 'of 240', { j: 1, size: 62 });
      s += ink(t, r1, 810, 412, '= 80 students', { j: 1, size: 62, fill: W.GREEN_D });
      // Year 9
      s += frac(t, f2, 610, 710, 135, 360, { size: 62 });
      s +=
        ink(t, e2, 710, 715, '=', { j: 1, size: 66 }) +
        frac(t, e2 + 0.2, 800, 710, 3, 8, { size: 66, fill: W.GREEN_D });
      s += ink(t, tTot9, 1000, 565, 'total: 160', { j: 1, size: 52, fill: W.BRASS_D });
      s +=
        frac(t, o8, 1010, 710, 1, 8, { size: 50 }) +
        ink(t, r20, 1055, 712, '→ 20', { j: 1, size: 54 });
      s += frac(t, o3, 560, 865, 3, 8, { size: 58 });
      s += ink(t, o3 + 0.3, 605, 867, 'of 160', { j: 1, size: 62 });
      s += ink(t, r2, 810, 867, '= 60 students', { j: 1, size: 62, fill: W.GREEN_D });
      const pill = (a, out, y, txt, tone, size = 46) =>
        HUD.timedPill(t, 1560, y, txt, a, { tone, size, out });
      s += pill(tCmp, null, 90, 'Compare', 'dark', 58);
      s += pill(c1, null, 215, 'proportion: Year 9', 'brass', 52);
      s += pill(c2, null, 335, 'number: Year 8', 'green', 56);
      s += pill(c3, tBus - 0.1, 450, '80 > 60', 'plain', 60);
      const go = W.fadeIn(t, tBus);
      s += g(
        go * (1 - W.fadeIn(t, tTh - 0.1)),
        Draw.bus(1560, 650, 0.72, 6, '#F2B84B', 0) +
          HUD.pill(1560, 710, 'big bus: Year 8', 1, { ...HUD.tones.green, size: 48 }),
      );
      s += g(W.fadeIn(t, tTh), Draw.pizza(1500, 560, 120, { cut: 1 }));
      s += Board.kid(
        t,
        'mohamed',
        by(t, [
          [0, P('stand', 'thinking', -15)],
          [tBus, P('cheer', 'happy', -10)],
        ]),
        {
          x: 1420,
          a: tCmp,
          h: 210,
        },
      );
      s += Board.kid(t, 'hana', P('point', 'happy', -15), { x: 1740, a: 0.5, h: 230, out: null });
      return s;
    },
  });
})();
