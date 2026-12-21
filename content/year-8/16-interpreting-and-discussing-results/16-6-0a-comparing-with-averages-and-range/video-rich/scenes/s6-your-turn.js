// Scene 6, your turn, exam style [5]: Team X 1, 3, 2, 4, 0 and Team Y 3, 2, 4, 3, 3, 3. (a) means
// 10 / 5 = 2 and 18 / 6 = 3 [2]; (b) ranges 4 - 0 = 4 and 4 - 2 = 2 [1]; (c) Y scored more on
// average (one more per match) and is more consistent (smaller range) [2]. A 5-second pause first.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { teamX: X, teamY: Y } = D;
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
      const poses = {
        hadeer: by(t, [
          [0, P('think', 'thinking', 15)],
          [tReady, P('stand', 'listening', 15)],
          [tBoth, P('armsFolded', 'smug', 15)],
        ]),
        eslam: by(t, [
          [0, P('think', 'thinking', 10)],
          [tReady, P('count', 'explaining', 10)],
          [tC2, P('stand', 'listening', 10)],
        ]),
        aya: by(t, [
          [0, P('think', 'thinking', -20)],
          [tReady, P('armsFolded', 'listening', -20)],
          [tC2, P('present', 'explaining', 55)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.4, 1.5, -5.4], to: [-0.5, 1.45, -5.0] });
      s += W.sheet(980, 40, 880, 880, W.fadeIn(t, 0.2, 0.5));
      s += W.head(1020, 96, 'Exam practice', '', W.fadeIn(t, 0.3));
      s += ink(t, tTwo, 1020, 156, '5', { fam: 'Jost', weight: 600, size: 40 });
      s += ink(t, tTwo, 1070, 156, 'Two teams recorded the goals they scored in each match.', {
        size: 26,
      });
      s += ink(t, tX, 1070, 204, `Team X (5 matches):  ${X.values.join(',  ')}`, {
        fam: 'Jost',
        weight: 600,
        size: 30,
      });
      s += ink(t, tY, 1070, 250, `Team Y (6 matches):  ${Y.values.join(',  ')}`, {
        fam: 'Jost',
        weight: 600,
        size: 30,
      });
      const parts = [
        [tA, '(a)', 'Work out the mean for each team.', '[2]', 320],
        [tB, '(b)', 'Work out the range for each team.', '[1]', 500],
        [tC, '(c)', 'Use the means and the ranges to compare the teams.', '[2]', 640],
      ];
      parts.forEach(([at, lab, q, m, y]) => {
        s += ink(t, at, 1070, y, lab, { size: 26, weight: 600 });
        s += ink(t, at, 1116, y, q, { size: 26 });
        s += ink(t, at + 0.8, 1830, y, m, { anchor: 'end', size: 26, fill: W.INK2 });
      });
      const A = (at, x, y, txt, o = {}) =>
        ink(t, at, x, y, txt, { fam: 'Jost', weight: 600, size: 28, fill: W.SKY_D, ...o });
      s += A(tXa + 0.3, 1116, 370, `X: ${X.total} ÷ ${X.n} = ${X.mean}`);
      s += A(tYa + 0.3, 1116, 420, `Y: ${Y.total} ÷ ${Y.n} = ${Y.mean}`);
      s += A(tXb + 0.3, 1116, 550, `X: ${X.max} − ${X.min} = ${X.range}`);
      s += A(tYb + 0.3, 1450, 550, `Y: ${Y.max} − ${Y.min} = ${Y.range}`);
      s += A(
        tC2 + 0.4,
        1116,
        690,
        `Y scored more on average: ${Y.mean - X.mean} more goal per match.`,
        { size: 26 },
      );
      s += A(tAlso + 0.3, 1116, 730, 'Y has the smaller range: more consistent.', { size: 26 });
      [
        [tYa + 1, 420],
        [tYb + 1, 550],
        [tAlso + 1.2, 730],
      ].forEach(
        ([at, y]) => (s += ink(t, at, 1830, y, '✓', { anchor: 'end', size: 30, fill: W.GREEN_D })),
      );
      s += HUD.pauseCard(t, tPause, 5, 540, 300);
      s += HUD.timedPill(
        t,
        1420,
        860,
        '(c): one comparison with the means, one with the ranges',
        tBoth,
        { tone: 'green', size: 24 },
      );
      return s;
    },
  });
})();
