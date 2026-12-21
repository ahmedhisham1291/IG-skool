// Scene 7, summary: three points (ordered leaves in columns with a key; read a value with its
// stem and the key, never a leaf alone; median and range from the ordered diagram), then the
// payoff: Ahmed asks for a retest.
(() => {
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's7',
    lines: [
      'To sum up.',
      {
        text: 'A stem-and-leaf diagram keeps every value. Leaves in order, lined up in columns, and always a key.',
        hold: 0.3,
      },
      { text: 'Read every value with its stem and the key, never a leaf alone.', hold: 0.3 },
      'The median is the middle value. With an even number of values, go half way between the two middle ones.',
      { text: 'The range is the largest take away the smallest.', hold: 0.4 },
      'As for Ahmed: he has asked for a retest.',
      { text: 'Talia has already written him down. One, line, seven.', hold: 1.0 },
    ],
    draw(t, S) {
      const t1 = S.said('A stem-and-leaf'),
        t2 = S.said('Read every value'),
        t3 = S.said('The median is'),
        t4 = S.said('The range is'),
        tAh = S.said('As for Ahmed'),
        tTal = S.said('Talia has already');
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -8.6], [-0.9, 1.6, -7.8], k1),
        tgt: [-0.9, 1.15, 2],
        fov: 40,
        cx: 520,
        cy: 520,
      });
      const P = Pl.pitch(C, t, { gold: true, benchZ: 1.8, ballX: -1.9, ballZ: -0.2 });
      const aPose =
        t < tAh
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 }
          : { ...Cast.pose('handsOnHips'), face: 'determined', turn: 25 };
      const tPose = {
        ...Kids.holding('clipboard'),
        face: t < tTal ? 'listening' : 'smug',
        turn: 15,
      };
      const yPose = {
        ...Cast.pose('armsFolded'),
        face: t < tTal ? 'listening' : 'smug',
        turn: -20,
      };
      let s =
        P.bg +
        W3.paint([
          ...P.items,
          Kids.at(C, 'ahmed', -2.7, 0.5, t, aPose),
          Kids.at(C, 'talia', -1.3, 0.0, t, tPose),
          Kids.at(C, 'yassir', 0.2, 0.6, t, yPose),
        ]);
      s += HUD.card(t, {
        a: 0.6,
        x: 1000,
        y: 60,
        w: 860,
        title: 'Stem-and-leaf diagrams',
        rows: [
          {
            a: t1,
            segs: [
              ['1  ', HUD.C.brass],
              ['Leaves in order, in columns;', HUD.C.white],
            ],
            size: 38,
          },
          { a: t1 + 2.5, segs: [['    always a key', HUD.C.white]], size: 38, gap: 6 },
          {
            a: t2,
            segs: [
              ['2  ', HUD.C.brass],
              ['Stem + leaf + key = a value', HUD.C.white],
            ],
            size: 38,
            gap: 22,
          },
          {
            a: t3,
            segs: [
              ['3  ', HUD.C.brass],
              ['Median: middle (even: half way)', HUD.C.white],
            ],
            size: 38,
            gap: 22,
          },
          { a: t4, segs: [['    Range: largest − smallest', HUD.C.white]], size: 38, gap: 6 },
        ],
      });
      s += HUD.timedPill(t, 560, 120, 'Retest: 1 | 7 so far', tTal + 0.6, {
        tone: 'dark',
        size: 40,
      });
      return s;
    },
  });
})();
