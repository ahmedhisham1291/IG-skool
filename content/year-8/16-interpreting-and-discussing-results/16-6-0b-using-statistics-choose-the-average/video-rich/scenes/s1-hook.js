// Scene 1, hook: one list of pocket money, three answers. Aya says 100, Mum says 50, Eslam says 70, and all
// three are right.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tAsk = S.said('So she asks'),
        tMum = S.said('Then she goes'),
        a100 = S.said('Mum the average'),
        a50 = S.said('No Aya'),
        tEs = S.said('Then Eslam'),
        a70 = S.said('The average is seventy'),
        tOne = S.said('One list'),
        tThree = S.said('Three answers'),
        tWho = S.said('So who is'),
        tAll = S.said('All three'),
        tHow = S.said('How can'),
        tTod = S.said('Today we');
      let s = Board.board(t);
      s += Draw.kitchen();
      // the list on the wall
      s += g(
        W.fadeIn(t, tAsk),
        `<rect x="770" y="170" width="380" height="560" rx="12" fill="#FFFFFF" stroke="#0A1A30" stroke-width="6"/>` +
          HUD.T(960, 234, 'pounds a week', { size: 44, fam: 'Inter', weight: 500, fill: W.INK2 }),
      );
      D.money.forEach((v, i) => {
        s += g(
          W.fadeIn(t, tAsk + 0.4 + i * 0.3),
          HUD.T(960, 304 + i * 66, String(v), { size: 62 }),
        );
      });
      const ans = (x, a, n, out) =>
        HUD.bubble(t, a, `${n} pounds`, x, 170, x, 440, { size: 62, out });
      s += ans(380, a100, 100, null);
      s += ans(1540, a50, 50, tEs - 0.1);
      s += ans(1540, a70, 70, null);
      // Mum's answer stays as a note next to the list when Eslam speaks
      s += g(
        W.fadeIn(t, tEs),
        HUD.pill(960, 100, 'Mum: 50 pounds', 1, { ...HUD.tones.plain, size: 50 }),
      );
      const pill = (a, out, txt, tone, size = 56) =>
        HUD.timedPill(t, 960, 850, txt, a, { tone, size, out });
      s += pill(tOne, tThree - 0.1, '1 list', 'dark', 66);
      s += pill(tThree, tWho - 0.1, '3 answers', 'dark', 66);
      s += pill(tWho, tAll - 0.1, 'who tells the truth?', 'dark');
      s += pill(tAll, tHow - 0.1, 'all three are right!', 'green', 60);
      s += pill(tHow, tTod - 0.1, 'How can that be?', 'dark');
      s += pill(tTod, null, 'Today we find out', 'green');
      s += Board.kid(
        t,
        'aya',
        by(t, [
          [0, P('stand', 'happy', 10)],
          [a100, P('present', 'happy', 15)],
          [a50, P('stand', 'surprised', 15)],
          [tWho, P('think', 'thinking', 10)],
          [tAll, P('stand', 'surprised', 10)],
          [tTod, P('stand', 'happy', 10)],
        ]),
        { x: 380, a: 0.4, h: 480, y: 930 },
      );
      s += g(
        W.fadeIn(t, tMum) * (1 - W.fadeIn(t, tEs - 0.1)),
        // Mum is outside the picture: only her cup of tea is on the table
        `<path d="M 1480 760 h 120 v -80 h -120 Z" fill="#3E8FC7" stroke="#0A1A30" stroke-width="6" stroke-linejoin="round"/><path d="M 1600 700 q 44 0 36 34 q -8 22 -36 18" fill="none" stroke="#0A1A30" stroke-width="10"/><path d="M 1515 655 q -14 -22 0 -44 M 1562 655 q -14 -22 0 -44" fill="none" stroke="#9AA6B5" stroke-width="7" stroke-linecap="round"/>` +
          HUD.T(1540, 850, 'Mum', { size: 64 }),
      );
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('think', 'thinking', -10)],
          [a70, P('pointUp', 'happy', -10)],
          [tWho, P('shrug', 'puzzled', 0)],
          [tAll, P('stand', 'happy', -10)],
        ]),
        { x: 1540, a: tEs, h: 480, y: 930 },
      );
      return s;
    },
  });
})();
