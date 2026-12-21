// Scene 3, worked example (exam level): Eslam's seven games 4, 20, 9, 18, 6, 22, 5. Mean 84 / 7 =
// 12 (divide by seven, not five); range 22 - 4 = 18. Compare one statistic at a time: means 13
// and 12 (Hadeer one point more per game on average); ranges 3 and 18 (Eslam more varied, Hadeer
// more consistent). Both dot plots on one scale.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const { hadeer: Hd, eslam: Es } = D;
  const WORDS = ['four', 'twenty', 'nine', 'eighteen', 'six', 'twenty-two', 'five'];
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tScores = S.said('His scores'),
        tAdd = S.said('Add them up'),
        tSeven = S.said('so divide by seven'),
        tDiv = S.said('Eighty-four divided by seven'),
        tRange = S.said('His range'),
        tMinus = S.said('Twenty-two minus four'),
        tCmp = S.said('Now compare'),
        tMeans = S.said('The means: Hadeer'),
        tAvg = S.said('On average, Hadeer'),
        tRanges = S.said('The ranges: Hadeer'),
        tVaried = S.said("Eslam's scores are far"),
        tNotice = S.said('Notice the wording'),
        tNever = S.said('Never mix them up');
      const seq = [];
      WORDS.forEach((w, i) => seq.push(S.said(w, i ? seq[i - 1] + 0.01 : tScores)));
      const poses = {
        hadeer: by(t, [
          [0, P('armsFolded', 'listening', 15)],
          [tAvg, P('handsOnHips', 'smug', 15)],
          [tNotice, P('stand', 'listening', 15)],
        ]),
        eslam: by(t, [
          [0, P('count', 'determined', 10)],
          [tDiv, P('stand', 'listening', 10)],
          [tAvg, P('think', 'puzzled', 10)],
          [tVaried, P('shrug', 'deadpan', 10)],
        ]),
        aya: by(t, [
          [0, H('clipboard', 'listening', -20)],
          [tCmp, P('present', 'explaining', 55)],
          [tNotice, P('count', 'explaining', -20)],
        ]),
      };
      let s = St.room(t, S, poses);
      s += W.sheet(1020, 40, 840, 880, W.fadeIn(t, 0.2, 0.5));
      s += W.head(1060, 96, 'Exam practice', "Eslam's seven games", W.fadeIn(t, 0.3), { size: 38 });
      // the working, then the comparison table
      const k1 = 1 - W.fadeIn(t, tCmp - 0.2, 0.5);
      if (k1 > 0) {
        let a = SD.chips(t, Es.values, 1070, 250, { show: (i) => seq[i], w: 92, gap: 14 });
        a += ink(t, tAdd, 1080, 350, `Mean:  ${Es.values.join(' + ')} = ${Es.total}`, {
          fam: 'Jost',
          weight: 600,
          size: 30,
        });
        a += ink(t, tSeven, 1080, 400, `${Es.n} games, so divide by ${Es.n}`, {
          size: 28,
          fill: W.BRASS_D,
          weight: 600,
        });
        a += ink(t, tDiv, 1080, 450, `${Es.total} ÷ ${Es.n} = ${Es.mean} points a game`, {
          fam: 'Jost',
          weight: 600,
          size: 32,
          fill: W.SKY_D,
        });
        a += ink(t, tRange, 1080, 520, `Range:  largest ${Es.max}, smallest ${Es.min}`, {
          fam: 'Jost',
          weight: 600,
          size: 30,
        });
        a += ink(t, tMinus, 1080, 570, `${Es.max} − ${Es.min} = ${Es.range}`, {
          fam: 'Jost',
          weight: 600,
          size: 32,
          fill: W.BRASS_D,
        });
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      const k2 = W.fadeIn(t, tCmp, 0.5);
      if (k2 > 0) {
        let a = '';
        const rowY = [250, 310];
        a += ink(t, tCmp, 1080, 200, 'Player', { size: 24, fill: W.INK2 });
        a += ink(t, tCmp, 1300, 200, 'Mean', { size: 24, fill: W.INK2 });
        a += ink(t, tCmp, 1460, 200, 'Range', { size: 24, fill: W.INK2 });
        [
          ['Hadeer', Hd, Ch.COL[1]],
          ['Eslam', Es, Ch.COL[0]],
        ].forEach(([n, st, col], i) => {
          a += ink(t, tCmp + 0.2, 1080, rowY[i], n, {
            fam: 'Jost',
            weight: 600,
            size: 34,
            fill: col,
          });
          a += ink(t, tMeans + i * 0.6, 1300, rowY[i], String(st.mean), {
            fam: 'Jost',
            weight: 600,
            size: 34,
            fill: W.SKY_D,
          });
          a += ink(t, tRanges + i * 0.6, 1460, rowY[i], String(st.range), {
            fam: 'Jost',
            weight: 600,
            size: 34,
            fill: W.BRASS_D,
          });
        });
        a += ink(
          t,
          tAvg,
          1080,
          400,
          `Means: on average, Hadeer scored ${Hd.mean - Es.mean} point more per game.`,
          { size: 26 },
        );
        a += ink(t, tVaried, 1080, 446, "Ranges: Eslam's scores are more varied;", { size: 26 });
        a += ink(t, tVaried, 1080, 482, "Hadeer's are more consistent.", { size: 26 });
        a += SD.dotplot(t, Hd.values, 1200, 610, 600, 0, 25, {
          a: tRanges,
          label: 'Hadeer',
          col: Ch.COL[1],
          rangeAt: tRanges + 0.6,
          rangeText: `range ${Hd.range}`,
        }).svg;
        a += SD.dotplot(t, Es.values, 1200, 750, 600, 0, 25, {
          a: tRanges,
          label: 'Eslam',
          col: Ch.COL[0],
          rangeAt: tRanges + 1.2,
          rangeText: `range ${Es.range}`,
        }).svg;
        a += HUD.timedPill(
          t,
          1440,
          885,
          'Mean: who scores more.  Range: who is more consistent.',
          tNotice + 0.4,
          { tone: 'brass', size: 24 },
        );
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
