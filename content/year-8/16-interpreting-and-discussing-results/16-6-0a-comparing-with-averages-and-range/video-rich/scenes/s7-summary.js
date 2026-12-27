// Scene 7: the summary, then the shirt goes to Hadeer, and Eslam gets a microphone.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const t1 = S.said('To compare'),
        t2 = S.said('For the mean'),
        t3 = S.said('When the groups'),
        t4 = S.said('For the range'),
        t5 = S.said('A small range'),
        t6 = S.said('A large range'),
        tSo = S.said('So Aya'),
        tEs = S.said('And Eslam'),
        tJob = S.said('He gets'),
        tSp = S.said('He is very');
      let s = Board.board(t);
      const pill = (a, y, txt, tone, size = 54) =>
        HUD.timedPill(t, 960, y, txt, a, { tone, size, out: tSo - 0.2 });
      s += pill(t1, 105, 'compare: an average and the range', 'dark', 58);
      s += pill(t2, 245, 'mean: add up, then divide by how many', 'green', 54);
      s += pill(t3, 385, 'different sizes? Means, not totals', 'red', 54);
      s += pill(t4, 525, 'range: largest − smallest', 'sky', 54);
      s += pill(t5, 665, 'small range: more consistent', 'green', 54);
      s += pill(t6, 805, 'large range: more varied', 'brass', 54);
      const on = W.fadeIn(t, tSo);
      s += g(on, Draw.court());
      const u = K.ease.io(K.prog(t, tSo + 0.3, 1.3));
      const top = (a, out, txt, tone, size = 64) =>
        HUD.timedPill(t, 960, 110, txt, a, { tone, size, out });
      s += Board.kid(
        t,
        'aya',
        by(t, [
          [0, P('present', 'happy', -10)],
          [tEs, P('stand', 'happy', 10)],
        ]),
        { x: 960, a: tSo, h: 460, y: 930 },
      );
      s += Board.kid(t, 'hadeer', P('cheer', 'happy', 10), { x: 560, a: tSo, h: 460, y: 930 });
      s += g(on, Draw.shirt(K.lerp(960, 560, u), K.lerp(330, 340, u), 0.85, u > 0.6 ? '13' : '?'));
      s += top(tSo, tEs - 0.1, 'Hadeer is in the team', 'green');
      s += top(tEs, tJob - 0.1, 'And Eslam?', 'dark');
      s += top(tJob, null, 'the voice of the team', 'green');
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('stand', 'happy', -10)],
          [tJob, P('pointUp', 'proud', -10)],
        ]),
        { x: 1420, a: tEs, h: 460, y: 930 },
      );
      s += HUD.bubble(t, tSp, 'Ladies and gentlemen …', 1500, 270, 1440, 470, { size: 50 });
      return s;
    },
  });
})();
