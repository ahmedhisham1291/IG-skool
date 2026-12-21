// Scene 3, worked example (exam level): Eslam's seven games 4, 20, 9, 18, 6, 22, 5. Mean 84 / 7 =
// 12 (divide by seven, not five); range 22 - 4 = 18. Compare one statistic at a time: means 13
// and 12 (Hadeer one point more per game on average); ranges 3 and 18 (Eslam more varied, Hadeer
// more consistent). Both dot plots on one scale, across the board.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { hadeer: Hd, eslam: Es } = D;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const WORDS = ['four', 'twenty', 'nine', 'eighteen', 'six', 'twenty-two', 'five'];
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tWork = S.said('Work out the mean'),
        tScores = S.said('His scores'),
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
        tNotice = S.said('Notice the wording');
      const seq = [];
      WORDS.forEach((w, i) => seq.push(S.said(w, i ? seq[i - 1] + 0.01 : tScores)));
      let s = Board.board(t, { label: 'Exam practice' });
      // the working: mean on the left, range on the right
      const k1 = 1 - W.fadeIn(t, tCmp - 0.2, 0.5);
      if (k1 > 0) {
        let a = ink(t, 0.2, 88, 160, "Eslam's seven games", J(56));
        a += ink(
          t,
          tWork,
          88,
          230,
          'Work out the mean and the range, and use them to compare the two players.',
          {
            size: 40,
            fill: W.INK2,
          },
        );
        a += SD.chips(t, Es.values, 110, 380, {
          show: (i) => seq[i],
          w: 150,
          gap: 24,
          h: 110,
          size: 72,
          hl: (i) =>
            t > tRange && (Es.values[i] === Es.max || Es.values[i] === Es.min) ? W.BRASS : null,
        });
        a += ink(t, tAdd, 110, 530, `Add:  ${Es.values.join(' + ')} = ${Es.total}`, J(44));
        a += ink(
          t,
          tSeven,
          110,
          610,
          `${Es.n} games, so ÷ ${Es.n}, not ÷ ${Hd.n}`,
          J(48, W.BRASS_D),
        );
        a += ink(t, tDiv, 110, 710, `Mean = ${Es.total} ÷ ${Es.n} = ${Es.mean}`, J(64, W.SKY_D));
        a += ink(t, tDiv + 0.8, 110, 780, 'points a game', { size: 40, fill: W.SKY_D });
        a += `<path d="M 1060 470 V 800" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, tRange).toFixed(3)}"/>`;
        a += ink(t, tRange, 1110, 530, `Largest:  ${Es.max}`, J(52));
        a += ink(t, tRange + 1.2, 1110, 610, `Smallest:  ${Es.min}`, J(52));
        a += ink(
          t,
          tMinus,
          1110,
          710,
          `Range = ${Es.max} − ${Es.min} = ${Es.range}`,
          J(64, W.BRASS_D),
        );
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      // the comparison: the table, one statistic at a time, and both dot plots
      const k2 = W.fadeIn(t, tCmp, 0.5);
      if (k2 > 0) {
        let a = '';
        const COLX = [110, 560, 860];
        const lit = (x, from, to) =>
          t > from && t < to
            ? `<rect x="${x - 30}" y="190" width="240" height="240" rx="20" fill="#FBF4E6" opacity="${W.fadeIn(t, from).toFixed(3)}"/>`
            : '';
        a += lit(COLX[1], tMeans, tRanges) + lit(COLX[2], tRanges, tNotice);
        ['Player', 'Mean', 'Range'].forEach(
          (h, i) => (a += ink(t, tCmp, COLX[i], 240, h, { size: 40, fill: W.INK2 })),
        );
        [
          ['Hadeer', Hd, Ch.COL[1]],
          ['Eslam', Es, Ch.COL[0]],
        ].forEach(([n, st, col], i) => {
          const y = 320 + i * 80;
          a += ink(t, tCmp + 0.2, COLX[0], y, n, J(60, col));
          a += ink(t, tMeans + i * 0.6, COLX[1], y, String(st.mean), J(60, W.SKY_D));
          a += ink(t, tRanges + i * 0.6, COLX[2], y, String(st.range), J(60, W.BRASS_D));
        });
        a += ink(
          t,
          tAvg,
          1150,
          260,
          `Means: Hadeer scored ${Hd.mean - Es.mean} point more`,
          J(40, W.SKY_D),
        );
        a += ink(t, tAvg, 1150, 310, 'per game, on average.', J(40, W.SKY_D));
        a += ink(t, tVaried, 1150, 380, "Ranges: Eslam's scores are", J(40, W.BRASS_D));
        a += ink(t, tVaried, 1150, 430, "more varied; Hadeer's are", J(40, W.BRASS_D));
        a += ink(t, tVaried, 1150, 480, 'more consistent.', J(40, W.BRASS_D));
        const dp = { z: 1.4, tick: 5 };
        a += SD.dotplot(t, Hd.values, 320, 680, 1450, 0, 25, {
          ...dp,
          a: tCmp + 0.4,
          label: 'Hadeer',
          col: Ch.COL[1],
          rangeAt: tRanges + 0.6,
          rangeText: `range ${Hd.range}`,
        }).svg;
        a += SD.dotplot(t, Es.values, 320, 820, 1450, 0, 25, {
          ...dp,
          a: tCmp + 0.4,
          label: 'Eslam',
          col: Ch.COL[0],
          rangeAt: tRanges + 1.2,
          rangeText: `range ${Es.range}`,
        }).svg;
        a += HUD.timedPill(
          t,
          960,
          548,
          'Mean: who scores more.   Range: who is more consistent.',
          tNotice + 0.4,
          {
            tone: 'brass',
            size: 36,
          },
        );
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      // one small kid at a time
      s += Board.kid(t, 'eslam', by(t, [[0, P('count', 'determined', -25)]]), {
        x: 1810,
        a: tScores,
        out: tSeven,
      });
      s += Board.kid(t, 'hadeer', P('handsOnHips', 'smug', -25), {
        x: 1830,
        h: 200,
        a: tAvg,
        out: tRanges,
      });
      return s;
    },
  });
})();
