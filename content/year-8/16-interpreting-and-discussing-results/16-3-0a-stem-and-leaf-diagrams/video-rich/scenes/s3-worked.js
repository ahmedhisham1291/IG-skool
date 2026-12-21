// Scene 3, worked example at exam level: battery left (%) on 20 phones. Ordered diagram
// 0|8 9, 1|2 5 5, 2|0 3 6 7 7, 3|1 4 4 4 8, 4|2 5 9, 5|0 6. (a) mode 34 (three times);
// (b) median: 20 values, half way between the 10th (27) and 11th (31): 29; (c) range
// 56 - 8 = 48; (d) below 20%: the first two rows, 5 phones.
(() => {
  const { ease, prog, mix } = K;
  const B = D.battery;
  Lesson.add({
    id: 's3',
    lines: [
      'Now an exam-style question.',
      'The diagram shows the battery left on twenty phones at the end of the school day, in per cent.',
      { text: 'Key: three and four means thirty-four per cent.', hold: 0.3 },
      'Part A: find the mode.',
      'The mode is the value that appears most often. In an ordered diagram, equal values sit side by side.',
      {
        text: 'In the row with stem three, the leaf four appears three times. So the mode is thirty-four per cent.',
        hold: 0.4,
      },
      'Part B: find the median.',
      'There are twenty values, so there are two middle values: the tenth and the eleventh.',
      'Count in order from the smallest. The tenth value is twenty-seven. The eleventh is thirty-one.',
      {
        text: 'The median is half way between them. Twenty-seven plus thirty-one is fifty-eight. Half of fifty-eight is twenty-nine.',
        hold: 0.4,
      },
      'Part C: find the range. Largest take away smallest.',
      'The largest is the last leaf of the last row: fifty-six. The smallest is the first leaf of the first row: eight.',
      {
        text: 'Fifty-six take away eight is forty-eight. The range is forty-eight per cent.',
        hold: 0.4,
      },
      'Part D: how many phones have less than twenty per cent left?',
      {
        text: "Those are the first two rows. Five phones. One of them is Yassir's. It always is.",
        hold: 0.8,
      },
    ],
    draw(t, S) {
      const tShows = S.said('The diagram shows'),
        tKey = S.said('Key: three'),
        tFour = S.said('In the row with stem'),
        tModeIs = S.said('So the mode'),
        tB = S.said('Part B'),
        tCount = S.said('Count in order'),
        tTenth = S.said('The tenth value'),
        tEleventh = S.said('The eleventh'),
        tHalf = S.said('The median is half'),
        t29 = S.said('Half of fifty-eight'),
        tC = S.said('Part C'),
        tLargest = S.said('The largest is'),
        t48 = S.said('Fifty-six take away'),
        tD = S.said('Part D'),
        tRows = S.said('Those are the first'),
        tYassir = S.said('One of them');
      const DG = { x: 140, y: 280, rh: 104, size: 80, sw: 104, cw: 96, w: 700 };
      let s = Board.board(t, { label: 'Exam practice' });
      s += Work.head(88, 150, '', 'Battery left on 20 phones (%)', Work.fadeIn(t, tShows), {
        size: 50,
      });
      const hl = (r, i) => {
        const k = B.rows.slice(0, r).reduce((a, x) => a + x.leaves.length, 0) + i;
        if (t > tC && (k === 0 || k === 19)) return Work.RED_D;
        if (t > tRows && r < 2) return Work.GREEN_D;
        return Work.SKY_D;
      };
      s += SL.diagram(t, {
        ...DG,
        rows: B.rows,
        at: { frame: tShows + 0.6 },
        leafAt: (r, i) => tShows + 1.4 + r * 0.3 + i * 0.08,
        key: { a: tKey, size: 40, dy: -24, text: 'Key: 3 | 4 means 34%' },
        ring: [
          ...[1, 2, 3].map((i) => ({ r: 3, i, a: tFour + 0.6 + i * 0.3, col: Work.BRASS_D })),
          { r: 2, i: 4, a: tTenth + 0.4, col: Work.SKY_D },
          { r: 3, i: 0, a: tEleventh + 0.3, col: Work.SKY_D },
        ],
        rowMark: t > tRows ? { r: 0, n: 2, a: tRows, col: Work.GREEN_D } : null,
        count: { a: tCount + 0.6, d: 0.1, size: 32 },
        leafCol: hl,
      });
      s += HUD.card(t, {
        a: S.said('Part A'),
        x: 900,
        y: 190,
        w: 940,
        title: 'Working',
        rows: [
          {
            a: tModeIs,
            segs: [
              ['a  ', HUD.C.muted],
              ['Mode = 34%', HUD.C.white],
            ],
            size: 50,
          },
          {
            a: tHalf,
            segs: [
              ['b  ', HUD.C.muted],
              ['10th = 27, 11th = 31', HUD.C.white],
            ],
            size: 50,
          },
          { a: t29, segs: [['    (27 + 31) ÷ 2 = 29%', HUD.C.white]], size: 50, gap: 8 },
          {
            a: t48,
            segs: [
              ['c  ', HUD.C.muted],
              ['56 − 8 = 48%', HUD.C.white],
            ],
            size: 50,
          },
          {
            a: tRows + 0.6,
            segs: [
              ['d  ', HUD.C.muted],
              ['5 phones', HUD.C.white],
            ],
            size: 50,
          },
        ],
      });
      if (t > tLargest && t < tD)
        s += HUD.timedPill(t, 1300, 900, 'Last leaf, last row − first leaf, first row', tLargest, {
          tone: 'red',
          size: 34,
        });
      if (t > tB && t < tHalf)
        s += HUD.timedPill(
          t,
          1300,
          900,
          '20 values: the middle two are the 10th and 11th',
          tB + 1.2,
          { tone: 'brass', size: 34 },
        );
      s += Board.kid(
        t,
        'talia',
        { ...Kids.holding('marker'), face: 'explaining', turn: -25 },
        { x: 1790, a: tB, out: tRows - 0.3 },
      );
      const yPose =
        t < tYassir
          ? { ...Kids.holding('phone'), face: 'listening', turn: -20, headTilt: 5 }
          : { ...Kids.holding('phone'), face: 'oops', turn: -20, headTilt: 5 };
      s += Board.kid(t, 'yassir', yPose, { x: 1790, a: tRows });
      return s;
    },
  });
})();
