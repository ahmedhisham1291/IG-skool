// Scene 6, your turn, exam style [3 marks]: seconds 14 students took to finish a game level,
// 4|5 8, 5|0 2 2 6 9, 6|1 3 3 3 7, 7|0 4. Mode 63 s; median half way between the 7th (59) and
// 8th (61): 60 s; range 74 - 45 = 29 s. One mark each.
(() => {
  const { ease, prog, mix } = K;
  const G = D.level;
  Lesson.add({
    id: 's6',
    lines: [
      'Your turn. This one is exam style.',
      'The diagram shows the time, in seconds, that fourteen students took to finish a game level.',
      { text: 'Key: five and two means fifty-two seconds.', hold: 0.3 },
      { text: 'Find the mode, the median and the range. Three marks.', hold: 0.4 },
      { text: 'Pause the video now, and work it out.', hold: 5.0 },
      'Ready? The mode: sixty-three appears three times. Sixty-three seconds.',
      'The median: fourteen values, so the seventh and the eighth.',
      {
        text: 'The seventh is fifty-nine and the eighth is sixty-one. Half way between is sixty.',
        hold: 0.4,
      },
      { text: 'The range: seventy-four take away forty-five is twenty-nine seconds.', hold: 0.4 },
      { text: 'One mark each, and always with the units.', hold: 0.8 },
    ],
    draw(t, S) {
      const tShows = S.said('The diagram shows'),
        tKey = S.said('Key: five'),
        tFind = S.said('Find the mode'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready?'),
        tMed = S.said('The median:'),
        t7 = S.said('The seventh'),
        tHalf = S.said('Half way between'),
        tRange = S.said('The range:'),
        tEach = S.said('One mark each');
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
      const tPose = inPause
        ? { ...Kids.holding('marker'), face: 'determined', turn: 30 }
        : { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 };
      const aPose = inPause
        ? { ...Cast.pose('think'), face: 'thinking', turn: 20 }
        : t > tEach
          ? { ...Cast.pose('thumbsUp'), face: 'happy', turn: 20 }
          : { ...Cast.pose('stand'), face: 'listening', turn: 20 };
      const yPose = inPause
        ? { ...Kids.holding('phone'), face: 'deadpan', turn: -20, headTilt: 6 }
        : { ...Cast.pose('handsOnHips'), face: 'listening', turn: -20 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'talia', -2.2, 0.6, t, tPose),
          Kids.at(C, 'ahmed', -0.8, 0.2, t, aPose),
          Kids.at(C, 'yassir', 0.7, 0.6, t, yPose),
        ]);
      s += Work.sheet(1000, 30, 880, 880, 1);
      s += SL.label(t, 0, 1040, 82, 'Exam style');
      if (t > tShows) {
        const k = Work.fadeIn(t, tShows);
        s += `<g opacity="${k.toFixed(3)}">${HUD.T(1040, 134, '5', { anchor: 'start', size: 40 })}${HUD.T(1096, 134, 'Time to finish a game level (seconds)', { anchor: 'start', fam: 'Inter', weight: 500, size: 30 })}</g>`;
      }
      s += SL.diagram(t, {
        x: 1140,
        y: 240,
        rh: 74,
        size: 48,
        cw: 62,
        rows: G.rows,
        at: { frame: tShows + 0.5 },
        leafAt: (r, i) => tShows + 1.1 + r * 0.3 + i * 0.08,
        key: { a: tKey, text: 'Key: 5 | 2 means 52 seconds' },
        ring: [
          ...[1, 2, 3].map((i) => ({ r: 2, i, a: tReady + 1.0 + i * 0.25, col: Work.BRASS_D })),
          { r: 1, i: 4, a: t7 + 0.3, col: Work.SKY_D },
          { r: 2, i: 0, a: t7 + 1.6, col: Work.SKY_D },
          { r: 0, i: 0, a: tRange + 0.6, col: Work.RED_D },
          { r: 3, i: 1, a: tRange + 1.0, col: Work.RED_D },
        ],
        count: { a: tMed + 0.6, d: 0.15, upto: 8 },
        w: 500,
      });
      const part = (a, y, txt, mk) =>
        t < a
          ? ''
          : `<g opacity="${Work.fadeIn(t, a).toFixed(3)}">${HUD.T(1096, y, txt, { anchor: 'start', fam: 'Inter', weight: 500, size: 30 })}${HUD.T(1840, y, mk, { anchor: 'end', fam: 'Inter', weight: 500, size: 28, fill: Work.INK2 })}</g>`;
      s += part(tFind, 640, '(a) the mode', '[1]');
      s += part(tFind + 0.6, 690, '(b) the median', '[1]');
      s += part(tFind + 1.2, 740, '(c) the range', '[1]');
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
            a: tReady + 1.8,
            segs: [
              ['(a)  ', HUD.C.muted],
              ['Mode = 63 s', HUD.C.white],
            ],
            size: 38,
          },
          {
            a: tHalf,
            segs: [
              ['(b)  ', HUD.C.muted],
              ['(59 + 61) ÷ 2 = 60 s', HUD.C.white],
            ],
            size: 38,
          },
          {
            a: tRange + 1.4,
            segs: [
              ['(c)  ', HUD.C.muted],
              ['74 − 45 = 29 s', HUD.C.white],
            ],
            size: 38,
          },
          { a: tEach + 0.6, segs: [['Three marks', HUD.C.successInk]], size: 34 },
        ],
      });
      return s;
    },
  });
})();
