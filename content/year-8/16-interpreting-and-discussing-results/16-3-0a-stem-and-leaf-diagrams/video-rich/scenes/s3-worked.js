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
        tA = S.said('Part A'),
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
        tSmallest = S.said('The smallest is'),
        t48 = S.said('Fifty-six take away'),
        tD = S.said('Part D'),
        tRows = S.said('Those are the first'),
        tYassir = S.said('One of them');
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -7.8], [-0.8, 1.75, -7.3], k1),
        tgt: [-0.8, 1.0, 3],
        fov: 42,
        cx: 470,
        cy: 600,
      });
      const R = Pl.classroom(C, t);
      const yPose =
        t < tYassir
          ? { ...Kids.holding('phone'), face: 'listening', turn: 25, headTilt: 5 }
          : { ...Kids.holding('phone'), face: 'oops', turn: 25, headTilt: 5 };
      const tPose =
        t < tB
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 30 }
          : { ...Kids.holding('marker'), face: 'explaining', turn: 30 };
      const aPose = {
        ...Cast.pose(t < tYassir ? 'stand' : 'armsFolded'),
        face: t < tYassir ? 'listening' : 'smug',
        turn: 20,
      };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'ahmed', -2.6, 0.8, t, aPose),
          Kids.at(C, 'talia', -1.2, 0.4, t, tPose),
          Kids.at(C, 'yassir', 0.2, 0.9, t, yPose),
        ]);
      s += Work.sheet(1040, 30, 840, 880, Work.fadeIn(t, 0.3, 0.6));
      s += SL.label(t, 0.3, 1080, 82, 'Exam practice');
      s += Work.head(1080, 132, '', 'Battery left on 20 phones (%)', Work.fadeIn(t, tShows), {
        size: 34,
      });
      // counting marks: values 1 to 20 numbered from tCount, 0.12 s apart
      const hl = (r, i) => {
        const k = B.rows.slice(0, r).reduce((a, x) => a + x.leaves.length, 0) + i;
        if (t > tC && (k === 0 || k === 19)) return Work.RED_D;
        if (t > tRows && r < 2) return Work.GREEN_D;
        return Work.SKY_D;
      };
      s += SL.diagram(t, {
        x: 1150,
        y: 250,
        rh: 74,
        size: 46,
        cw: 60,
        rows: B.rows,
        at: { frame: tShows + 0.6 },
        leafAt: (r, i) => tShows + 1.4 + r * 0.3 + i * 0.08,
        key: { a: tKey, text: 'Key: 3 | 4 means 34%' },
        ring: [
          ...[1, 2, 3].map((i) => ({ r: 3, i, a: tFour + 0.6 + i * 0.3, col: Work.BRASS_D })),
          { r: 2, i: 4, a: tTenth + 0.4, col: Work.SKY_D },
          { r: 3, i: 0, a: tEleventh + 0.3, col: Work.SKY_D },
        ],
        rowMark: t > tRows ? { r: 0, a: tRows, col: Work.GREEN_D } : null,
        count: { a: tCount + 0.6, d: 0.1 },
        leafCol: hl,
        w: 520,
      });
      if (t > tRows) {
        const k = Work.fadeIn(t, tRows);
        s += `<rect x="1136" y="${250 + 74 - 46 * 0.95}" width="520" height="${46 * 1.3}" rx="12" fill="${Work.GREEN_D}" opacity="${(0.14 * k).toFixed(3)}"/>`;
      }
      s += HUD.card(t, {
        a: tModeIs,
        x: 50,
        y: 40,
        w: 880,
        title: 'Working',
        rows: [
          {
            a: tModeIs,
            segs: [
              ['a  ', HUD.C.muted],
              ['Mode = 34%', HUD.C.white],
            ],
            size: 38,
          },
          {
            a: tHalf,
            segs: [
              ['b  ', HUD.C.muted],
              ['10th 27, 11th 31', HUD.C.white],
            ],
            size: 38,
          },
          { a: t29, segs: [['    (27 + 31) ÷ 2 = 29%', HUD.C.white]], size: 38, gap: 6 },
          {
            a: t48,
            segs: [
              ['c  ', HUD.C.muted],
              ['56 − 8 = 48%', HUD.C.white],
            ],
            size: 38,
          },
          {
            a: tRows + 0.6,
            segs: [
              ['d  ', HUD.C.muted],
              ['5 phones', HUD.C.white],
            ],
            size: 38,
          },
        ],
      });
      if (t > tLargest && t < tD)
        s += HUD.timedPill(t, 1460, 850, 'Last leaf, last row − first leaf, first row', tLargest, {
          tone: 'red',
          size: 26,
        });
      if (t > tB && t < tHalf)
        s += HUD.timedPill(t, 1460, 850, '20 values: middle two are 10th and 11th', tB + 1.2, {
          tone: 'brass',
          size: 26,
        });
      return s;
    },
  });
})();
