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
        tHalf = S.said('One and a half degrees'),
        tSok = S.said('Sokhna: eighty'),
        tAlex = S.said('Alexandria: one'),
        tFay = S.said('Fayoum: ninety'),
        tCheck = S.said('Check:'),
        tRule = S.said('Each angle is'),
        tBack = S.said('Back the other'),
        tShare = S.said('The angle tells');
      let s = Board.board(t, { label: 'Year 8: 240 students, trip vote' });
      const rows = [
        [D.places[0], Y.counts[0], tY8 + 2.0, tSok],
        [D.places[1], Y.counts[1], tY8 + 3.2, tAlex],
        [D.places[2], Y.counts[2], tY8 + 4.4, tFay],
      ];
      rows.forEach(([name, n, a, aAng], i) => {
        if (t < a) return;
        const y = 190 + i * 80;
        s += `<g opacity="${Work.fadeIn(t, a).toFixed(3)}">${HUD.T(100, y, name, { anchor: 'start', fam: 'Inter', weight: 500, size: 48 })}${HUD.T(520, y, String(n), { anchor: 'end', size: 56, fill: Work.SKY_D })}</g>`;
        if (t > aAng)
          s += `<g opacity="${Work.fadeIn(t, aAng + 0.8).toFixed(3)}">${HUD.T(580, y, `× 1.5 = ${n * Y.perStudent}°`, { anchor: 'start', size: 56, fill: Work.INK })}</g>`;
      });
      if (t > tWhole)
        s += `<g opacity="${Work.fadeIn(t, tWhole).toFixed(3)}">${HUD.T(100, 460, '360° for 240 students', { anchor: 'start', fam: 'Inter', weight: 600, size: 44, fill: Work.INK2 })}</g>`;
      if (t > tHalf)
        s += `<g opacity="${Work.fadeIn(t, tHalf).toFixed(3)}">${HUD.T(100, 540, '360 ÷ 240 = 1.5° each', { anchor: 'start', size: 56, fill: Work.BRASS_D })}</g>`;
      s += PIE.pie(t, {
        cx: 1360,
        cy: 400,
        r: 250,
        fs: 50,
        angles: Y.angles,
        at: { draw: tSok, labels: tCheck },
      });
      s += PIE.legend(t, { a: tSok, names: D.places, x: 1040, y: 720, gap: 250 });
      if (t > tCheck)
        s += `<g opacity="${Work.fadeIn(t, tCheck + 0.6).toFixed(3)}">${HUD.T(1360, 800, '120 + 150 + 90 = 360 ✓', { size: 48, fill: Work.GREEN_D })}</g>`;
      s += HUD.card(t, {
        a: tRule,
        x: 80,
        y: 610,
        w: 900,
        title: 'Two ways round',
        rows: [
          {
            a: tRule,
            segs: [
              ['angle = ', HUD.C.muted],
              ['fraction × 360°', HUD.C.white],
            ],
            size: 46,
          },
          {
            a: tBack,
            segs: [
              ['number = ', HUD.C.muted],
              ['angle ÷ 360 × total', HUD.C.white],
            ],
            size: 46,
          },
        ],
      });
      s += HUD.timedPill(t, 1340, 890, 'Share from the angle; number needs the total', tShare, {
        tone: 'brass',
        size: 30,
      });
      s += Board.kid(
        t,
        'mohamed',
        { ...Kids.holding('marker'), face: 'explaining', turn: -25 },
        { x: 1790, a: tSok - 0.3, out: tShare - 0.3 },
      );
      return s;
    },
  });
})();
