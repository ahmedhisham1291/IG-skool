// Scene 2, the idea: how a pie chart is made. Year 8: 240 students, 80 Sokhna, 100 Alexandria,
// 60 Fayoum. 360° for 240 students: 1.5° each. Angles 120°, 150°, 90°, adding to 360°.
// Angle = fraction × 360; back the other way, number = angle ÷ 360 × total.
(() => {
  const { ease, prog, mix } = K;
  const Y = D.y8;
  Lesson.add({
    id: 's2',
    lines: [
      'First, how a pie chart is made.',
      'Year 8 has two hundred and forty students. Eighty chose Sokhna, one hundred chose Alexandria, and sixty chose Fayoum.',
      'The whole circle, three hundred and sixty degrees, stands for all two hundred and forty students.',
      {
        text: 'So each student gets three hundred and sixty divided by two hundred and forty. One and a half degrees.',
        hold: 0.4,
      },
      'Sokhna: eighty times one and a half is one hundred and twenty degrees.',
      'Alexandria: one hundred and fifty degrees. Fayoum: ninety degrees.',
      { text: 'Check: they add up to three hundred and sixty.', hold: 0.4 },
      'Each angle is the fraction of the whole, times three hundred and sixty.',
      {
        text: 'Back the other way: the number is the angle over three hundred and sixty, times the total.',
        hold: 0.4,
      },
      { text: 'The angle tells you the share. Only the total turns it into a number.', hold: 0.8 },
    ],
    draw(t, S) {
      const tY8 = S.said('Year 8 has'),
        tWhole = S.said('The whole circle'),
        tEach = S.said('So each student'),
        tHalf = S.said('One and a half degrees'),
        tSok = S.said('Sokhna: eighty'),
        tAlex = S.said('Alexandria: one'),
        tFay = S.said('Fayoum: ninety'),
        tCheck = S.said('Check:'),
        tRule = S.said('Each angle is'),
        tBack = S.said('Back the other'),
        tShare = S.said('The angle tells');
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -7.8], [-0.8, 1.75, -7.3], k1),
        tgt: [-0.8, 1.0, 3],
        fov: 42,
        cx: 470,
        cy: 600,
      });
      const R = Pl.classroom(C, t);
      const mPose = { ...Kids.holding('marker'), face: 'explaining', turn: 30 };
      const hPose = { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 };
      const nPose = {
        ...Kids.holding('phone'),
        face: t < tCheck ? 'listening' : 'thinking',
        turn: 20,
        headTilt: 4,
      };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'hana', -2.6, 0.8, t, hPose),
          Kids.at(C, 'mohamed', -1.2, 0.4, t, mPose),
          Kids.at(C, 'nadeen', 0.2, 0.9, t, nPose),
        ]);
      s += Work.sheet(1040, 40, 840, 860, 1);
      s += Work.head(1080, 96, 'Year 8: 240 students', 'Trip vote', 1, { size: 36 });
      const rows = [
        [D.places[0], Y.counts[0], tY8 + 2.0, tSok],
        [D.places[1], Y.counts[1], tY8 + 3.2, tAlex],
        [D.places[2], Y.counts[2], tY8 + 4.4, tFay],
      ];
      rows.forEach(([name, n, a, aAng], i) => {
        if (t < a) return;
        const y = 210 + i * 56;
        s += `<g opacity="${Work.fadeIn(t, a).toFixed(3)}">${HUD.T(1080, y, name, { anchor: 'start', fam: 'Inter', weight: 500, size: 30 })}${HUD.T(1360, y, String(n), { anchor: 'end', size: 34, fill: Work.SKY_D })}</g>`;
        if (t > aAng)
          s += `<g opacity="${Work.fadeIn(t, aAng + 0.8).toFixed(3)}">${HUD.T(1420, y, `× 1.5 = ${n * Y.perStudent}°`, { anchor: 'start', size: 34, fill: Work.INK })}</g>`;
      });
      if (t > tWhole)
        s += `<g opacity="${Work.fadeIn(t, tWhole).toFixed(3)}">${HUD.T(1080, 400, '360° for 240 students', { anchor: 'start', fam: 'Inter', weight: 600, size: 30, fill: Work.INK2 })}</g>`;
      if (t > tHalf)
        s += `<g opacity="${Work.fadeIn(t, tHalf).toFixed(3)}">${HUD.T(1500, 400, '360 ÷ 240 = 1.5° each', { anchor: 'start', size: 32, fill: Work.BRASS_D })}</g>`;
      s += PIE.pie(t, {
        cx: 1300,
        cy: 640,
        r: 170,
        angles: Y.angles,
        at: { draw: tSok, labels: tCheck },
        titleAt: null,
      });
      if (t > tCheck)
        s += `<g opacity="${Work.fadeIn(t, tCheck + 0.6).toFixed(3)}">${HUD.T(1500, 560, '120 + 150 + 90 = 360 ✓', { anchor: 'start', size: 32, fill: Work.GREEN_D })}</g>`;
      s += PIE.legend(t, { a: tSok, names: D.places, x: 1520, y: 650, dy: 46 });
      s += HUD.card(t, {
        a: tRule,
        x: 50,
        y: 40,
        w: 880,
        title: 'Two ways round',
        rows: [
          {
            a: tRule,
            segs: [
              ['angle = ', HUD.C.muted],
              ['fraction × 360°', HUD.C.white],
            ],
            size: 40,
          },
          {
            a: tBack,
            segs: [
              ['number = ', HUD.C.muted],
              ['angle ÷ 360 × total', HUD.C.white],
            ],
            size: 40,
          },
        ],
      });
      s += HUD.timedPill(t, 1460, 860, 'Share from the angle; number needs the total', tShare, {
        tone: 'brass',
        size: 26,
      });
      return s;
    },
  });
})();
