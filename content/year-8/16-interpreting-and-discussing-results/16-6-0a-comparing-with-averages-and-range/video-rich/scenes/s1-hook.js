// Scene 1, hook: one place in the team. Eslam has 84 points and a speech, Hadeer has 65; but he played seven
// games and she played five.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tOne = S.said('one more player'),
        tTwo = S.said('and two players'),
        tHa = S.said('Hadeer and Eslam'),
        tEs = S.said('and Eslam Aya'),
        tAya = S.said('Aya is'),
        tSp = S.said('Eslam has a'),
        t84 = S.said('This year I'),
        t65 = S.said('Hadeer scored'),
        tCh = S.said('So choose'),
        tGood = S.said('It sounds'),
        tAsk = S.said('But Aya asks'),
        tHow = S.said('How many games'),
        t7 = S.said('Eslam played'),
        t5 = S.said('Hadeer played'),
        tOh = S.said('Oh'),
        tWho = S.said('So who'),
        tTod = S.said('Today we');
      let s = Board.board(t);
      s += Draw.court();
      s += Draw.ball(
        330,
        850 - 90 * Math.abs(Math.sin(t * 3)) * (1 - W.fadeIn(t, tSp)),
        0.9,
        t * 40,
      );
      s += HUD.timedPill(t, 960, 100, 'the big match: Thursday', 0.6, {
        tone: 'dark',
        size: 60,
        out: tTwo - 0.1,
      });
      s += g(W.fadeIn(t, tOne), Draw.shirt(960, 380, 1.05));
      s += HUD.timedPill(t, 960, 100, 'one shirt, two players', tTwo, {
        tone: 'brass',
        size: 58,
        out: tSp - 0.1,
      });
      const big = (x, a, n, col) =>
        g(
          W.fadeIn(t, a),
          HUD.T(x, 260, String(n), { size: 170, fill: col }) +
            HUD.T(x, 330, 'points', { size: 50, fam: 'Inter', weight: 500, fill: W.INK2 }),
        );
      s += big(1500, t84, 84, W.SKY_D) + big(480, t65, 65, W.SKY_D);
      s += HUD.timedPill(t, 1500, 420, '7 games', t7, { tone: 'red', size: 60 });
      s += HUD.timedPill(t, 480, 420, '5 games', t5, { tone: 'red', size: 60 });
      const pill = (a, out, txt, tone, size = 58) =>
        HUD.timedPill(t, 960, 100, txt, a, { tone, size, out });
      s += pill(tCh, tGood - 0.1, 'So choose me!', 'sky', 64);
      s += pill(tGood, tAsk - 0.1, 'sounds good …', 'plain');
      s += pill(tHow, tOh - 0.1, 'How many games?', 'dark', 64);
      s += pill(tWho, tTod - 0.1, 'who is really better?', 'dark');
      s += pill(tTod, null, 'Today: be fair', 'green', 68);
      const kid = (id, x, a, list, h = 440) => Board.kid(t, id, by(t, list), { x, a, h, y: 930 });
      s += kid('hadeer', 560, tHa, [
        [0, P('stand', 'happy', 10)],
        [t84, P('stand', 'deadpan', 15)],
        [t5, P('stand', 'happy', 10)],
      ]);
      s += kid('eslam', 1420, tEs, [
        [0, P('stand', 'happy', -10)],
        [tSp, P('present', 'proud', -10)],
        [tCh, P('pointUp', 'happy', -10)],
        [tHow, P('think', 'thinking', -10)],
        [tOh, P('stand', 'surprised', -10)],
      ]);
      s += kid('aya', 960, tAya, [
        [0, P('stand', 'happy', 0)],
        [tSp, P('think', 'thinking', 10)],
        [tAsk, P('pointUp', 'explaining', 10)],
        [tOh, P('think', 'puzzled', 0)],
        [tTod, P('stand', 'happy', 0)],
      ]);
      return s;
    },
  });
})();
