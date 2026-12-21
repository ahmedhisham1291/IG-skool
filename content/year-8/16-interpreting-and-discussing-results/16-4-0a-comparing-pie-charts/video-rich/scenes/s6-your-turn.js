// Scene 6, your turn, exam style [3 marks]: School P, 180 students, football 140°; School Q,
// 270 students, football 100°. P: 140/360 × 180 = 70 (180 is half of 360); Q: 100/360 × 270 =
// 75 (270 is three quarters of 360). Q has 5 more, with the smaller sector.
(() => {
  const { ease, prog, mix } = K;
  const P = D.schoolP,
    Q = D.schoolQ;
  const TWO = ['#6B9E78', '#B9C6D8'];
  Lesson.add({
    id: 's6',
    lines: [
      'Your turn. This one is exam style.',
      'School P has one hundred and eighty students. In its pie chart, the football sector is one hundred and forty degrees.',
      'School Q has two hundred and seventy students. Its football sector is one hundred degrees.',
      {
        text: 'Which school has more students who chose football? Show your working. Three marks.',
        hold: 0.4,
      },
      { text: 'Pause the video now, and work it out.', hold: 5.0 },
      'Ready? School P: one hundred and forty over three hundred and sixty, times one hundred and eighty.',
      {
        text: 'One hundred and eighty is half of three hundred and sixty, so that is half of one hundred and forty. Seventy students.',
        hold: 0.3,
      },
      'School Q: one hundred over three hundred and sixty, times two hundred and seventy.',
      {
        text: 'Two hundred and seventy is three quarters of three hundred and sixty, so that is three quarters of one hundred. Seventy-five students.',
        hold: 0.4,
      },
      { text: 'So School Q has more, by five, even though its sector is smaller.', hold: 0.4 },
      { text: 'One mark for each number, and one for the conclusion.', hold: 0.8 },
    ],
    draw(t, S) {
      const tP = S.said('School P has'),
        tQ = S.said('School Q has'),
        tWhich = S.said('Which school'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready?'),
        t70 = S.said('Seventy students'),
        tQw = S.said('School Q: one'),
        t75 = S.said('Seventy-five students'),
        tSo = S.said('So School Q'),
        tMarks = S.said('One mark for');
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.3, 1.7, -7.0], [-0.5, 1.65, -6.4], k1),
        tgt: [-0.5, 1.2, 3],
        fov: 42,
        cx: 500,
        cy: 430,
      });
      const R = Pl.classroom(C, t);
      const inPause = t > tPause && t < tReady;
      const mPose = inPause
        ? { ...Kids.holding('marker'), face: 'determined', turn: 30 }
        : { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 };
      const hPose = inPause
        ? { ...Cast.pose('think'), face: 'thinking', turn: 20 }
        : t > tMarks
          ? { ...Cast.pose('thumbsUp'), face: 'happy', turn: 20 }
          : { ...Cast.pose('stand'), face: 'listening', turn: 20 };
      const nPose = inPause
        ? { ...Kids.holding('phone'), face: 'deadpan', turn: -20, headTilt: 6 }
        : { ...Cast.pose('handsOnHips'), face: 'listening', turn: -20 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'mohamed', -2.2, 0.6, t, mPose),
          Kids.at(C, 'hana', -0.8, 0.2, t, hPose),
          Kids.at(C, 'nadeen', 0.7, 0.6, t, nPose),
        ]);
      s += Work.sheet(1000, 30, 880, 880, 1);
      s += HUD.T(1040, 82, 'Exam style', {
        anchor: 'start',
        fam: 'Inter',
        weight: 500,
        size: 26,
        fill: Work.INK2,
      });
      s += PIE.pie(t, {
        cx: 1230,
        cy: 360,
        r: 140,
        angles: [P.football, 360 - P.football],
        cols: TWO,
        at: { draw: tP + 0.5, labels: tP + 2.5 },
        labelText: (i) => (i ? '' : `${P.football}°`),
        title: 'School P',
        total: `${P.total} students`,
        totalAt: tP + 0.5,
      });
      s += PIE.pie(t, {
        cx: 1660,
        cy: 360,
        r: 140,
        angles: [Q.football, 360 - Q.football],
        cols: TWO,
        at: { draw: tQ + 0.5, labels: tQ + 2.5 },
        labelText: (i) => (i ? '' : `${Q.football}°`),
        title: 'School Q',
        total: `${Q.total} students`,
        totalAt: tQ + 0.5,
      });
      s += PIE.legend(t, {
        a: tP + 1.5,
        names: ['Football', 'Other sports'],
        x: 1160,
        y: 640,
        gap: 300,
        cols: TWO,
      });
      if (t > tWhich) {
        const k = Work.fadeIn(t, tWhich);
        s += `<g opacity="${k.toFixed(3)}">${HUD.T(1040, 730, '6', { anchor: 'start', size: 40 })}${HUD.T(1096, 730, 'Which school has more students who', { anchor: 'start', fam: 'Inter', weight: 500, size: 30 })}${HUD.T(1096, 772, 'chose football? Show your working.', { anchor: 'start', fam: 'Inter', weight: 500, size: 30 })}${HUD.T(1840, 814, '[3]', { anchor: 'end', fam: 'Inter', weight: 500, size: 28, fill: Work.INK2 })}</g>`;
      }
      s += HUD.pauseCard(t, tPause, S.lines[4].end - tPause, 500, 160);
      s += HUD.timedPill(t, 540, 110, 'Your turn', 0.4, {
        tone: 'dark',
        size: 48,
        out: tPause - 0.3,
      });
      s += HUD.card(t, {
        a: tReady + 0.4,
        x: 50,
        y: 40,
        w: 880,
        title: 'Answer',
        rows: [
          {
            a: tReady + 1.4,
            segs: [
              ['P  ', HUD.C.muted],
              ['140/360 × 180', HUD.C.white],
            ],
            size: 38,
          },
          { a: t70, segs: [['    = 140 ÷ 2 = 70', HUD.C.white]], size: 38, gap: 6 },
          {
            a: tQw + 1.4,
            segs: [
              ['Q  ', HUD.C.muted],
              ['100/360 × 270', HUD.C.white],
            ],
            size: 38,
          },
          { a: t75, segs: [['    = ¾ × 100 = 75', HUD.C.white]], size: 38, gap: 6 },
          { a: tSo, segs: [['Q has more, by 5', HUD.C.successInk]], size: 38 },
        ],
      });
      s += HUD.timedPill(t, 1440, 860, '1 mark each number, 1 for the conclusion', tMarks, {
        tone: 'brass',
        size: 26,
      });
      return s;
    },
  });
})();
