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
        tMid = S.said('With thirteen'),
        tIs = S.said('The median is thirty'),
        tTac = S.said('He calls this'),
        tRange = S.said('And the range');
      const cnt = COUNT.map((w) => S.said(w, 5));
      const DG = { x: 260, y: 260, rh: 116, size: 88, sw: 110, cw: 96, w: 700 };
      let s = Board.board(t, { label: 'Keepy-ups, with Yassir' });
      s += SL.diagram(t, {
        ...DG,
        rows: L.rows,
        at: { frame: -2 },
        leafAt: (r, i) => (r === 2 && i === 0 ? tStem + 0.6 : -2),
        leafCol: (r, i) => (r === 2 && i === 0 ? Work.BRASS_D : Work.SKY_D),
        key: { a: -2, size: 40, dy: -30, text: 'Key: 2 | 3 means 23 keepy-ups' },
        count: { a: cnt[0], d: (cnt[6] - cnt[0]) / 6, upto: 7, size: 36 },
        ring: [
          { r: 2, i: 0, a: tIs, col: Work.GREEN_D },
          ...(t > tRange
            ? [
                { r: 0, i: 0, a: tRange + 1.0, col: Work.RED_D },
                { r: 4, i: 0, a: tRange + 1.6, col: Work.RED_D },
              ]
            : []),
        ],
      });
      s += HUD.timedPill(t, 1360, 300, 'Yassir: 30 keepy-ups', tLate + 1.0, {
        tone: 'brass',
        size: 44,
      });
      s += HUD.timedPill(t, 1360, 470, '13 values: the 7th is the middle', tMid, {
        tone: 'sky',
        size: 40,
      });
      s += HUD.timedPill(t, 1360, 600, "Median = 30 (Yassir's score)", tIs, {
        tone: 'green',
        size: 44,
      });
      s += HUD.timedPill(t, 1360, 730, 'Range = 52 − 17 = 35', tRange + 1.8, {
        tone: 'red',
        size: 44,
      });
      s += Board.kid(
        t,
        'talia',
        { ...Kids.holding('clipboard'), face: 'explaining', turn: 20 },
        { x: 130, a: tWhere, out: tIs - 0.3 },
      );
      const yPose =
        t < tIs
          ? { ...Cast.pose('handsOnHips'), face: 'determined', turn: -20 }
          : t < tRange
            ? { ...Cast.pose('armsFolded'), face: 'smug', turn: -20 }
            : { ...Cast.pose('stand'), face: 'listening', turn: -20 };
      s += Board.kid(t, 'yassir', yPose, { x: 1790, a: tLate });
      s += HUD.timedPill(t, 1360, 170, 'Late, but average', tTac, {
        tone: 'dark',
        size: 40,
        out: tRange,
      });
      return s;
    },
  });
})();
