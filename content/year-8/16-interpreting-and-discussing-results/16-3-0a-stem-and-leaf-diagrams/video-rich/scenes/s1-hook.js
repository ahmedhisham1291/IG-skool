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
      // the opening shot in the world (about 5 s), then the board fills the frame
      const SWITCH = 5.2;
      let s = '';
      if (t < SWITCH + 0.6) {
        const k1 = ease.io(prog(t, 0, SWITCH));
        const C = W3.cam({
          pos: mix([-0.6, 1.8, -8.6], [-0.9, 1.6, -7.6], k1),
          tgt: [-0.9, 1.15, 2],
          fov: 40,
          cx: 760,
          cy: 520,
        });
        const P = Pl.pitch(C, t, { benchZ: 1.8, ballX: -1.6, ballZ: -0.2 });
        const tw = Kids.walk('talia', t, 0.3, 1.2, -0.9, 0.85);
        const tPose = tw.pose
          ? { ...tw.pose, face: 'determined' }
          : { ...Kids.holding('clipboard'), face: 'determined', turn: 15 };
        s +=
          P.bg +
          W3.paint([
            ...P.items,
            Kids.at(C, 'ahmed', -2.8, 0.4, t, {
              ...Cast.pose('handsOnHips'),
              face: 'determined',
              turn: 25,
            }),
            Kids.at(C, 'talia', tw.x, -0.2, t, tPose),
            Kids.at(C, 'yassir', 0.7, 0.6, t, {
              ...Cast.pose('stand'),
              face: 'listening',
              turn: -25,
            }),
          ]);
      }
      const kb = Board.fi(t, SWITCH, 0.6);
      if (kb > 0) {
        s += `<g opacity="${kb.toFixed(3)}">${Board.board(t, { label: 'Football trial' })}`;
        s += HUD.T(88, 160, 'Keepy-ups, in order of play', {
          anchor: 'start',
          size: 60,
          fill: Work.INK,
        });
        s += SL.list(t, {
          vals: T1.raw,
          at: (i) => Math.max(vals[i], SWITCH),
          x: 300,
          y: 330,
          per: 4,
          gap: 440,
          lh: 150,
          size: 112,
        });
        // Ahmed's promise against his score, until the list starts
        const ka = Board.fi(t, tAhmed + 0.4) * (1 - Board.fi(t, tWrite - 0.4));
        if (ka > 0)
          s += `<g opacity="${ka.toFixed(3)}">${HUD.T(960, 440, 'Ahmed promised: 50', { size: 84, fill: Work.INK })}${t > tSeven ? HUD.T(960, 580, 'Ahmed managed: 17', { size: 84, fill: Work.RED_D }) : ''}</g>`;
        if (t > tY + 2)
          s += `<g opacity="${Work.fadeIn(t, tY + 2).toFixed(3)}">${HUD.T(960, 800, 'Every exact score, in order?', { size: 58, fill: Work.SKY_D })}</g>`;
        s += '</g>';
      }
      const aPose =
        t < tSeven + 0.3
          ? { ...Cast.pose('point'), face: 'smug', turn: 25 }
          : { ...Cast.pose('shrug'), face: 'oops', turn: 25 };
      s += Board.kid(t, 'ahmed', aPose, { x: 150, a: tAhmed - 0.2, out: tWrite - 0.3 });
      s += HUD.bubble(t, tAhmed + 0.2, 'Fifty. Easy.', 420, 700, 220, 760, {
        size: 44,
        out: tSeven + 0.4,
      });
      s += Board.kid(
        t,
        'talia',
        { ...Kids.holding('clipboard'), face: 'determined', turn: -20 },
        { x: 1780, a: tWrite - 0.2, out: tY - 0.3 },
      );
      s += Board.kid(
        t,
        'yassir',
        { ...Cast.pose('point'), face: 'explaining', turn: -25 },
        { x: 1780, a: tY, out: tSo + 1.5 },
      );
      s += HUD.banner(t, tSL + 0.8, 'Stem-and-leaf diagrams', { size: 70, y: 600, x: 960 });
      return s;
    },
  });
})();
