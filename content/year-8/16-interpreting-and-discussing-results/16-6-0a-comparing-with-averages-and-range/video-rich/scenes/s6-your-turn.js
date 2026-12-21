// Scene 6, your turn, exam style [5]: Team X 1, 3, 2, 4, 0 and Team Y 3, 2, 4, 3, 3, 3. (a) means
// 10 / 5 = 2 and 18 / 6 = 3; (b) ranges 4 - 0 = 4 and 4 - 2 = 2; (c) Y scored more on average
// (one more goal per match) and is more consistent (smaller range). A 5-second pause first.
// The full-width exam sheet: the question on top, the three parts in three columns, each answer
// under its part; the pause card sits where the answers will come.
(() => {
  const W = Work;
  const { ink } = St;
  const { teamX: X, teamY: Y } = D;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const COLS = [90, 700, 1310];
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tTwo = S.said('Two five-a-side teams'),
        tX = S.said('Team X played'),
        tY = S.said('Team Y played'),
        tA = S.said('Part a'),
        tB = S.said('Part b'),
        tC = S.said('Part c'),
        tPause = S.said('work it out') + 0.7,
        tReady = S.said('Ready'),
        tXa = S.said('Team X: the total'),
        tYa = S.said('Team Y: the total'),
        tXb = S.said('Team X: four minus'),
        tYb = S.said('Team Y: four minus'),
        tC2 = S.said('Part c', tReady),
        tAlso = S.said('Team Y also has'),
        tBoth = S.said('For both marks');
      let s = Board.board(t, { label: 'Exam practice' });
      s += ink(
        t,
        tTwo,
        90,
        170,
        'Two five-a-side teams recorded the goals they scored in each match.',
        {
          size: 44,
        },
      );
      s += ink(t, tX, 90, 250, `Team X (5 matches):   ${X.values.join(',  ')}`, J(52, Ch.COL[0]));
      s += ink(t, tY, 90, 330, `Team Y (6 matches):   ${Y.values.join(',  ')}`, J(52, Ch.COL[1]));
      const parts = [
        [tA, '(a)', '[2]', ['Work out the mean', 'for each team.']],
        [tB, '(b)', '[1]', ['Work out the range', 'for each team.']],
        [tC, '(c)', '[2]', ['Use the means and the ranges', 'to compare the two teams.']],
      ];
      parts.forEach(([at, lab, m, lines], i) => {
        const x = COLS[i];
        if (i)
          s += `<path d="M ${x - 25} 390 V 930" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, at).toFixed(3)}"/>`;
        s += ink(t, at, x, 430, lab, J(44));
        s += ink(t, at + 0.8, x + 540, 430, m, { anchor: 'end', size: 36, fill: W.INK2 });
        lines.forEach((l, j) => (s += ink(t, at, x, 482 + j * 46, l, { size: 38 })));
      });
      // the answers, each under its part
      const [xa, xb, xc] = COLS;
      s += ink(t, tXa + 0.3, xa, 650, `X:  ${X.total} ÷ ${X.n} = ${X.mean}`, J(56, W.SKY_D));
      s += ink(t, tYa + 0.3, xa, 740, `Y:  ${Y.total} ÷ ${Y.n} = ${Y.mean}`, J(56, W.SKY_D));
      s += ink(t, tXb + 0.3, xb, 650, `X:  ${X.max} − ${X.min} = ${X.range}`, J(56, W.SKY_D));
      s += ink(t, tYb + 0.3, xb, 740, `Y:  ${Y.max} − ${Y.min} = ${Y.range}`, J(56, W.SKY_D));
      [
        [tC2 + 0.4, 'Y scored more on average:'],
        [tC2 + 0.4, `${Y.mean - X.mean} more goal per match.`],
        [tAlso + 0.3, 'Y has the smaller range,'],
        [tAlso + 0.3, 'so it is more consistent.'],
      ].forEach(
        ([at, l], j) => (s += ink(t, at, xc, 640 + j * 56 + (j > 1 ? 30 : 0), l, J(38, W.SKY_D))),
      );
      [
        [tYa + 1, xa, 740],
        [tYb + 1, xb, 740],
        [tAlso + 1.2, xc, 838],
      ].forEach(
        ([at, x, y]) => (s += ink(t, at, x + 540, y, '✓', { anchor: 'end', ...J(48, W.GREEN_D) })),
      );
      s += HUD.pauseCard(t, tPause, 5, 960, 720);
      s += HUD.timedPill(
        t,
        960,
        890,
        '(c): one comparison with the means, one with the ranges',
        tBoth,
        {
          tone: 'green',
          size: 32,
        },
      );
      return s;
    },
  });
})();
