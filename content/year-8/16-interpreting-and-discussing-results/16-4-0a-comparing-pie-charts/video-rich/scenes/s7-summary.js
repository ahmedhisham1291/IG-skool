// Scene 7, summary: three points (a pie chart shows proportions, angle = fraction × 360; the same
// angle is the same fraction, not the same number; number = angle ÷ 360 × total), then the
// payoff: 80 + 60 = 140 for Sokhna, three buses of 50 with 10 seats spare.
(() => {
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's7',
    lines: [
      'To sum up.',
      {
        text: 'A pie chart shows proportions of one whole. Each angle is the fraction times three hundred and sixty.',
        hold: 0.3,
      },
      {
        text: 'The same angle in two pie charts is the same fraction, not the same number.',
        hold: 0.3,
      },
      {
        text: 'To compare numbers, find each number: the angle over three hundred and sixty, times the total.',
        hold: 0.4,
      },
      'As for the buses: eighty plus sixty is one hundred and forty for Sokhna.',
      { text: 'Three buses of fifty, with ten seats spare.', hold: 0.4 },
      { text: 'Mohamed books three. Nadeen still asks for the big one.', hold: 1.0 },
    ],
    draw(t, S) {
      const t1 = S.said('A pie chart shows'),
        t2 = S.said('The same angle'),
        t3 = S.said('To compare numbers'),
        tBus = S.said('As for the buses'),
        t3b = S.said('Three buses'),
        tBook = S.said('Mohamed books');
      let s = Board.board(t, { label: 'To sum up' });
      s += HUD.card(t, {
        a: 0.6,
        x: 120,
        y: 110,
        w: 1680,
        title: 'Comparing pie charts',
        rows: [
          {
            a: t1,
            segs: [
              ['1  ', HUD.C.brass],
              ['Proportions of one whole: angle = fraction × 360°', HUD.C.white],
            ],
            size: 50,
          },
          {
            a: t2,
            segs: [
              ['2  ', HUD.C.brass],
              ['Same angle = same fraction, not the same number', HUD.C.white],
            ],
            size: 50,
            gap: 26,
          },
          {
            a: t3,
            segs: [
              ['3  ', HUD.C.brass],
              ['number = angle ÷ 360 × total', HUD.C.white],
            ],
            size: 50,
            gap: 26,
          },
          {
            a: tBus,
            rule: true,
            segs: [[`Sokhna: ${D.y8.counts[0]} + ${D.y9.counts[0]} = ${D.sokhna}`, HUD.C.white]],
            size: 50,
            gap: 40,
          },
          {
            a: t3b,
            segs: [[`${D.buses} buses of ${D.bus}, ${D.spare} seats spare`, HUD.C.successInk]],
            size: 50,
            gap: 10,
          },
        ],
      });
      s += Board.kid(
        t,
        'mohamed',
        { ...Kids.holding('clipboard'), face: 'determined', turn: 20 },
        { x: 140, a: tBook },
      );
      s += Board.kid(
        t,
        'nadeen',
        { ...Cast.pose('handsOnHips'), face: 'smug', turn: -25 },
        { x: 1790, a: tBook + 1.2 },
      );
      return s;
    },
  });
})();
