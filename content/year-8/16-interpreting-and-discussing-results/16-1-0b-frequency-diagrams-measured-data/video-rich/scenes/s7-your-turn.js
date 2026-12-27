// Scene 7, your turn [3 marks]: the same twelve friends, school days 4, 5, 2, 1 and the weekend
// 1, 2, 4, 5. (A) ten minutes or less: 3; (B) the exact longest time cannot be read; (C) compare.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, by, ink, g, sum } = St;
  const mk = (x, title) => Hist({ x, y: 446, w: 700, h: 290, max: 5, title, size: 32, tsize: 44 });
  const A = mk(180, 'School days'),
    B = mk(1110, 'Weekend');
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tHere = S.said('Here are the two'),
        qa = S.said('Part A'),
        qb = S.said('Part B'),
        qc = S.said('Part C'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready'),
        aa = S.said('Part A', tReady),
        tTwo = S.said('means the first two'),
        tS = S.said('One plus two'),
        t3 = S.said('is three'),
        ab = S.said('Part B', tReady),
        tNoB = S.said('No The last'),
        tLast = S.said('The last bar'),
        tFive = S.said('five friends took'),
        tNot = S.said('It does not show'),
        tShape = S.said('we see the shape'),
        ac = S.said('Part C', tReady),
        tSch = S.said('On school days'),
        t9 = S.said('nine friends'),
        tWe = S.said('At the weekend only'),
        t3b = S.said('only three'),
        tSo = S.said('So at the weekend'),
        tCmp = S.said('When you compare');
      let s = Board.board(t);
      s += g(
        1 - W.fadeIn(t, tHere - 0.5),
        HUD.T(960, 300, 'Your turn', { size: 130 }) +
          ink(t, S.said('The same twelve'), 960, 450, 'The same 12 friends, at the weekend', {
            size: 58,
            anchor: 'middle',
            fill: W.INK2,
          }),
      );
      const gB = (c) =>
        (c < 2 && ((t > tTwo && t < tNoB) || t > tWe)) || (c === 3 && t > tLast && t < ac);
      const gA = (c) => c < 2 && t > tSch;
      const col = (on) => (c) => (on(c) ? BL.GOLD : BL.COL);
      s += g(W.fadeIn(t, tHere), A.all(D.freq, col(gA)) + B.all(D.weekend, col(gB)));
      const Q = 668;
      const until = (a, b) => W.fadeIn(t, a) * (1 - W.fadeIn(t, b, 0.35));
      const part = (at, i, l, txt) =>
        ink(t, at, 100, Q + i * 88, l, { j: 1, size: 58, fill: W.BRASS_D }) +
        ink(t, at, 170, Q + i * 88, txt, { size: 42 }) +
        ink(t, at + 0.6, 1345, Q + i * 88, '[1]', { size: 40, fill: W.INK2, anchor: 'end' });
      s += g(
        until(qa, tReady),
        part(qa, 0, 'A', 'How many took 10 minutes or less at the weekend?') +
          part(qb, 1, 'B', '“The longest time was exactly 20.” Can he know?') +
          part(qc, 2, 'C', 'Compare the two diagrams. What changed?'),
      );
      s += HUD.pauseCard(t, tPause + 0.5, tReady - tPause - 1.1, 1610, 770);
      // answers, one part at a time
      const ans = (a, b, l, body) =>
        g(until(a, b), HUD.T(130, 720, l, { size: 96, fill: W.BRASS_D }) + body);
      s += ans(
        aa,
        tNoB - 0.4,
        'A',
        ink(t, aa + 0.5, 230, 680, '10 minutes or less: the first two bars', { size: 50 }) +
          sum(
            t,
            230,
            810,
            [
              [tS, `${D.weekend[0]} + ${D.weekend[1]}`],
              [t3, `= ${D.weekend[0] + D.weekend[1]} friends`, W.GREEN_D],
            ],
            { size: 96 },
          ),
      );
      s += ans(
        tNoB - 0.1,
        ac - 0.2,
        'B',
        ink(t, tNoB, 230, 720, 'No.', { j: 1, size: 96, fill: W.RED_D }) +
          ink(t, tFive, 420, 690, '5 friends: more than 15 minutes, up to 20', { size: 48 }) +
          ink(t, tNot, 420, 764, 'The exact times are not shown.', { size: 48 }) +
          ink(t, tShape, 230, 868, 'Grouped data: we see the shape, we lose the exact values.', {
            j: 1,
            size: 50,
            fill: W.SKY_D,
          }),
      );
      s += ans(
        ac,
        1e6,
        'C',
        ink(t, tSch, 230, 690, '10 minutes or less:', { size: 50 }) +
          ink(t, t9, 720, 690, `school days ${D.freq[0] + D.freq[1]}`, { j: 1, size: 60 }) +
          ink(t, t3b, 1190, 690, `weekend ${D.weekend[0] + D.weekend[1]}`, { j: 1, size: 60 }) +
          ink(t, tSo, 230, 788, 'At the weekend, most of them took longer.', {
            j: 1,
            size: 60,
            fill: W.GREEN_D,
          }) +
          HUD.timedPill(t, 760, 878, 'Compare the same classes in both diagrams', tCmp, {
            tone: 'dark',
            size: 48,
          }),
      );
      s += Board.kid(
        t,
        'youssef',
        by(t, [
          [0, P('point', 'happy', -20)],
          [tNoB, P('shrug', 'oops', -20)],
          [ac, P('point', 'happy', -20)],
        ]),
        { x: 1770, a: aa, h: 250 },
      );
      return s;
    },
  });
})();
