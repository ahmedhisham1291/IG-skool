// Scene 1, hook: five slides for the assembly, and all five are pie charts. On the pie of the club
// votes two slices look almost the same, so nobody can say which club got the most votes.
(() => {
  const W = Work;
  const C = Charts;
  const { P, H, by, ink, g } = St;
  const SHARES = [
    [3, 5, 4],
    [6, 2, 3, 3],
    [2, 2, 5],
    [4, 4, 1, 3],
    [5, 3],
  ];
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tYear = S.said('Year 8 has'),
        tKids = S.said('Hussein Rehab'),
        tMade = S.said('Omar made'),
        t1 = S.said('Slide one is'),
        t2 = S.said('Slide two is'),
        t3 = S.said('Slide three'),
        t4 = S.said('Slides four'),
        tWhy = S.said('Rehab asks'),
        tLikes = S.said('everybody likes'),
        tH = S.said('Then Hussein'),
        tQ = S.said('Which club got'),
        tSt = S.said('They all stare'),
        tTwo = S.said('Two slices'),
        tNob = S.said('Nobody is sure'),
        tNot = S.said('The pie chart is not'),
        tHelp = S.said('So why does'),
        tToday = S.said('Today we find');
      const at = [t1, t2, t3, t4, t4 + 0.6],
        pieAt = [
          S.said('pie chart Slide two'),
          S.said('pie chart Slide three'),
          S.said('Pie chart Slides'),
          S.said('Pie charts Rehab'),
          S.said('Pie charts Rehab') + 0.4,
        ];
      let s = Board.board(t, {
        label: t < tMade ? 'Tomorrow is assembly' : t < tH ? 'The slides' : '',
      });
      // the stage
      s += g(
        1 - W.fadeIn(t, tMade - 0.2, 0.4),
        `<rect x="260" y="800" width="1400" height="70" rx="10" fill="#A8713A" stroke="#0A1A30" stroke-width="5"/><path d="M 260 120 H 1660 M 300 120 Q 380 460 300 800 M 1620 120 Q 1540 460 1620 800" fill="none" stroke="#B23434" stroke-width="44" stroke-linecap="round"/>` +
          HUD.timedPill(t, 960, 250, '2 minutes on stage', tYear, { tone: 'dark', size: 76 }),
      );
      [
        ['hussein', 640],
        ['rehab', 960],
        ['omar', 1280],
      ].forEach(([id, x], i) => {
        s += Board.kid(t, id, P(i === 1 ? 'wave' : 'stand', 'happy', 0), {
          x,
          a: tKids + i * 0.35,
          out: tMade - 0.3,
          h: 420,
          y: 806,
        });
      });
      // the five slides
      let q = '';
      SHARES.forEach((v, i) => {
        const x = 150 + (i % 3) * 560 + (i > 2 ? 430 : 0),
          y = i > 2 ? 520 : 130;
        q += g(
          W.fadeIn(t, at[i]),
          `<rect x="${x}" y="${y}" width="480" height="330" rx="20" fill="#F5F7FA" stroke="${W.INK}" stroke-width="5"/>` +
            HUD.T(x + 56, y + 62, String(i + 1), { size: 54, fill: W.BRASS_D }) +
            g(W.fadeIn(t, pieAt[i]), C.pie(x + 260, y + 172, 128, v, { sw: 4 })),
        );
      });
      s += g(W.fadeIn(t, tMade) * (1 - W.fadeIn(t, tH - 0.2, 0.4)), q);
      s += HUD.bubble(t, tLikes, 'Everybody likes pie!', 320, 590, 215, 705, {
        size: 44,
        out: tH - 0.3,
      });
      s += Board.kid(
        t,
        'omar',
        by(t, [
          [0, P('armsFolded', 'proud', 15)],
          [tLikes, P('shrug', 'happy', 15)],
        ]),
        {
          x: 180,
          a: tMade,
          out: tH - 0.3,
          h: 230,
        },
      );
      s += Board.kid(t, 'rehab', P('think', 'puzzled', -15), {
        x: 1770,
        a: tWhy - 0.2,
        out: tH - 0.3,
        h: 260,
      });
      // one question that the pie cannot answer quickly
      const two = W.fadeIn(t, tTwo) * (1 - W.fadeIn(t, tToday));
      let p = C.pie(640, 540, 330, D.total);
      const mid = [80 + 60 + 60, 80 + 60 + 120 + 50];
      p += g(
        two,
        mid
          .map((d) => {
            const [x, y] = C.pt(640, 540, 200, d);
            return HUD.T(x, y + 40, '?', { size: 130 });
          })
          .join(''),
      );
      s += g(W.fadeIn(t, tH), p);
      s += HUD.timedPill(t, 960, 120, 'Which club got the most votes?', tQ, {
        tone: 'dark',
        size: 72,
      });
      s += ink(t, tTwo, 1130, 340, 'Two slices look', { j: 1, size: 60 });
      s += ink(t, tTwo + 0.5, 1130, 414, 'almost the same.', { j: 1, size: 60 });
      s += HUD.timedPill(t, 1350, 505, 'The pie is not wrong', tNot, {
        tone: 'green',
        size: 52,
        out: tToday - 0.1,
      });
      s += HUD.timedPill(t, 1350, 605, 'Why does it not help?', tHelp, {
        tone: 'red',
        size: 52,
        out: tToday - 0.1,
      });
      s += HUD.timedPill(t, 1350, 580, 'Today we find out', tToday, { tone: 'brass', size: 62 });
      s += Board.kid(
        t,
        'hussein',
        by(t, [
          [0, P('point', 'happy', -15)],
          [tSt, P('think', 'puzzled', -15)],
        ]),
        {
          x: 1210,
          a: tH,
          h: 240,
        },
      );
      s += Board.kid(t, 'rehab', P('think', 'puzzled', -15), { x: 1440, a: tSt, h: 240 });
      s += Board.kid(
        t,
        'omar',
        by(t, [
          [0, P('stand', 'surprised', -15)],
          [tNob, P('shrug', 'oops', -15)],
        ]),
        {
          x: 1670,
          a: tSt + 0.3,
          h: 240,
        },
      );
      return s;
    },
  });
})();
