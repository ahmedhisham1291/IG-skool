// Scene 2, the idea: mean, median, mode and range, and what the range says (larger: more varied;
// smaller: more consistent). Then Hadeer's five games, 12, 15, 12, 14, 12: mean 65 / 5 = 13,
// median 12 (in order), mode 12 (three times), range 15 - 12 = 3, with a dot plot. Board mode:
// one definition at a time, the one being said lit up; earlier ones stay.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const Hd = D.hadeer;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tMean = S.said('The mean: add'),
        tMed = S.said('The median: put'),
        tEven = S.said('With an even number'),
        tMode = S.said('The mode: the value'),
        tRange = S.said('Then the range'),
        tLarger = S.said('A larger range'),
        tSmaller = S.said('A smaller range'),
        tHere = S.said("Here are Hadeer's"),
        tM = S.said('Mean: they add up'),
        tM2 = S.said('Sixty-five divided by five'),
        tMd = S.said('Median: in order'),
        tMid = S.said('The middle value is twelve'),
        tMo = S.said('Mode: twelve appears'),
        tR = S.said('Range: fifteen minus');
      let s = Board.board(t, {
        label: t < tHere ? 'Three averages and the range' : "Hadeer's games",
      });
      const k1 = 1 - W.fadeIn(t, tHere - 0.2, 0.5);
      if (k1 > 0) {
        let a = ink(t, 0.2, 88, 160, 'First, the averages. There are three.', J(56));
        const rows = [
          [tMean, 'Mean', 'add up all the values, ÷ how many there are', W.SKY_D],
          [tMed, 'Median', 'put the values in order, take the middle one', W.SKY_D],
          [tMode, 'Mode', 'the value that comes up most often', W.SKY_D],
          [tRange, 'Range', 'largest − smallest: it measures the spread', W.BRASS_D],
        ];
        const ends = [tMed, tMode, tRange, tLarger];
        rows.forEach(([at, name, def, col], i) => {
          const y = 280 + i * 130;
          if (t > at && t < ends[i])
            a += `<rect x="70" y="${y - 70}" width="1780" height="${i === 1 && t > tEven ? 136 : 100}" rx="20" fill="#FBF4E6" opacity="${W.fadeIn(t, at).toFixed(3)}"/>`;
          a += ink(t, at, 110, y, name, J(64, col));
          a += ink(t, at + 0.3, 460, y, def, { size: 46 });
          if (i === 1)
            a += ink(
              t,
              tEven,
              460,
              y + 52,
              'even number of values: halfway between the middle two',
              {
                size: 36,
                fill: W.INK2,
              },
            );
        });
        a += ink(t, tLarger, 110, 860, 'Larger range: more varied.', J(52));
        a += ink(t, tSmaller, 1000, 860, 'Smaller range: more consistent.', J(52, W.GREEN_D));
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      const k2 = W.fadeIn(t, tHere, 0.5);
      if (k2 > 0) {
        const vals = Hd.values;
        const seq = [];
        ['twelve', 'fifteen', 'twelve', 'fourteen', 'twelve'].forEach((w, i) =>
          seq.push(S.said(w, i ? seq[i - 1] + 0.01 : tHere)),
        );
        let a = ink(t, tHere, 88, 160, "Hadeer's five games: points per game", J(56));
        a += SD.chips(t, vals, 110, 300, {
          show: (i) => seq[i],
          w: 150,
          gap: 26,
          h: 110,
          size: 72,
          orderAt: tMd + 0.4,
          hl: (i, r) =>
            t > tMid && t < tMo && r === 2
              ? W.BRASS
              : t > tMo && t < tR && vals[i] === 12
                ? W.SKY_D
                : t > tR && (r === 0 || r === 4)
                  ? W.BRASS
                  : null,
        });
        const X = 110;
        a += ink(t, tM, X, 460, `Mean:  ${vals.join(' + ')} = ${Hd.total}`, J(48));
        a += ink(
          t,
          tM2,
          X,
          530,
          `${Hd.total} ÷ ${Hd.n} = ${Hd.mean} points a game`,
          J(52, W.SKY_D),
        );
        a += ink(t, tMd, X, 620, `Median:  the middle value = ${Hd.median}`, J(48));
        a += ink(t, tMo, X, 700, `Mode:  ${Hd.modes[0]}  (${Hd.modeCount} times)`, J(48));
        a += ink(t, tR, X, 780, `Range:  ${Hd.max} − ${Hd.min} = ${Hd.range}`, J(52, W.BRASS_D));
        a += SD.dotplot(t, vals, 1120, 640, 700, 0, 25, {
          a: seq[0],
          show: (i) => seq[i],
          col: Ch.COL[1],
          rangeAt: tR + 0.4,
          rangeText: `range ${Hd.range}`,
          tick: 5,
          z: 2,
        }).svg;
        a += ink(t, seq[0], 1470, 860, 'points in a game', {
          anchor: 'middle',
          size: 36,
          fill: W.INK2,
        });
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      // one small kid at a time
      s += Board.kid(t, 'aya', by(t, [[0, P('count', 'explaining', 25)]]), {
        x: 1810,
        a: tMean - 0.2,
        out: tMode,
      });
      s += Board.kid(t, 'hadeer', P('handsOnHips', 'determined', -25), {
        x: 1810,
        a: tHere,
        out: tM2,
      });
      return s;
    },
  });
})();
