// Scene 7, summary: an average and the range; three points (the mean is total / how many, and
// different sizes mean comparing means not totals; order first for the median; the range is
// largest - smallest, smaller is more consistent). Payoff: Aya picks Hadeer.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const { hadeer: Hd, eslam: Es } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tUse = S.said('use an average and the range'),
        tFirst = S.said('First, the mean'),
        tSecond = S.said('Second, for the median'),
        tThird = S.said('Third, the range'),
        tThu = S.said('Thursday'),
        tPick = S.said('Aya picks Hadeer'),
        tDue = S.said('Eslam says he is due'),
        tNot = S.said('Aya says that');
      const poses = {
        hadeer: by(t, [
          [0, P('stand', 'listening', 15)],
          [tPick, P('handsOnHips', 'proud', 15)],
        ]),
        eslam: by(t, [
          [0, P('armsFolded', 'listening', 10)],
          [tDue, P('present', 'determined', -55)],
          [tNot, P('shrug', 'deadpan', 10)],
        ]),
        aya: by(t, [
          [0, H('clipboard', 'listening', -20)],
          [tPick, H('clipboard', 'determined', -20)],
          [tNot, P('armsFolded', 'deadpan', -30)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.5, 1.45, -5.2], to: [-0.6, 1.5, -5.8] });
      s += W.sheet(1020, 40, 840, 880, W.fadeIn(t, 0.2, 0.5));
      const kp = 1 - W.fadeIn(t, tThu - 0.2, 0.5);
      if (kp > 0) {
        let a = W.head(1060, 96, 'Summary', 'Compare with an average and the range', 1, {
          size: 36,
        });
        a += ink(t, tUse, 1060, 190, 'Two numbers for each set: an average, and the range.', {
          size: 26,
          fill: W.INK2,
        });
        const pt = (n, at, y, l1, l2) =>
          ink(t, at, 1060, y, n, { fam: 'Jost', weight: 600, size: 44, fill: W.BRASS_D }) +
          ink(t, at, 1116, y, l1, { fam: 'Jost', weight: 600, size: 32 }) +
          ink(t, at + 0.8, 1116, y + 42, l2, { size: 26, fill: W.INK2 });
        a += pt(
          '1',
          tFirst,
          300,
          'Mean = total ÷ how many values.',
          'Different sizes: compare means, not totals.',
        );
        a += pt('2', tSecond, 450, 'Median: put the values in order first.', '');
        a += pt(
          '3',
          tThird,
          570,
          'Range = largest − smallest.',
          'The smaller range is the more consistent set.',
        );
        s += `<g opacity="${kp.toFixed(3)}">${a}</g>`;
      }
      const kf = W.fadeIn(t, tThu, 0.5);
      if (kf > 0) {
        let a = W.head(1060, 96, 'Team sheet: Thursday final', 'Last place', 1, { size: 38 });
        a += ink(t, tPick, 1060, 240, 'Picked:', { size: 30, fill: W.INK2 });
        a += ink(t, tPick, 1200, 240, 'Hadeer', {
          fam: 'Jost',
          weight: 600,
          size: 48,
          fill: Ch.COL[1],
        });
        a += ink(t, tPick + 0.8, 1060, 330, `mean ${Hd.mean} against ${Es.mean}: higher average`, {
          size: 28,
        });
        a += ink(
          t,
          tPick + 1.6,
          1060,
          376,
          `range ${Hd.range} against ${Es.range}: more consistent`,
          { size: 28 },
        );
        a += SD.dotplot(t, Hd.values, 1180, 560, 620, 0, 25, {
          a: tPick + 0.4,
          label: 'Hadeer',
          col: Ch.COL[1],
        }).svg;
        a += SD.dotplot(t, Es.values, 1180, 700, 620, 0, 25, {
          a: tPick + 0.4,
          label: 'Eslam',
          col: Ch.COL[0],
        }).svg;
        a += HUD.timedPill(t, 1440, 840, 'Past games do not make a 22 “due”.', tNot + 0.4, {
          tone: 'dark',
          size: 26,
        });
        s += `<g opacity="${kf.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
