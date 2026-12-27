// Scene 7, your turn [3 marks]: episodes watched by 28 people (6, 12, 7, 3). (A) 20 to 29: 7;
// (B) fewer than 20: 6 + 12 = 18; (C) everyone: 28, not 4 bars.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, H, by, ink, g, sum } = St;
  const F = D.episodes.freq;
  const G = Bars({
    x: 230,
    y: 772,
    w: 890,
    h: 600,
    max: 12,
    step: 1,
    labels: D.episodes.labels,
    title: 'Episodes watched in the holiday',
    xTitle: 'Number of episodes',
    yTitle: 'Frequency (people)',
  });
  const X = 1270;
  const XL = 1196;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tAsk = S.said('Hadeer asked'),
        tHere = S.said('Here is her'),
        qa = S.said('Part A'),
        qb = S.said('Part B'),
        qc = S.said('Part C'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready'),
        aa = S.said('Part A', tReady),
        tBar = S.said('Find the bar'),
        tGo = S.said('Go across'),
        t7 = S.said('Seven people'),
        ab = S.said('Part B', tReady),
        tTwo = S.said('That is the first'),
        tS = S.said('Six plus twelve', ab),
        t18 = S.said('is eighteen'),
        ac = S.said('Part C', tReady),
        tEv = S.said('Every person'),
        tAll = S.said('Six plus twelve plus'),
        t28 = S.said('is twenty-eight'),
        tIf = S.said('If you said'),
        tCo = S.said('you counted the bars');
      const until = (a, b) => W.fadeIn(t, a) * (1 - W.fadeIn(t, b));
      const gold = (i) =>
        (i === 2 && t > tBar && t < ab) ||
        (i < 2 && t > tTwo && t < ac) ||
        t > tEv + 0.2 + i * 0.25;
      let s = Board.board(t, {});
      s += g(
        1 - W.fadeIn(t, tHere - 0.7),
        HUD.T(960, 260, 'Your turn', { size: 120 }) +
          ink(t, tAsk, 960, 390, 'Hadeer asked her cousins and friends:', {
            size: 54,
            anchor: 'middle',
            fill: W.INK2,
          }) +
          ink(t, S.said('how many episodes'), 960, 500, 'How many episodes did you watch?', {
            j: 1,
            size: 72,
            anchor: 'middle',
          }),
      );
      s += g(
        W.fadeIn(t, tHere),
        G.all(F, (i) => (gold(i) ? BL.GOLD : BL.COL)),
      );
      s += G.read(2, F[2], until(tGo, ab));
      s += G.read(0, F[0], until(tS, ac)) + G.read(1, F[1], until(tS + 0.4, ac));
      const part = (at, y, l, one, two) =>
        ink(t, at, XL, y + 10, l, { j: 1, size: 60, fill: W.BRASS_D }) +
        ink(t, at, X, y, one, { size: 42 }) +
        ink(t, at + 0.9, X, y + 52, two, { size: 42 }) +
        ink(t, at + 0.9, 1852, y + 52, '[1]', { size: 40, fill: W.INK2, anchor: 'end' });
      s += part(qa, 130, 'A', 'How many people watched', '20 to 29 episodes?');
      s += part(qb, 330, 'B', 'How many people watched', 'fewer than 20 episodes?');
      s += part(qc, 530, 'C', 'How many people did', 'Hadeer ask?');
      s += HUD.pauseCard(t, tPause + 0.5, tReady - tPause - 1.1, 1520, 770);
      s += sum(t, X, 260, [[t7, `${F[2]} people`, W.GREEN_D]], { size: 64 });
      s += sum(
        t,
        X,
        460,
        [
          [tS, `${F[0]} + ${F[1]}`],
          [t18, `= ${F[0] + F[1]} people`, W.GREEN_D],
        ],
        { size: 60 },
      );
      s += sum(
        t,
        XL,
        672,
        [
          [tAll, `${F[0]}`],
          [S.said('plus twelve plus'), `+ ${F[1]}`],
          [S.said('plus seven plus'), `+ ${F[2]}`],
          [S.said('plus three'), `+ ${F[3]}`],
          [t28, `= ${D.sum(F)}`, W.GREEN_D],
        ],
        { size: 66 },
      );
      s += HUD.timedPill(t, 1440, 790, '4 bars, not 4 people!', tCo, { tone: 'red', size: 44 });
      s += Board.kid(t, 'hadeer', H('clipboard', 'happy', 0), {
        x: 960,
        a: tAsk,
        out: tHere - 0.6,
        h: 340,
        y: 930,
      });
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('point', 'happy', -20)],
          [tIf, P('stand', 'smug', -20)],
        ]),
        { x: 1800, a: aa + 0.2, h: 200 },
      );
      return s;
    },
  });
})();
