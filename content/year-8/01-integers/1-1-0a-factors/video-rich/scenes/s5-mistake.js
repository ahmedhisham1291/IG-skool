// Scene 5, the common mistake: Nadeen's halving shortcut for 48 gives 48, 24, 12, 6, 3 and
// misses 1, 2, 4, 8 and 16. Mohamed's pairs find all ten. Score: Mohamed 1, Nadeen 0.
(() => {
  const { ease, prog, mix } = K;
  const W = Work,
    F = D.f48;
  const STEP = [
    'One times',
    'Two times',
    'Three times',
    'Four times',
    'Five?',
    'Six times',
    'Seven?',
  ];
  if (F.steps.length !== STEP.length) throw new Error('s5: steps');

  Lesson.add({
    id: 's5',
    lines: [
      'Now a shortcut that backfires.',
      'Nadeen says she can list the factors of forty-eight in five seconds.',
      'Just keep halving.',
      { text: 'Forty-eight, twenty-four, twelve, six, three. Done, she says.', hold: 0.5 },
      'Mohamed does it properly, with pairs.',
      'One times forty-eight. Two times twenty-four. Three times sixteen.',
      'Four times twelve. Five? No. Six times eight. Seven? No.',
      { text: 'Eight is already on the right, so stop.', hold: 0.4 },
      'Now compare.',
      'The halving list is missing one, two, four, eight and sixteen.',
      { text: 'Five factors gone.', hold: 0.5 },
      'Halving only finds some factors.',
      {
        text: 'And the most common slip of all is forgetting one and the number itself.',
        hold: 0.4,
      },
      { text: 'Mohamed, one. Nadeen, nil.', hold: 0.6 },
      'So skip the shortcut.',
      { text: 'Test every number in order, and write both numbers of each pair.', hold: 0.8 },
    ],
    draw(t, S) {
      const tSays = S.said('Nadeen says'),
        tHalf = S.said('Just keep halving'),
        tChain = S.said('Forty-eight, twenty-four'),
        tDone = S.said('Done, she says'),
        tProp = S.said('Mohamed does'),
        tStop = S.said('Eight is already'),
        tCmp = S.said('Now compare'),
        tMiss = S.said('The halving list'),
        tGone = S.said('Five factors gone'),
        tSlip = S.said('And the most common'),
        tScore = S.said('Mohamed, one'),
        tSkip = S.said('So skip');
      const times = STEP.map((w) => S.said(w, 5));
      const chainT = ['Forty-eight,', 'twenty-four,', 'twelve,', 'six,', 'three.'].map((w) =>
        S.said(w, 3),
      );
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.3, 1.7, -7.0], [-0.5, 1.65, -6.4], k1),
        tgt: [-0.5, 1.2, 3],
        fov: 42,
        cx: 540,
        cy: 420,
      });
      const R = Pl.classroom(C, t);
      const nPose =
        t < tProp
          ? { ...Cast.pose(t < tChain ? 'present' : 'count'), face: 'smug', turn: -10 }
          : t < tMiss
            ? { ...Cast.pose('armsFolded'), face: 'listening', turn: -20 }
            : t < tSkip
              ? { ...Cast.pose('oops'), face: 'oops', turn: -20 }
              : { ...Cast.pose('stand'), face: 'determined', turn: -20 };
      const mk = Kids.holding('marker');
      const mPose =
        t < tProp
          ? { ...Cast.pose('armsFolded'), face: 'deadpan', turn: 30 }
          : t < tScore
            ? { ...mk, face: 'determined', turn: 40 }
            : t < tSkip
              ? { ...Cast.pose('stand'), face: 'smug', turn: 30 }
              : { ...mk, face: 'happy', turn: 30 };
      const hPose =
        t > tScore - 0.3 && t < tSkip
          ? { ...Cast.pose('count'), face: 'happy', turn: 20 }
          : { ...Cast.pose('think'), face: 'listening', turn: 20 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'hana', -2.0, 0.6, t, hPose),
          Kids.at(C, 'mohamed', -0.6, 0.2, t, mPose),
          Kids.at(C, 'nadeen', 0.9, 0.6, t, nPose),
        ]);
      s += W.sheet(1100, 40, 760, 680, 1);
      s += W.head(1140, 92, 'Common mistake', 'The factors of 48', 1, { size: 38 });
      // Nadeen's halving chain
      s += `<g opacity="${W.fadeIn(t, tHalf).toFixed(3)}">${HUD.T(1140, 196, 'Nadeen: keep halving', { anchor: 'start', fam: 'Inter', weight: 500, size: 26, fill: W.INK2 })}</g>`;
      let cx = 1150;
      D.halving.forEach((v, i) => {
        const a = chainT[i];
        if (t >= a) {
          s += `<g opacity="${W.fadeIn(t, a).toFixed(3)}">${HUD.T(cx, 250, String(v), { anchor: 'start', size: 38, fill: W.INK })}</g>`;
          if (i < D.halving.length - 1 && t >= chainT[i + 1] - 0.1)
            s += `<g opacity="${W.fadeIn(t, chainT[i + 1] - 0.1).toFixed(3)}">${HUD.T(cx + HUD.tw(String(v), 38) + 34, 248, '→', { size: 34, fill: W.INK2 })}</g>`;
        }
        cx += HUD.tw(String(v), 38) + 70;
      });
      if (t > tGone + 0.3)
        s += `<g opacity="${W.fadeIn(t, tGone + 0.3).toFixed(3)}">${HUD.T(1820, 250, '5 missing', { anchor: 'end', fam: 'Inter', weight: 600, size: 28, fill: W.RED_D })}</g>`;
      // Mohamed's pairs
      s += `<path d="M 1140 286 H 1820" stroke="${W.LINE}" stroke-width="2"/>`;
      s += `<g opacity="${W.fadeIn(t, tProp).toFixed(3)}">${HUD.T(1140, 330, 'Mohamed: pairs, in order', { anchor: 'start', fam: 'Inter', weight: 500, size: 26, fill: W.INK2 })}</g>`;
      s += W.ladder(t, {
        x: 1150,
        y: 382,
        rh: 44,
        size: 34,
        n: 48,
        steps: F.steps,
        times,
        stop: tStop,
        stopText: 'Stop: 8 is already on the right.',
      });
      // strip: the ten factors, the missed ones in red
      s += W.strip(t, {
        a: tCmp,
        factors: F.factors,
        y: 905,
        bandH: 170,
        x0: 200,
        x1: 1720,
        size: 40,
        label: 'factors of 48: red = missed by halving',
        show: (i) => tCmp + 0.2 + i * 0.12,
        arcs: (j) => tCmp + 1.5 + j * 0.25,
        tone: (v, tt) => (D.missed.includes(v) && tt > tMiss ? W.RED_D : null),
      });
      s += HUD.timedPill(t, 540, 690, 'Never forget 1 and the number itself', tSlip + 1.2, {
        tone: 'brass',
        size: 30,
        out: tScore - 0.2,
      });
      // the score: a small scoreboard over the kids
      s += HUD.timedPill(t, 540, 110, 'Mohamed 1 – 0 Nadeen', tScore, { tone: 'dark', size: 40 });
      return s;
    },
  });
})();
