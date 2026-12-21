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
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -8.2], [-0.9, 1.65, -7.4], k1),
        tgt: [-0.9, 1.15, 2],
        fov: 40,
        cx: 500,
        cy: 520,
      });
      const P = Pl.pitch(C, t, { benchZ: 1.8, ballX: 0.3, ballZ: -0.5 });
      const hPose =
        t < tHana
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 }
          : t < tBut
            ? { ...Cast.pose('point'), face: 'smug', turn: 30 }
            : t < tScore
              ? { ...Cast.pose('handsOnHips'), face: 'oops', turn: 25 }
              : { ...Cast.pose('shrug'), face: 'deadpan', turn: 25 };
      const mPose =
        t < tBut
          ? { ...Kids.holding('clipboard'), face: 'listening', turn: 20 }
          : { ...Kids.holding('clipboard'), face: t < tScore ? 'explaining' : 'smug', turn: 30 };
      const nPose = {
        ...Cast.pose('armsFolded'),
        face: t < tScore ? 'listening' : 'smug',
        turn: -20,
      };
      let s =
        P.bg +
        W3.paint([
          ...P.items,
          Kids.at(C, 'nadeen', -2.8, 0.6, t, nPose),
          Kids.at(C, 'hana', -1.4, 0.1, t, hPose),
          Kids.at(C, 'mohamed', 0.1, 0.5, t, mPose),
        ]);
      s += Work.sheet(1040, 40, 840, 860, 1);
      s += Work.head(1080, 96, 'Student council', 'School trip vote', 1, { size: 36 });
      const quarter = (Y) => (i) => (i === 2 && t > tBut ? '¼' : `${Y.angles[i]}°`);
      s += PIE.pie(t, {
        cx: 1250,
        cy: 400,
        r: 150,
        angles: D.y8.angles,
        at: { draw: -3, labels: -3 },
        labelText: quarter(D.y8),
        title: 'Year 8',
        hl: { i: 2, a: tLook + 0.6, col: Work.BRASS_D },
      });
      s += PIE.pie(t, {
        cx: 1670,
        cy: 400,
        r: 150,
        angles: D.y9.angles,
        at: { draw: -3, labels: -3 },
        labelText: quarter(D.y9),
        title: 'Year 9',
        hl: { i: 2, a: tLook + 0.6, col: Work.BRASS_D },
      });
      s += PIE.legend(t, { a: -3, names: D.places, x: 1100, y: 640, gap: 250 });
      s += `${HUD.T(1250, 720, '240 students', { fam: 'Inter', weight: 600, size: 30 })}${HUD.T(1670, 720, '160 students', { fam: 'Inter', weight: 600, size: 30 })}`;
      if (t > t60)
        s += `<g opacity="${Work.fadeIn(t, t60 + 0.6).toFixed(3)}">${HUD.T(1250, 790, `Fayoum: ¼ × 240 = ${D.y8.counts[2]}`, { size: 32, fill: Work.GREEN_D })}</g>`;
      if (t > t40)
        s += `<g opacity="${Work.fadeIn(t, t40 + 0.6).toFixed(3)}">${HUD.T(1670, 790, `¼ × 160 = ${D.y9.counts[2]}`, { size: 32, fill: Work.GREEN_D })}</g>`;
      s += HUD.bubble(t, tHana + 0.4, 'Same sector, same number.', 700, 170, 560, 330, {
        size: 36,
        out: tBut + 0.6,
      });
      s += HUD.timedPill(t, 1460, 860, 'Same angle = same fraction, not same number', tSame, {
        tone: 'brass',
        size: 26,
      });
      s += HUD.timedPill(t, 560, 120, 'Mohamed 1 – 0 Hana', tScore, { tone: 'dark', size: 44 });
      return s;
    },
  });
})();
