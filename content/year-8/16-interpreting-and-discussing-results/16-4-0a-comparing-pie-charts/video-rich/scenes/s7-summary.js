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
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -8.6], [-0.9, 1.6, -7.8], k1),
        tgt: [-0.9, 1.15, 2],
        fov: 40,
        cx: 520,
        cy: 520,
      });
      const P = Pl.pitch(C, t, { gold: true, benchZ: 1.8, ballX: 0.4, ballZ: -0.4 });
      const mPose = {
        ...Kids.holding('clipboard'),
        face: t < tBook ? 'listening' : 'determined',
        turn: 15,
      };
      const nPose =
        t < tBook
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: -20 }
          : { ...Cast.pose('handsOnHips'), face: 'smug', turn: -25 };
      const hPose = {
        ...Cast.pose('armsFolded'),
        face: t < tBook ? 'listening' : 'deadpan',
        turn: 20,
      };
      let s =
        P.bg +
        W3.paint([
          ...P.items,
          Kids.at(C, 'hana', -2.7, 0.5, t, hPose),
          Kids.at(C, 'mohamed', -1.3, 0.0, t, mPose),
          Kids.at(C, 'nadeen', 0.2, 0.6, t, nPose),
        ]);
      s += HUD.card(t, {
        a: 0.6,
        x: 1000,
        y: 60,
        w: 860,
        title: 'Comparing pie charts',
        rows: [
          {
            a: t1,
            segs: [
              ['1  ', HUD.C.brass],
              ['Proportions of one whole:', HUD.C.white],
            ],
            size: 38,
          },
          { a: t1 + 2.6, segs: [['    angle = fraction × 360°', HUD.C.white]], size: 38, gap: 6 },
          {
            a: t2,
            segs: [
              ['2  ', HUD.C.brass],
              ['Same angle = same fraction,', HUD.C.white],
            ],
            size: 38,
            gap: 22,
          },
          { a: t2 + 2.0, segs: [['    not the same number', HUD.C.white]], size: 38, gap: 6 },
          {
            a: t3,
            segs: [
              ['3  ', HUD.C.brass],
              ['number = angle ÷ 360 × total', HUD.C.white],
            ],
            size: 38,
            gap: 22,
          },
          {
            a: tBus,
            rule: true,
            segs: [[`Sokhna: ${D.y8.counts[0]} + ${D.y9.counts[0]} = ${D.sokhna}`, HUD.C.white]],
            size: 38,
            gap: 34,
          },
          {
            a: t3b,
            segs: [[`${D.buses} buses of ${D.bus}, ${D.spare} seats spare`, HUD.C.successInk]],
            size: 38,
            gap: 6,
          },
        ],
      });
      return s;
    },
  });
})();
