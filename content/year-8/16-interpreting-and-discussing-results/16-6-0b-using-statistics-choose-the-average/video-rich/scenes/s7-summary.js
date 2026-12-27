// Scene 7: the three averages and their jobs, then Mum's envelope with 70 pounds and Eslam's cake.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const m1 = S.said('The mode comes'),
        g1 = S.said('It is good for'),
        m2 = S.said('The median is'),
        g2 = S.said('It is good when one'),
        m3 = S.said('The mean uses'),
        g3 = S.said('It is good when the values'),
        tT = S.said('In a frequency'),
        tN = S.said('not by the'),
        tS = S.said('And always'),
        tSo = S.said('So what'),
        t70 = S.said('Mum gave'),
        tEs = S.said('And she gave');
      let s = Board.board(t);
      const off = 1 - W.fadeIn(t, tT - 0.2);
      const card = (x, a, b, name, line, job, col) =>
        g(
          W.fadeIn(t, a) * off,
          `<rect x="${x}" y="90" width="560" height="760" rx="28" fill="${col}"/>` +
            HUD.T(x + 280, 200, name, { size: 88 }) +
            HUD.T(x + 280, 300, line, { size: 48, fam: 'Inter', weight: 500 }) +
            g(W.fadeIn(t, b), HUD.pill(x + 280, 760, job, 1, { ...HUD.tones.dark, size: 46 })),
        );
      s += card(80, m1, g1, 'mode', 'comes most often', 'shoe sizes', '#E3F6EF');
      s += g(W.fadeIn(t, g1) * off, Draw.shoe(360, 620, 1.5, 37, '#7FD1B0'));
      s += card(680, m2, g2, 'median', 'the middle, in order', 'one value far away', '#E8F2FA');
      s += g(
        W.fadeIn(t, g2) * off,
        `<path d="M 730 560 H 1190" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>` +
          [760, 800, 840, 880, 1160]
            .map(
              (x, i) =>
                `<circle cx="${x}" cy="534" r="20" fill="${i === 2 ? '#7FD1B0' : i === 4 ? '#F08D7E' : '#E8B33F'}" stroke="#0A1A30" stroke-width="5"/>`,
            )
            .join(''),
      );
      s += card(1280, m3, g3, 'mean', 'uses every value', 'values close together', '#FBF4E6');
      s += g(
        W.fadeIn(t, g3) * off,
        `<path d="M 1330 560 H 1790" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>` +
          [1470, 1512, 1554, 1596, 1638]
            .map(
              (x) =>
                `<circle cx="${x}" cy="534" r="20" fill="#E8B33F" stroke="#0A1A30" stroke-width="5"/>`,
            )
            .join(''),
      );
      const pill = (a, out, y, txt, tone, size = 58) =>
        HUD.timedPill(t, 960, y, txt, a, { tone, size, out });
      s += pill(tT, tSo - 0.2, 230, 'table: divide by the total of the frequencies', 'green', 56);
      s += pill(tN, tSo - 0.2, 390, 'not by the number of rows', 'red', 56);
      s += pill(tS, tSo - 0.2, 600, 'always say which average you use', 'dark', 60);
      const on = W.fadeIn(t, tSo);
      s += g(on, Draw.kitchen());
      s += pill(tSo, t70 - 0.1, 120, 'what happened to Aya?', 'dark', 62);
      s += pill(t70, tEs - 0.1, 120, '70 pounds: the median!', 'green', 62);
      s += pill(tEs, null, 120, 'and cake for Eslam', 'green', 62);
      s += Board.kid(
        t,
        'aya',
        by(t, [
          [0, P('stand', 'happy', 10)],
          [t70, P('cheer', 'happy', 10)],
        ]),
        { x: 480, a: tSo, h: 480, y: 930 },
      );
      s += g(W.fadeIn(t, t70), Draw.envelope(800, 640, 1.1, '70'));
      s += Board.kid(t, 'eslam', P('cheer', 'excited', -10), {
        x: 1500,
        a: tEs - 0.3,
        h: 480,
        y: 930,
      });
      s += g(W.fadeIn(t, tEs), Draw.cake(1190, 750, 1.15));
      return s;
    },
  });
})();
