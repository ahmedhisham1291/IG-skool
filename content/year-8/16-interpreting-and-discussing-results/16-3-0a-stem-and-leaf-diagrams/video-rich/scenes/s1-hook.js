// Scene 1, the hook: the football trial, twelve players, one test: keepy-ups. Talia writes every
// score in the order they happen: 23, 41, 17, 35, 28, 52, 19, 34, 26, 38, 44, 21. A bar chart
// would lose the exact scores; a stem-and-leaf diagram keeps every value, in order.
(() => {
  const { ease, prog, mix } = K;
  const T1 = D.trial;
  const SAY = [
    'Twenty-three,',
    'forty-one,',
    'seventeen,',
    'thirty-five,',
    'twenty-eight,',
    'fifty-two,',
    'nineteen,',
    'thirty-four,',
    'twenty-six,',
    'thirty-eight,',
    'forty-four,',
    'twenty-one.',
  ];
  Lesson.add({
    id: 's1',
    lines: [
      'Thursday. Football trials for the school team.',
      'Talia has the clipboard. Twelve players, one test: keepy-ups.',
      { text: 'Ahmed promised fifty. He managed seventeen.', hold: 0.5 },
      'Talia writes every score down, in the order they happen.',
      {
        text: 'Twenty-three, forty-one, seventeen, thirty-five, twenty-eight, fifty-two, nineteen, thirty-four, twenty-six, thirty-eight, forty-four, twenty-one.',
        hold: 0.4,
      },
      'Yassir wants to see the whole picture. A bar chart would lose the exact scores.',
      {
        text: 'So Talia uses a diagram that keeps every value, in order. A stem-and-leaf diagram.',
        hold: 0.8,
      },
    ],
    draw(t, S) {
      const tClip = S.said('Talia has'),
        tAhmed = S.said('Ahmed promised'),
        tSeven = S.said('He managed'),
        tWrite = S.said('Talia writes'),
        tY = S.said('Yassir wants'),
        tSo = S.said('So Talia uses'),
        tSL = S.said('A stem-and-leaf');
      const vals = SAY.map((w) => S.said(w, 4));
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -8.6], [-0.9, 1.6, -7.6], k1),
        tgt: [-0.9, 1.15, 2],
        fov: 40,
        cx: 520,
        cy: 520,
      });
      const P = Pl.pitch(C, t, { benchZ: 1.8, ballX: -1.6, ballZ: -0.2 });
      const tw = Kids.walk('talia', t, 0.3, 1.2, -0.9, 0.85);
      const tPose = tw.pose
        ? { ...tw.pose, face: 'determined' }
        : { ...Kids.holding('clipboard'), face: t < tY ? 'determined' : 'listening', turn: 15 };
      const aPose =
        t < tAhmed
          ? { ...Cast.pose('handsOnHips'), face: 'determined', turn: 25 }
          : t < tSeven + 1.6
            ? { ...Cast.pose('shrug'), face: t < tSeven ? 'smug' : 'oops', turn: 25 }
            : { ...Cast.pose('armsFolded'), face: 'deadpan', turn: 25 };
      const yPose =
        t < tY
          ? { ...Cast.pose('stand'), face: 'listening', turn: -25 }
          : t < tSo
            ? { ...Cast.pose('point'), face: 'explaining', turn: -25 }
            : { ...Cast.pose('armsFolded'), face: 'listening', turn: -20 };
      let s =
        P.bg +
        W3.paint([
          ...P.items,
          Kids.at(C, 'ahmed', -2.8, 0.4, t, aPose),
          Kids.at(C, 'talia', tw.x, -0.2, t, tPose),
          Kids.at(C, 'yassir', 0.7, 0.6, t, yPose),
        ]);
      const kb = Work.fadeIn(t, tWrite - 0.3, 0.6);
      s += Work.sheet(1100, 60, 760, 560, kb);
      s += Work.head(1140, 116, 'Football trial', 'Keepy-ups, in order of play', kb, { size: 36 });
      s += SL.list(t, {
        vals: T1.raw,
        at: (i) => vals[i],
        x: 1180,
        y: 290,
        per: 4,
        gap: 170,
        lh: 90,
        size: 52,
      });
      s += HUD.bubble(t, tAhmed + 0.4, 'Fifty. Easy.', 640, 170, 330, 340, {
        size: 38,
        out: tSeven + 0.2,
      });
      if (t > tY + 2)
        s += `<g opacity="${Work.fadeIn(t, tY + 2).toFixed(3)}">${HUD.T(1480, 580, 'Every exact score, in order?', { size: 34, fill: Work.INK })}</g>`;
      s += HUD.banner(t, tSL + 0.8, 'Stem-and-leaf diagrams', { size: 66, y: 120, x: 560 });
      return s;
    },
  });
})();
