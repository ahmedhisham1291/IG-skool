// Scene 4, with me: Yassir arrives late and does 30 keepy-ups. 30 goes in as stem 3, leaf 0, at
// the start of its row. Thirteen values: the median is the 7th, 30 (Yassir's own score). The
// range is still 52 - 17 = 35.
(() => {
  const { ease, prog, mix } = K;
  const L = D.late;
  const COUNT = [
    'seventeen,',
    'nineteen,',
    'twenty-one,',
    'twenty-three,',
    'twenty-six,',
    'twenty-eight,',
    'thirty.',
  ];
  Lesson.add({
    id: 's4',
    lines: [
      'Back at the trial. Yassir turns up late, and does thirty keepy-ups.',
      'Your go, with me. Where does thirty go?',
      { text: 'Stem three, leaf zero, at the start of its row.', hold: 0.4 },
      'Now there are thirteen values. What is the median?',
      'With thirteen values, the middle one is the seventh. Six below it, six above.',
      {
        text: 'Count: seventeen, nineteen, twenty-one, twenty-three, twenty-six, twenty-eight, thirty.',
        hold: 0.3,
      },
      { text: "The median is thirty. Yassir's own score.", hold: 0.4 },
      {
        text: 'He arrived late, and landed exactly in the middle. He calls this tactics.',
        hold: 0.5,
      },
      { text: 'And the range? Fifty-two take away seventeen. Still thirty-five.', hold: 0.8 },
    ],
    draw(t, S) {
      const tLate = S.said('Yassir turns up'),
        tWhere = S.said('Your go'),
        tStem = S.said('Stem three, leaf zero'),
        tMed = S.said('Now there are'),
        tMid = S.said('With thirteen'),
        tIs = S.said('The median is thirty'),
        tTac = S.said('He calls this'),
        tRange = S.said('And the range');
      const cnt = COUNT.map((w) => S.said(w, 5));
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -8.2], [-0.9, 1.65, -7.4], k1),
        tgt: [-0.9, 1.15, 2],
        fov: 40,
        cx: 500,
        cy: 520,
      });
      const P = Pl.pitch(C, t, { benchZ: 1.8, ballX: 0.4, ballZ: -0.5 });
      const yw = Kids.walk('yassir', t, 0.6, 2.2, 0.3, 1.0);
      const yPose = yw.pose
        ? { ...yw.pose, face: 'determined' }
        : t < tIs
          ? { ...Cast.pose('handsOnHips'), face: 'listening', turn: -20 }
          : t < tRange
            ? { ...Cast.pose('armsFolded'), face: 'smug', turn: -20 }
            : { ...Cast.pose('stand'), face: 'listening', turn: -20 };
      const tPose = {
        ...Kids.holding('clipboard'),
        face: t < tWhere ? 'listening' : 'explaining',
        turn: 20,
      };
      const aPose = {
        ...Cast.pose(t < tTac ? 'armsFolded' : 'shrug'),
        face: t < tTac ? 'listening' : 'deadpan',
        turn: 25,
      };
      let s =
        P.bg +
        W3.paint([
          ...P.items,
          Kids.at(C, 'ahmed', -2.8, 0.6, t, aPose),
          Kids.at(C, 'talia', -1.4, 0.1, t, tPose),
          Kids.at(C, 'yassir', yw.x, 0.5, t, yPose),
        ]);
      s += Work.sheet(1040, 40, 840, 860, 1);
      s += SL.label(t, 0, 1080, 92, 'Keepy-ups, with Yassir');
      // the 7th value (index 6) is Yassir's 30: row 2, leaf 0
      s += SL.diagram(t, {
        x: 1200,
        y: 240,
        rh: 80,
        size: 50,
        cw: 62,
        rows: L.rows,
        at: { frame: -2 },
        leafAt: (r, i) => (r === 2 && i === 0 ? tStem + 0.6 : -2),
        leafCol: (r, i) => (r === 2 && i === 0 ? Work.BRASS_D : Work.SKY_D),
        key: { a: -2, text: 'Key: 2 | 3 means 23 keepy-ups' },
        count: { a: cnt[0], d: (cnt[6] - cnt[0]) / 6, upto: 7 },
        ring: [
          { r: 2, i: 0, a: tIs, col: Work.GREEN_D },
          ...(t > tRange
            ? [
                { r: 0, i: 0, a: tRange + 1.0, col: Work.RED_D },
                { r: 4, i: 0, a: tRange + 1.6, col: Work.RED_D },
              ]
            : []),
        ],
        w: 560,
      });
      s += HUD.timedPill(t, 1460, 760, '13 values: the 7th is the middle', tMid, {
        tone: 'brass',
        size: 30,
        out: tIs - 0.2,
      });
      s += HUD.timedPill(t, 1460, 760, "Median = 30 (Yassir's score)", tIs, {
        tone: 'green',
        size: 32,
        out: tRange - 0.2,
      });
      s += HUD.timedPill(t, 1460, 760, 'Range = 52 − 17 = 35', tRange + 1.8, {
        tone: 'red',
        size: 32,
      });
      s += HUD.timedPill(t, 560, 120, 'Late, but average', tTac, { tone: 'dark', size: 40 });
      return s;
    },
  });
})();
