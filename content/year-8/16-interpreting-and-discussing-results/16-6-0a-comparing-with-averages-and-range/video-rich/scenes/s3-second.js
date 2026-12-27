// Scene 3: Eslam's seven games, 84 coins in one pile, shared into seven: 12. The means are 13 and 12.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const H = 29,
    WD = 118,
    Y = 830;
  const X = (i) => 140 + i * 150;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tSev = S.said('He has seven'),
        n = ['Four', 'Twenty Nine', 'Nine', 'Eighteen', 'Six', 'Twenty-two', 'And five'].map((p) =>
          S.said(p),
        ),
        tMix = S.said('What a mix'),
        tPile = S.said('Put all'),
        t84 = S.said('That is eighty-four'),
        tSh = S.said('Share them'),
        tHow = S.said('How many games'),
        t7 = S.said('Seven not'),
        tDiv = S.said('Eighty-four divided'),
        tIs = S.said('is twelve', tDiv),
        tSo = S.said('So his mean'),
        tCmp = S.said('Compare the'),
        c1 = S.said('Hadeer has'),
        c2 = S.said('Eslam has twelve'),
        tOn = S.said('On average'),
        tChk = S.said('Eslam checks');
      let s = Board.board(t);
      const pile = W.fadeIn(t, tPile, 0.8),
        back = W.fadeIn(t, tIs, 0.8),
        last = 1 - W.fadeIn(t, tCmp - 0.2);
      let a = `<path d="M 60 ${Y + 3} H 1130" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>`;
      D.eslam.forEach((v, i) => {
        const up = K.ease.out(K.prog(t, n[i] - 0.1, 0.6));
        a += g(
          1 - pile,
          Draw.tower(X(i), Y, Math.round(up * v), WD, H) +
            g(W.fadeIn(t, n[i] + 0.2), HUD.T(X(i), Y + 74, String(v), { size: 56 })),
        );
        a += g(
          back,
          Draw.tower(X(i), Y, 12, WD, H, (c) => (c === 11 ? '#5FC79B' : undefined)) +
            HUD.T(X(i), Y + 74, '12', { size: 56, fill: W.GREEN_D }),
        );
      });
      a += g(pile * (1 - back), Draw.pile(595, Y, D.pileE, 78));
      a += g(
        back,
        `<path d="M 60 ${Y - 12 * H} H 1130" stroke="${W.GREEN_D}" stroke-width="8" stroke-dasharray="22 14"/>`,
      );
      s += g(last, a);
      const pill = (at, out, y, txt, tone, size = 58) =>
        HUD.timedPill(t, 1520, y, txt, at, { tone, size, out });
      s += pill(tSev, tPile - 0.1, 130, 'Eslam: 7 games', 'dark', 60);
      s += pill(tMix, tPile - 0.1, 270, 'what a mix!', 'red', 60);
      s += pill(tPile, tCmp - 0.2, 130, 'one big pile', 'brass', 60);
      s += pill(t84, tCmp - 0.2, 265, '84 coins', 'sky', 64);
      s += pill(tHow, t7 - 0.1, 400, 'how many games?', 'dark', 52);
      s += pill(t7, tDiv - 0.1, 400, '7, not 5', 'red', 62);
      s += pill(tDiv, tIs - 0.1, 400, '84 ÷ 7', 'sky', 70);
      s += pill(tIs, tCmp - 0.2, 400, '84 ÷ 7 = 12', 'green', 68);
      s += pill(tSo, tCmp - 0.2, 530, 'mean: 12 points a game', 'green', 44);
      // the two means side by side
      s += g(
        W.fadeIn(t, tCmp),
        `<path d="M 180 ${Y + 3} H 1130" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>` +
          HUD.T(655, 130, 'points in one game, on average', {
            size: 52,
            fam: 'Inter',
            weight: 500,
            fill: W.INK2,
          }),
      );
      s += g(
        W.fadeIn(t, c1),
        Draw.tower(420, Y, 13, 230, 42, (c) => (t > tOn && c === 12 ? '#5FC79B' : undefined)) +
          HUD.T(420, Y + 78, 'Hadeer: 13', { size: 60 }),
      );
      s += g(
        W.fadeIn(t, c2),
        Draw.tower(890, Y, 12, 230, 42) + HUD.T(890, Y + 78, 'Eslam: 12', { size: 60 }),
      );
      s += HUD.timedPill(t, 1520, 140, 'one more point', tOn, { tone: 'green', size: 60 });
      s += HUD.timedPill(t, 1520, 275, 'in each game', tOn + 1.4, { tone: 'green', size: 60 });
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('present', 'happy', -10)],
          [tMix, P('stand', 'happy', -10)],
          [tHow, P('count', 'thinking', -10)],
          [tSo, P('stand', 'happy', -10)],
          [tCmp, P('think', 'thinking', -20)],
          [tChk, P('puzzled', 'puzzled', -20)],
        ]),
        { x: 1620, a: 0.4, h: 330 },
      );
      return s;
    },
  });
})();
