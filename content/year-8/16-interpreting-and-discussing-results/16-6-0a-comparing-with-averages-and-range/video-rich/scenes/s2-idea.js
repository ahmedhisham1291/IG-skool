// Scene 2, the idea: mean, median, mode and range, and what the range says (larger: more varied;
// smaller: more consistent). Then Hadeer's five games, 12, 15, 12, 14, 12: mean 65 / 5 = 13,
// median 12 (in order), mode 12 (three times), range 15 - 12 = 3, with a dot plot.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const Hd = D.hadeer;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tMean = S.said('The mean: add'),
        tMed = S.said('The median: put'),
        tEven = S.said('With an even number'),
        tMode = S.said('The mode: the value'),
        tRange = S.said('Then the range'),
        tLarger = S.said('A larger range'),
        tHere = S.said("Here are Hadeer's"),
        tM = S.said('Mean: they add up'),
        tM2 = S.said('Sixty-five divided by five'),
        tMd = S.said('Median: in order'),
        tMid = S.said('The middle value is twelve'),
        tMo = S.said('Mode: twelve appears'),
        tR = S.said('Range: fifteen minus');
      const poses = {
        hadeer: by(t, [
          [0, P('stand', 'listening', 15)],
          [tHere, P('handsOnHips', 'determined', 15)],
          [tR, P('armsFolded', 'smug', 15)],
        ]),
        eslam: by(t, [
          [0, P('think', 'thinking', 10)],
          [tHere, P('armsFolded', 'listening', 10)],
        ]),
        aya: by(t, [
          [0, H('clipboard', 'explaining', -20)],
          [tMean, P('count', 'explaining', -20)],
          [tHere, P('present', 'explaining', 55)],
          [tMo, H('clipboard', 'listening', -20)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.5, 1.42, -4.8], to: [-0.4, 1.4, -4.6] });
      s += W.sheet(1020, 40, 840, 880, W.fadeIn(t, 0.2, 0.5));
      const k1 = 1 - W.fadeIn(t, tHere - 0.2, 0.5);
      if (k1 > 0) {
        let a = W.head(1060, 96, 'Three averages and the range', '', 1);
        const rows = [
          [tMean, 'Mean', 'add the values, divide by how many', null],
          [
            tMed,
            'Median',
            'in order, the middle value',
            [tEven, '(even number of values: halfway between the middle two)'],
          ],
          [tMode, 'Mode', 'the most common value', null],
          [tRange, 'Range', 'largest − smallest: the spread', null],
        ];
        rows.forEach(([at, name, def, extra], i) => {
          const y = 190 + i * 130;
          a += ink(t, at, 1060, y, name, {
            fam: 'Jost',
            weight: 600,
            size: 44,
            fill: i === 3 ? W.BRASS_D : W.SKY_D,
          });
          a += ink(t, at + 0.3, 1270, y, def, { size: 30 });
          if (extra) a += ink(t, extra[0], 1270, y + 40, extra[1], { size: 22, fill: W.INK2 });
        });
        a += ink(t, tLarger, 1060, 760, 'Larger range: more varied.', {
          fam: 'Jost',
          weight: 600,
          size: 34,
          fill: W.INK,
        });
        a += ink(t, S.said('A smaller range'), 1060, 820, 'Smaller range: more consistent.', {
          fam: 'Jost',
          weight: 600,
          size: 34,
          fill: W.GREEN_D,
        });
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      const k2 = W.fadeIn(t, tHere, 0.5);
      if (k2 > 0) {
        let a = W.head(1060, 96, "Hadeer's five games", 'Points per game', 1, { size: 38 });
        const vals = Hd.values;
        const seq = [];
        vals.forEach((v, i) =>
          seq.push(
            S.said(
              ['twelve', 'fifteen', 'twelve', 'fourteen', 'twelve'][i],
              i ? seq[i - 1] + 0.01 : tHere,
            ),
          ),
        );
        a += SD.chips(t, vals, 1100, 250, {
          show: (i) => seq[i],
          orderAt: tMd + 0.4,
          hl: (i, r) =>
            t > tMid && r === 2 ? W.BRASS : t > tMo && vals[i] === 12 ? W.SKY_D : null,
        });
        a += ink(t, tM, 1100, 350, `Mean:  ${vals.join(' + ')} = ${Hd.total}`, {
          fam: 'Jost',
          weight: 600,
          size: 32,
        });
        a += ink(t, tM2, 1100, 400, `${Hd.total} ÷ ${Hd.n} = ${Hd.mean} points a game`, {
          fam: 'Jost',
          weight: 600,
          size: 32,
          fill: W.SKY_D,
        });
        a += ink(t, tMd, 1100, 460, `Median:  in order, the middle one = ${Hd.median}`, {
          fam: 'Jost',
          weight: 600,
          size: 32,
        });
        a += ink(t, tMo, 1100, 520, `Mode:  ${Hd.modes[0]} (${Hd.modeCount} times)`, {
          fam: 'Jost',
          weight: 600,
          size: 32,
        });
        a += ink(t, tR, 1100, 580, `Range:  ${Hd.max} − ${Hd.min} = ${Hd.range}`, {
          fam: 'Jost',
          weight: 600,
          size: 32,
          fill: W.BRASS_D,
        });
        a += SD.dotplot(t, vals, 1180, 800, 620, 0, 25, {
          a: tM,
          label: 'Hadeer',
          col: Ch.COL[1],
          rangeAt: tR + 0.4,
          rangeText: `range ${Hd.range}`,
          tick: 5,
        }).svg;
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
