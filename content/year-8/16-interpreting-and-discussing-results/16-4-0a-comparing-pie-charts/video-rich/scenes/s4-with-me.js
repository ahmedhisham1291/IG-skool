// Scene 4, with me: back to the buses. Year 9: 160 students, Sokhna 135°. 135/360 = 3/8;
// one eighth of 160 is 20, so three eighths is 60. Year 8 had 80. More Year 8 students want
// Sokhna, even with the smaller sector.
(() => {
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's4',
    lines: [
      'Back to the buses. Your go, with me.',
      'Year 9 has one hundred and sixty students. Its Sokhna sector is one hundred and thirty-five degrees.',
      {
        text: 'What fraction of the circle is that? One hundred and thirty-five over three hundred and sixty is three eighths.',
        hold: 0.4,
      },
      {
        text: 'Three eighths of one hundred and sixty. One eighth is twenty, so three eighths is sixty.',
        hold: 0.4,
      },
      'Sixty Year 9 students want Sokhna. In Year 8, it was eighty.',
      { text: 'So more Year 8 students want Sokhna, even with the smaller sector.', hold: 0.4 },
      { text: "Nadeen's sector was bigger. Her number was not.", hold: 0.8 },
    ],
    draw(t, S) {
      const tY9 = S.said('Year 9 has'),
        tFrac = S.said('What fraction'),
        t38 = S.said('is three eighths'),
        tOf = S.said('Three eighths of'),
        t60 = S.said('so three eighths is sixty'),
        tSixty = S.said('Sixty Year 9'),
        tY8 = S.said('In Year 8'),
        tSo = S.said('So more Year 8'),
        tNad = S.said("Nadeen's sector");
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.5, 1.7, -7.0], [-0.7, 1.65, -6.5], k1),
        tgt: [-0.7, 1.2, 3],
        fov: 42,
        cx: 480,
        cy: 430,
      });
      const R = Pl.classroom(C, t);
      const nPose =
        t < tNad
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: -25 }
          : { ...Cast.pose('shrug'), face: 'deadpan', turn: -25 };
      const mPose = {
        ...Kids.holding('clipboard'),
        face: t < tSo ? 'thinking' : 'determined',
        turn: 15,
      };
      const hPose = {
        ...Cast.pose(t < tNad ? 'stand' : 'armsFolded'),
        face: t < tNad ? 'listening' : 'smug',
        turn: 25,
      };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'hana', -2.2, 0.6, t, hPose),
          Kids.at(C, 'mohamed', -0.8, 0.3, t, mPose),
          Kids.at(C, 'nadeen', 0.7, 0.7, t, nPose),
        ]);
      s += Work.sheet(1040, 40, 840, 860, 1);
      s += Work.head(1080, 96, 'Student council', 'School trip vote', 1, { size: 36 });
      s += PIE.pie(t, {
        cx: 1250,
        cy: 400,
        r: 150,
        angles: D.y8.angles,
        at: { draw: -3, labels: -3 },
        title: 'Year 8',
      });
      s += PIE.pie(t, {
        cx: 1670,
        cy: 400,
        r: 150,
        angles: D.y9.angles,
        at: { draw: -3, labels: -3 },
        title: 'Year 9',
        hl: { i: 0, a: tY9 + 1.5, col: Work.BRASS_D },
      });
      s += PIE.legend(t, { a: -3, names: D.places, x: 1100, y: 640, gap: 250 });
      s += `${HUD.T(1250, 720, '240 students', { fam: 'Inter', weight: 600, size: 30 })}${HUD.T(1670, 720, '160 students', { fam: 'Inter', weight: 600, size: 30 })}`;
      if (t > tY8)
        s += `<g opacity="${Work.fadeIn(t, tY8 + 0.3).toFixed(3)}">${HUD.T(1250, 790, 'Sokhna: 80', { size: 36, fill: Work.GREEN_D })}</g>`;
      if (t > tSixty)
        s += `<g opacity="${Work.fadeIn(t, tSixty).toFixed(3)}">${HUD.T(1670, 790, 'Sokhna: 60', { size: 36, fill: Work.RED_D })}</g>`;
      s += HUD.card(t, {
        a: tFrac,
        x: 50,
        y: 40,
        w: 880,
        title: 'Year 9, Sokhna',
        rows: [
          { a: t38, segs: [['135/360 = 3/8', HUD.C.white]], size: 42 },
          { a: tOf + 2.2, segs: [['160 ÷ 8 = 20', HUD.C.white]], size: 42 },
          { a: t60, segs: [['3 × 20 = 60 students', HUD.C.successInk]], size: 42 },
        ],
      });
      s += HUD.timedPill(t, 1460, 860, 'Bigger sector, fewer students', tSo, {
        tone: 'red',
        size: 30,
      });
      return s;
    },
  });
})();
