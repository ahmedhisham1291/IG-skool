// Scene 1, the hook: Noha's weekly screen-time report and the deal with her parents (screen time
// going down: she keeps the phone in the exams). Six weeks of numbers: 28, 25, 26, 21, 18, 16.
// A list hides the pattern; values that change over time go on a time series graph.
(() => {
  const { ease, prog, mix } = K;
  const S1 = D.screen;
  const SAY = [
    'Twenty-eight hours',
    'twenty-five,',
    'twenty-six,',
    'twenty-one,',
    'eighteen and',
    'sixteen.',
  ];

  Lesson.add({
    id: 's1',
    lines: [
      "Break time. Noha's phone has just sent her the weekly report.",
      { text: 'Screen time last week: sixteen hours.', hold: 0.3 },
      'Her parents made a deal at the start of term.',
      {
        text: 'If her screen time is going down, she keeps the phone during the exams.',
        hold: 0.4,
      },
      'So Noha has six weeks of numbers to show them.',
      {
        text: 'Twenty-eight hours, then twenty-five, twenty-six, twenty-one, eighteen and sixteen.',
        hold: 0.4,
      },
      { text: 'Mahmoud reads the list. Down, up, down. He is not convinced.', hold: 0.4 },
      'Aya has seen this before. A list hides the pattern.',
      { text: 'Values that change over time belong on a time series graph.', hold: 0.8 },
    ],
    draw(t, S) {
      const tRep = S.said('weekly report'),
        tLast = S.said('Screen time last'),
        tDeal = S.said('Her parents'),
        tIf = S.said('If her screen'),
        tSix = S.said('So Noha has'),
        tM = S.said('Mahmoud reads'),
        tAya = S.said('Aya has seen'),
        tTS = S.said('Values that change');
      const rows = SAY.map((w) => S.said(w, 5));
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.4, 1.75, -7.4], [-0.7, 1.65, -6.6], k1),
        tgt: [-0.7, 1.2, 3],
        fov: 42,
        cx: 520,
        cy: 430,
      });
      const R = Pl.classroom(C, t);
      const phone = Kids.holding('phone');
      const nPose =
        t < tIf + 2
          ? { ...phone, face: t < tDeal ? 'deadpan' : 'thinking', turn: 15, headTilt: 6 }
          : t < tM
            ? { ...Cast.pose('present'), face: 'determined', turn: 25 }
            : t < tAya
              ? { ...Cast.pose('handsOnHips'), face: 'deadpan', turn: 30 }
              : { ...Cast.pose('armsFolded'), face: 'listening', turn: 30 };
      const mPose =
        t < tM
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: -20 }
          : t < tAya
            ? { ...Cast.pose('shrug'), face: 'puzzled', turn: -20 }
            : { ...Cast.pose('armsFolded'), face: 'listening', turn: -15 };
      const aPose =
        t < tAya
          ? { ...Cast.pose('stand'), face: 'listening', turn: -25 }
          : t < tTS
            ? { ...Cast.pose('point'), face: 'explaining', turn: -25 }
            : { ...Kids.holding('marker'), face: 'determined', turn: -15 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'noha', -2.0, 0.5, t, nPose),
          Kids.at(C, 'mahmoud', -0.5, 0.9, t, mPose),
          Kids.at(C, 'aya', 0.9, 0.4, t, aPose),
        ]);
      s += TS.phone(t, { a: tRep - 0.3, big: tLast, x: 1460, y: 470, list: S1.v, rows });
      s += HUD.bubble(t, tDeal + 0.6, 'Going down = phone stays', 640, 170, 330, 330, {
        size: 34,
        out: tSix - 0.2,
      });
      s += HUD.bubble(t, tM + 1.0, 'Down, up, down...', 700, 140, 600, 330, {
        size: 36,
        out: tAya,
      });
      s += HUD.banner(t, tTS + 1.2, 'Time series graphs', { size: 70, y: 120, x: 560 });
      return s;
    },
  });
})();
