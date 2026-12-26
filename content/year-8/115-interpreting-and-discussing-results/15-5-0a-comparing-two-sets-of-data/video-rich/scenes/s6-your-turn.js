// Scene 6, your turn, exam style [4]: choose the best chart and give a reason. (a) proportions of
// clubs of 30 and 120: a percentage compound bar chart; (b) totals and their parts: a compound bar
// chart; (c) two sets of grouped data: two frequency polygons; (d) every time kept: a back-to-back
// stem-and-leaf diagram. A 5-second pause first. Four large boxes, each answer in its own box.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Cp;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tPause = S.said('and decide.') + 1.1,
        tReady = S.said('Ready');
      const parts = [
        {
          a: S.said('Part a'),
          q: [
            'Club A: 30 members. Club B: 120 members.',
            'Compare the proportion of each club',
            'that chose each sport.',
          ],
          r: S.said('Proportions, and groups'),
          why: 'Proportions, different sizes:',
          n: S.said('A percentage compound'),
          ans: 'percentage compound bar chart',
        },
        {
          a: S.said('Part b'),
          q: [
            'Two bakeries. Show the total number of',
            'items sold, and how many were bread',
            'and how many were cakes, in one chart.',
          ],
          r: S.said('A total and its'),
          why: 'A total and its parts:',
          n: S.said('A compound bar'),
          ans: 'compound bar chart',
        },
        {
          a: S.said('Part c'),
          q: [
            'Heights of the players in two teams,',
            'grouped in equal classes. Compare the',
            'shapes of the two sets.',
          ],
          r: S.said('Two sets of grouped'),
          why: 'Two sets of grouped data:',
          n: S.said('Two frequency polygons'),
          ans: 'two frequency polygons, one grid',
        },
        {
          a: S.said('Part d'),
          q: [
            'Race times of 16 runners in each of two',
            'teams. Compare the teams, and keep',
            'every time.',
          ],
          r: S.said('Every value is kept'),
          why: 'Every value is kept:',
          n: S.said('A back-to-back'),
          ans: 'back-to-back stem-and-leaf diagram',
        },
      ];
      let s = Board.board(t, { label: 'Exam practice' });
      s += ink(t, 0.3, 1100, 90, 'Choose the best chart, and give a reason.', {
        anchor: 'middle',
        ...J(50),
      });
      parts.forEach((p, i) => {
        const x = 64 + (i % 2) * 904,
          y = 120 + Math.floor(i / 2) * 408,
          k = W.fadeIn(t, p.a, 0.4);
        const on =
          t < tPause
            ? t < (parts[i + 1]?.a ?? tPause)
            : t > p.r - 0.4 && t < (parts[i + 1]?.r ?? S.dur + 1) - 0.4;
        s += Cp.panel(x, y, 888, 396, k, on);
        s += ink(t, p.a, x + 28, y + 60, `(${'abcd'[i]})`, J(46));
        s += ink(t, p.a + 0.4, x + 860, y + 60, '[1]', { anchor: 'end', size: 36, fill: W.INK2 });
        p.q.forEach((l, j) => (s += ink(t, p.a + 0.2, x + 28, y + 118 + j * 50, l, { size: 40 })));
        s += ink(t, p.r, x + 28, y + 296, p.why, J(42, W.BRASS_D));
        s += ink(t, p.n, x + 28, y + 360, `✓  ${p.ans}`, J(46, W.GREEN_D));
      });
      // small, between the rows, so that every question stays readable during the pause
      if (t < tReady + 0.5)
        s += `<g transform="translate(960,440) scale(0.62)">${HUD.pauseCard(t, tPause, 5, 0, 0)}</g>`;
      return s;
    },
  });
})();
