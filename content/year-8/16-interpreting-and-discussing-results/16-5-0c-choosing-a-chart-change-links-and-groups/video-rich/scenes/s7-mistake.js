// Scene 7, the common mistake: the scores in boxes. The bar says three students scored in the twenties,
// not which scores. The stem-and-leaf diagram answers: 27 twice.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const G = Plot({
    x: 230,
    y: 770,
    w: 900,
    h: 560,
    x0: 10,
    x1: 50,
    y0: 0,
    y1: 6,
    xt: [10, 20, 30, 40, 50],
    yt: [0, 1, 2, 3, 4, 5, 6],
    across: 'Score, s (10 ≤ s < 20 and so on)',
    up: 'Frequency',
  });
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tPut = S.said('She puts'),
        tNeat = S.said('It looks very'),
        tQ = S.said('How many students'),
        tBar = S.said('Rehab looks'),
        t3 = S.said('It says three'),
        tBut = S.said('But which'),
        tHide = S.said('The box hides'),
        tOmar = S.said('Omar holds'),
        tSoup = S.said('Soup and a'),
        tBack = S.said('Go back'),
        tSt = S.said('Look at stem'),
        tL = S.said('Leaf seven and'),
        tL2 = S.said('leaf seven Two'),
        tTwo = S.said('Two students'),
        tAsk = S.said('So ask first'),
        tEvery = S.said('Do I need'),
        tShape = S.said('or just the');
      let s = Board.board(t, { label: t < tQ ? 'Rehab’s chart' : '' });
      const one = 1 - W.fadeIn(t, tBack - 0.1, 0.4);
      let a = G.ys(1) + G.across(1) + G.up(1) + G.xs(1) + G.zig(0);
      D.leaves.forEach((l, i) => {
        a += G.bar(
          10 + i * 10,
          20 + i * 10,
          l.length,
          K.ease.io(K.prog(t, tPut + 0.3 + i * 0.35, 0.8)),
          i === 1 && t > tBar ? '#F0C96A' : '#BBD9F0',
        );
      });
      a += g(W.fadeIn(t, t3), HUD.T(G.X(25), G.Y(3) - 22, '3', { size: 72, fill: W.SKY_D }));
      a += g(W.fadeIn(t, tBut), HUD.T(G.X(25), G.Y(1.2), '?', { size: 170, fill: W.RED_D }));
      s += g(one, a);
      s += g(
        W.fadeIn(t, tBack),
        StemLeaf(330, 320, 130, {
          hi: t > tSt && t < tAsk ? 1 : -1,
          hot: (i) => (i === 2 && t > tL) || (i === 3 && t > tL2),
          w: 800,
        }) +
          `<rect x="250" y="800" width="850" height="90" rx="20" fill="#FBF4E6" stroke="${W.BRASS_D}" stroke-width="5"/>` +
          HUD.T(675, 862, 'Key: 2 | 7 means 27 marks', { size: 56 }),
      );
      s += HUD.timedPill(t, 960, 90, 'How many students scored exactly 27?', tQ, {
        tone: 'dark',
        size: 56,
      });
      const PX = 1510;
      const pill = (at, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at, { tone, size, out });
      s += pill(tNeat, tQ - 0.1, 260, 'It looks very neat', 'sky', 58);
      s += pill(t3, tOmar - 0.1, 240, '3 in the twenties', 'brass', 58);
      s += pill(tBut, tOmar - 0.1, 360, 'but which scores?', 'red', 56);
      s += ink(t, tHide, PX, 470, 'The box hides them.', {
        size: 48,
        anchor: 'middle',
        fill: W.INK2,
        out: tOmar - 0.1,
      });
      s += g(
        W.fadeIn(t, tSoup) * (1 - W.fadeIn(t, tBack - 0.1, 0.4)),
        Draw.soup(PX, 530, 0.85, t) + Draw.fork(PX + 50, 270, 0.62, 160),
      );
      s += pill(tL, tAsk - 0.1, 260, '27 and 27', 'sky', 66);
      s += pill(tTwo, tAsk - 0.1, 400, '2 students', 'green', 72);
      s += pill(tAsk, null, 230, 'Ask first:', 'dark', 60);
      s += pill(tEvery, null, 360, 'every value?', 'green', 60);
      s += pill(tShape, null, 480, 'or just the shape?', 'brass', 56);
      s += Board.kid(
        t,
        'rehab',
        by(t, [
          [0, H('pencil', 'proud', -15)],
          [tBar, P('think', 'thinking', -15)],
          [tBut, P('shrug', 'puzzled', -15)],
          [tBack, P('point', 'happy', -15)],
        ]),
        { x: 1390, a: 0.4, h: 270 },
      );
      s += Board.kid(
        t,
        'omar',
        by(t, [
          [0, H('fork', 'smug', -15)],
          [tBack, P('thumbsUp', 'happy', -15)],
        ]),
        {
          x: 1690,
          a: tOmar - 0.2,
          h: 270,
        },
      );
      return s;
    },
  });
})();
