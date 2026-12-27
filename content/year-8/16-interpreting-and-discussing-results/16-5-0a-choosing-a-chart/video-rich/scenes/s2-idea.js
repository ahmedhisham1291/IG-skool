// Scene 2, the idea: a chart is a tool, like a fork or a spoon. The question comes first, then the
// tool that answers it. The one set of data for the whole lesson: the club votes of 8A and 8B.
(() => {
  const W = Work;
  const { P, H, by, ink, g, table } = St;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tSoup = S.said('He has a bowl'),
        tFork = S.said('and a fork'),
        tGood = S.said('The fork is'),
        tBut = S.said('But it is no good'),
        tSpoon = S.said('He needs a spoon'),
        tTool = S.said('A chart is a tool'),
        tPic = S.said('It is a picture'),
        tEach = S.said('Each chart is'),
        tNot = S.said('So do not start'),
        tStart = S.said('Start with the question'),
        tPick = S.said('Then pick'),
        tTry = S.said("Let's try"),
        tVotes = S.said('We have the club'),
        tFour = S.said('We will ask'),
        tDiff = S.said('And each time');
      let s = Board.board(t, { label: t < tTool ? 'Lunch' : '' });
      const lunch = 1 - W.fadeIn(t, tTool - 0.2, 0.4);
      s += g(
        lunch,
        `<rect x="640" y="720" width="1100" height="44" rx="12" fill="#A8713A" stroke="#0A1A30" stroke-width="5"/><path d="M 720 764 V 930 M 1660 764 V 930" stroke="#0A1A30" stroke-width="16"/>` +
          g(W.fadeIn(t, tSoup), Draw.soup(1190, 722, 1.45, t)) +
          g(W.fadeIn(t, tFork) * (1 - W.fadeIn(t, tSpoon)), Draw.fork(800, 520, 1.1, 14)) +
          g(W.fadeIn(t, tSpoon), Draw.spoon(800, 520, 1.1, 14)) +
          HUD.timedPill(t, 800, 250, 'a good fork', tGood, {
            tone: 'green',
            size: 54,
            out: tBut - 0.1,
          }) +
          HUD.timedPill(t, 800, 250, 'not for soup!', tBut, {
            tone: 'red',
            size: 58,
            out: tSpoon - 0.1,
          }) +
          HUD.timedPill(t, 800, 250, 'the right tool', tSpoon, { tone: 'green', size: 58 }),
      );
      s += Board.kid(
        t,
        'omar',
        by(t, [
          [0, P('stand', 'happy', 15)],
          [tFork, H('fork', 'happy', 15)],
          [tBut, H('fork', 'puzzled', 15)],
          [tSpoon, H('spoon', 'happy', 15)],
        ]),
        { x: 360, a: 0.8, out: tTool - 0.3, h: 470, y: 920 },
      );
      // a chart is a tool
      s += g(
        W.fadeIn(t, tTool) * (1 - W.fadeIn(t, tNot - 0.2, 0.4)),
        HUD.T(960, 200, 'A chart is a tool', { size: 110 }) +
          Draw.fork(460, 530, 1.15) +
          Draw.spoon(720, 530, 1.15) +
          HUD.T(910, 550, '=', { size: 110, fill: W.INK2 }) +
          `<g transform="translate(1030 330)">${[190, 290, 130]
            .map((h, i) => Charts.rect(i * 150, 380 - h, 110, h, Charts.SLICE[i], 5))
            .join(
              '',
            )}<path d="M -20 40 V 380 H 450" fill="none" stroke="${W.INK}" stroke-width="7"/></g>` +
          ink(t, tPic, 960, 800, 'a picture that answers a question about data', {
            size: 56,
            anchor: 'middle',
            fill: W.INK2,
          }) +
          HUD.timedPill(t, 960, 890, 'Each chart is good at one job', tEach, {
            tone: 'brass',
            size: 56,
          }),
      );
      // question first, then the tool
      const card = (at, y, n, txt, col) =>
        g(
          W.fadeIn(t, at),
          `<rect x="330" y="${y}" width="1260" height="190" rx="28" fill="${col}" stroke="${W.INK}" stroke-width="5"/>` +
            `<circle cx="450" cy="${y + 95}" r="56" fill="${W.INK}"/>` +
            HUD.T(450, y + 122, String(n), { size: 76, fill: '#FFFFFF' }) +
            HUD.T(560, y + 118, txt, { size: 72, anchor: 'start' }),
        );
      s += g(
        W.fadeIn(t, tNot) * (1 - W.fadeIn(t, tTry - 0.2, 0.4)),
        HUD.timedPill(t, 960, 170, 'Do not start with the chart', tNot, {
          tone: 'red',
          size: 66,
          out: tStart - 0.1,
        }) +
          HUD.timedPill(t, 960, 170, 'Start with the question', tStart, {
            tone: 'dark',
            size: 72,
          }) +
          card(tStart, 330, 1, 'What is the question?', '#FBF4E6') +
          card(tPick, 590, 2, 'Which chart answers it?', '#E8F2FA'),
      );
      // the data
      s += g(
        W.fadeIn(t, tTry),
        HUD.T(960, 130, 'The club votes', { size: 80 }) +
          table(t, {
            x: 330,
            y: 200,
            rh: 100,
            hh: 92,
            size: 66,
            hs: 46,
            cols: [
              { w: 520, head: 'Club', at: tTry },
              { w: 370, head: '8A', at: S.said('eight A and') },
              { w: 370, head: '8B', at: S.said('eight B We') },
            ],
            rows: D.clubs.map((c, i) => [c, D.a[i], D.b[i]]),
            at: (r, c) => [tVotes, S.said('eight A and'), S.said('eight B We')][c] + r * 0.12,
          }) +
          HUD.timedPill(t, 960, 790, '4 questions', tFour, {
            tone: 'dark',
            size: 66,
            out: tDiff - 0.1,
          }) +
          HUD.timedPill(t, 960, 790, 'A different tool each time', tDiff, {
            tone: 'brass',
            size: 66,
          }),
      );
      s += Board.kid(t, 'rehab', P('point', 'happy', -10), { x: 1760, a: tFour, h: 280 });
      return s;
    },
  });
})();
