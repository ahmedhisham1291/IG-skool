// Scene 2, the idea again: the question picks the tool. Weeks are not parts of a whole, so a pie is
// the wrong tool. Three new kinds of question: change over time, two things together, spread.
(() => {
  const W = Work;
  const { P, g } = St;
  const icon = [
    // change over time: a line that goes up
    `<path d="M 0 0 V 170 H 260" fill="none" stroke="#0F2542" stroke-width="6"/><path d="M 30 140 L 90 110 L 150 50 L 220 26" fill="none" stroke="#1C6FB7" stroke-width="9"/>`,
    // two things together: dots
    `<path d="M 0 0 V 170 H 260" fill="none" stroke="#0F2542" stroke-width="6"/>` +
      [
        [40, 140],
        [80, 104],
        [110, 118],
        [150, 70],
        [190, 58],
        [226, 24],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#C8504F"/>`)
        .join(''),
    // spread: touching bars
    `<path d="M 0 0 V 170 H 260" fill="none" stroke="#0F2542" stroke-width="6"/>` +
      [60, 140, 110, 40]
        .map(
          (h, i) =>
            `<rect x="${10 + i * 58}" y="${170 - h}" width="58" height="${h}" fill="#F0C96A" stroke="#0F2542" stroke-width="4"/>`,
        )
        .join(''),
  ];
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tTool = S.said('A chart is a tool'),
        tAns = S.said('It answers a'),
        tPie = S.said('A pie chart shows'),
        tBut = S.said('But week three'),
        tSo = S.said('So a pie chart'),
        tLast = S.said('Last time'),
        tNow = S.said('Now we have'),
        q = [S.said('How does something'), S.said('Do two things'), S.said('And how are')],
        tEach = S.said('Each one needs'),
        tFix = S.said("Let's fix");
      let s = Board.board(t);
      s += g(
        1 - W.fadeIn(t, tPie - 0.2, 0.4),
        Draw.soup(1120, 820, 1.5, t) +
          Draw.fork(660, 600, 1.2, -14) +
          HUD.timedPill(t, 960, 140, 'A chart is a tool', tTool, { tone: 'dark', size: 74 }) +
          HUD.timedPill(t, 960, 270, 'It answers a question', tAns, { tone: 'brass', size: 60 }),
      );
      const pie = W.fadeIn(t, tPie) * (1 - W.fadeIn(t, tLast - 0.2, 0.4));
      s += g(
        pie,
        Charts.pie(560, 540, 270, [3, 4, 2, 5]) +
          HUD.T(560, 200, 'parts of one whole', { size: 60, fill: W.GREEN_D }) +
          g(
            W.fadeIn(t, tBut),
            [3, 5]
              .map(
                (n, i) =>
                  `<rect x="${1060 + i * 380}" y="380" width="300" height="230" rx="24" fill="#FFFFFF" stroke="${W.INK}" stroke-width="5"/><rect x="${1060 + i * 380}" y="380" width="300" height="64" rx="24" fill="${W.SKY_D}"/>` +
                  HUD.T(1210 + i * 380, 428, 'Week', { size: 42, fill: '#FFFFFF' }) +
                  HUD.T(1210 + i * 380, 566, String(n), { size: 110 }),
              )
              .join('') + HUD.T(1400, 200, 'not parts of each other', { size: 56, fill: W.RED_D }),
          ) +
          HUD.timedPill(t, 1400, 760, 'the wrong tool here', tSo, { tone: 'red', size: 60 }),
      );
      s += HUD.timedPill(t, 960, 460, 'Last time: comparing and sharing', tLast, {
        tone: 'sky',
        size: 66,
        out: tNow - 0.1,
      });
      const TXT = [
        ['How does it change', 'over time?'],
        ['Do two things', 'go together?'],
        ['How are the values', 'spread out?'],
      ];
      s += HUD.timedPill(t, 960, 130, '3 new kinds of question', tNow, { tone: 'dark', size: 70 });
      TXT.forEach((l, i) => {
        const x = 110 + i * 580;
        s += g(
          W.fadeIn(t, q[i]),
          `<rect x="${x}" y="240" width="540" height="480" rx="28" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="5"/>` +
            HUD.T(x + 270, 330, l[0], { size: 52 }) +
            HUD.T(x + 270, 400, l[1], { size: 52 }) +
            `<g transform="translate(${x + 140} 480)">${icon[i]}</g>`,
        );
      });
      s += HUD.timedPill(t, 900, 830, 'Each one needs its own tool', tEach, {
        tone: 'brass',
        size: 60,
        out: tFix - 0.1,
      });
      s += HUD.timedPill(t, 900, 830, 'One slide at a time', tFix, { tone: 'green', size: 60 });
      s += Board.kid(t, 'omar', P('point', 'happy', -10), { x: 1770, a: tEach, h: 200 });
      return s;
    },
  });
})();
