// Scene 1, hook: the pencil pot is empty. Youssef asks 20 students how many pencils they lost;
// Eslam lost 17 and says that is normal. The twenty answers are only a long list.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const FLY = [
    [700, 330, -24, '#E8B33F'],
    [1230, 300, 18, '#5DAE5B'],
    [610, 600, 12, '#C8504F'],
    [1330, 560, -14, '#3E86BD'],
  ];
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tMys = S.said('Year 8 has'),
        tWhere = S.said('Where do all'),
        tAsk = S.said('So Youssef asks'),
        tHow = S.said('How many pencils'),
        tEs = S.said('Eslam lost'),
        t17 = S.said('seventeen', tEs),
        tLaugh = S.said('Everybody laughs'),
        tNorm = S.said('Eslam says'),
        tAll = S.said('Everybody loses'),
        tIs = S.said('Is he right'),
        tHere = S.said('Here are all'),
        tJust = S.said('It is just'),
        tCan = S.said('Can you see'),
        tNei = S.said('Neither can'),
        tToday = S.said('Today we find');
      let s = Board.board(t, { label: 'The pencil mystery' });
      s += g(
        1 - W.fadeIn(t, tAsk - 0.2, 0.4),
        Draw.pot(960, 850, 1.5) +
          FLY.map(([x, y, r, c], i) => {
            const u = K.prog(t, tWhere + i * 0.25, 1.6);
            return g(
              1 - u,
              Draw.pencil(x + (x < 960 ? -1 : 1) * 420 * u, y - 160 * u, 1.15, r, c),
            );
          }).join('') +
          HUD.timedPill(t, 960, 150, 'Where do all the pencils go?', tWhere, {
            tone: 'dark',
            size: 64,
          }) +
          HUD.T(330, 440, 'Youssef', { size: 60, fill: W.INK2 }) +
          Board.kid(
            t,
            'youssef',
            t < tMys ? P('wave', 'happy', 20) : P('think', 'puzzled', 20),
            { x: 330, a: 0, h: 400, y: 900 },
          ),
      );
      const k2 = W.fadeIn(t, tAsk) * (1 - W.fadeIn(t, tHere - 0.2, 0.4));
      s += g(
        k2,
        HUD.timedPill(t, 960, 130, '20 students, one question', tAsk + 0.4, {
          tone: 'sky',
          size: 58,
        }) +
          ink(t, tHow, 960, 290, 'How many pencils did you lose this year?', {
            j: 1,
            size: 72,
            anchor: 'middle',
          }) +
          HUD.bubble(t, t17, '17!', 1160, 430, 1010, 570, { size: 100, out: tNorm }) +
          HUD.bubble(t, tNorm, 'That is normal!', 560, 450, 850, 600, { size: 62 }) +
          ink(t, tAll, 560, 600, '“Everybody loses', { size: 44, fill: W.INK2, anchor: 'middle' }) +
          ink(t, tAll + 0.4, 560, 656, 'that many.”', { size: 44, fill: W.INK2, anchor: 'middle' }) +
          HUD.timedPill(t, 1440, 560, 'Is he right?', tIs, { tone: 'dark', size: 74 }),
      );
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('stand', 'oops', 0)],
          [tLaugh, P('shrug', 'laughing', 0)],
          [tNorm, P('armsFolded', 'smug', 0)],
        ]),
        { x: 940, a: tEs - 0.3, out: tHere - 0.4, h: 340, y: 910 },
      );
      s += Board.kid(t, 'youssef', H('clipboard', 'listening', 20), {
        x: 200,
        a: tAsk + 0.3,
        out: tHere - 0.4,
        h: 300,
        y: 910,
      });
      s += Board.kid(t, 'hadeer', P('stand', 'laughing', -20), {
        x: 1720,
        a: tLaugh,
        out: tHere - 0.4,
        h: 320,
        y: 910,
      });
      // the twenty answers, a long list in two rows
      const k3 = W.fadeIn(t, tHere);
      if (k3 > 0) {
        let a = HUD.T(960, 200, 'Pencils lost: 20 answers', { size: 64 });
        D.pencils.forEach((v, i) => {
          a += g(
            W.fadeIn(t, tHere + 0.25 + i * 0.07, 0.3),
            HUD.T(
              190 + (i % 10) * 170,
              390 + Math.floor(i / 10) * 170,
              String(v) + (i < 19 ? ',' : ''),
              { size: 104 },
            ),
          );
        });
        a += ink(t, tJust, 960, 710, 'Just a long list.', {
          anchor: 'middle',
          size: 52,
          fill: W.INK2,
          out: tCan - 0.1,
        });
        a += HUD.timedPill(t, 960, 700, 'What is normal?', tCan, {
          tone: 'dark',
          size: 74,
          out: tToday - 0.1,
        });
        a += HUD.timedPill(t, 1010, 700, 'Today: we find out, with a picture', tToday, {
          tone: 'brass',
          size: 68,
        });
        s += g(k3, a);
      }
      s += Board.kid(
        t,
        'youssef',
        by(t, [
          [0, P('think', 'puzzled', 20)],
          [tNei, P('shrug', 'confused', 20)],
          [tToday, P('pointUp', 'excited', 20)],
        ]),
        { x: 200, a: tHere + 0.5, h: 260 },
      );
      return s;
    },
  });
})();
