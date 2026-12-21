// Scene 5, the common mistake: the same angle read as the same number. Fayoum is 90° in both
// pie charts. Hana: the same number want Fayoum. 90° is a quarter of each circle: a quarter of
// 240 is 60, a quarter of 160 is 40. Same angle, same fraction, not the same number.
(() => {
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's5',
    lines: [
      'Now the classic mistake.',
      'Look at Fayoum. Both pie charts have a ninety degree sector.',
      { text: 'Hana says: same sector, so the same number of students want Fayoum.', hold: 0.5 },
      'But ninety degrees is a quarter of each circle, and the circles stand for different totals.',
      'A quarter of two hundred and forty is sixty. A quarter of one hundred and sixty is forty.',
      { text: 'Same angle means the same fraction. Not the same number.', hold: 0.4 },
      { text: 'Mohamed, one. Hana, nil.', hold: 0.8 },
    ],
    draw(t, S) {
      const tLook = S.said('Look at Fayoum'),
        tHana = S.said('Hana says'),
        tBut = S.said('But ninety'),
        t60 = S.said('A quarter of two'),
        t40 = S.said('A quarter of one'),
        tSame = S.said('Same angle'),
        tScore = S.said('Mohamed, one');
      let s = Board.board(t, { label: 'Student council: school trip vote' });
      const quarter = (Y) => (i) => (i === 2 && t > tBut ? '¼' : `${Y.angles[i]}°`);
      s += PIE.legend(t, { a: -3, names: D.places, x: 600, y: 150, gap: 300 });
      s += PIE.pie(t, {
        cx: 520,
        cy: 460,
        r: 220,
        fs: 46,
        angles: D.y8.angles,
        at: { draw: -3, labels: -3 },
        labelText: quarter(D.y8),
        title: 'Year 8',
        total: '240 students',
        totalAt: -3,
        hl: { i: 2, a: tLook + 0.6, col: Work.BRASS_D },
      });
      s += PIE.pie(t, {
        cx: 1400,
        cy: 460,
        r: 220,
        fs: 46,
        angles: D.y9.angles,
        at: { draw: -3, labels: -3 },
        labelText: quarter(D.y9),
        title: 'Year 9',
        total: '160 students',
        totalAt: -3,
        hl: { i: 2, a: tLook + 0.6, col: Work.BRASS_D },
      });
      if (t > t60)
        s += `<g opacity="${Work.fadeIn(t, t60 + 0.6).toFixed(3)}">${HUD.T(600, 810, `Fayoum: ¼ × 240 = ${D.y8.counts[2]}`, { size: 50, fill: Work.GREEN_D })}</g>`;
      if (t > t40)
        s += `<g opacity="${Work.fadeIn(t, t40 + 0.6).toFixed(3)}">${HUD.T(1400, 810, `Fayoum: ¼ × 160 = ${D.y9.counts[2]}`, { size: 50, fill: Work.GREEN_D })}</g>`;
      s += HUD.timedPill(t, 960, 900, 'Same angle = same fraction, not the same number', tSame, {
        tone: 'brass',
        size: 36,
        out: tScore,
      });
      s += HUD.timedPill(t, 960, 900, 'Mohamed 1 – 0 Hana', tScore, { tone: 'dark', size: 48 });
      const hPose =
        t < tBut
          ? { ...Cast.pose('point'), face: 'smug', turn: -30 }
          : { ...Cast.pose('handsOnHips'), face: 'oops', turn: -25 };
      s += Board.kid(t, 'hana', hPose, { x: 1790, a: tHana - 0.2, out: tSame });
      s += HUD.bubble(t, tHana + 0.4, 'Same sector, same number.', 1440, 660, 1740, 730, {
        size: 40,
        out: tBut + 0.6,
      });
      s += Board.kid(
        t,
        'mohamed',
        { ...Kids.holding('clipboard'), face: t < tScore ? 'explaining' : 'smug', turn: 25 },
        { x: 140, a: tBut },
      );
      return s;
    },
  });
})();
