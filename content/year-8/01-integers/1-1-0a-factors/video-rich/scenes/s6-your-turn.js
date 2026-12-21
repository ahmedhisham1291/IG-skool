// Scene 6, your turn, exam style: "Write down all the factors of 90. [2]". A real 5-second pause,
// then the pairs in order: 1 × 90, 2 × 45, 3 × 30, 5 × 18, 6 × 15, 9 × 10 (4, 7, 8 leave
// remainders); stop at 10. Twelve factors.
(() => {
  const { ease, prog, mix } = K;
  const W = Work,
    F = D.f90;
  const STEP = {
    1: 'One times',
    2: 'Two times',
    3: 'Three times',
    4: 'Four?',
    5: 'Five times',
    6: 'Six times',
    7: 'Seven and eight?',
    8: 'Seven and eight?',
    9: 'Nine times',
  };
  const READ = [
    'one,',
    'two,',
    'three,',
    'five,',
    'six,',
    'nine,',
    'ten,',
    'fifteen,',
    'eighteen,',
    'thirty,',
    'forty-five and',
    'and ninety.',
  ];
  if (F.factors.length !== READ.length) throw new Error('s6: factors');

  Lesson.add({
    id: 's6',
    lines: [
      'Your turn. This one is exam style.',
      { text: 'Write down all the factors of ninety. Two marks.', hold: 0.4 },
      { text: 'Pause the video now, and work it out.', hold: 5.0 },
      'Ready? Pairs, in order.',
      'One times ninety. Two times forty-five. Three times thirty.',
      'Four? No. Five times eighteen. Six times fifteen.',
      'Seven and eight? No. Nine times ten.',
      { text: 'Next is ten, already on the right. Stop.', hold: 0.3 },
      {
        text: 'So the factors of ninety are one, two, three, five, six, nine, ten, fifteen, eighteen, thirty, forty-five and ninety.',
        hold: 0.5,
      },
      'Twelve factors.',
      { text: 'For both marks, you need every one of them, and nothing extra.', hold: 0.8 },
    ],
    draw(t, S) {
      const tQ = S.said('Write down'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready?'),
        tStop = S.said('Next is ten'),
        tSo = S.said('So the factors'),
        tTwelve = S.said('Twelve factors');
      const stepT = F.steps.map((st) => S.said(STEP[st.k], 4) + (st.k === 8 ? 0.4 : 0));
      const readT = READ.map((w) => S.said(w, 8));
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.3, 1.7, -7.0], [-0.5, 1.65, -6.4], k1),
        tgt: [-0.5, 1.2, 3],
        fov: 42,
        cx: 540,
        cy: 420,
      });
      const R = Pl.classroom(C, t);
      const inPause = t > tPause && t < tReady;
      const hPose = inPause
        ? { ...Cast.pose('think'), face: 'thinking', turn: 20 }
        : t > tTwelve
          ? { ...Cast.pose('thumbsUp'), face: 'happy', turn: 20 }
          : { ...Cast.pose('stand'), face: 'listening', turn: 20 };
      const mPose = inPause
        ? { ...Kids.holding('marker'), face: 'determined', turn: 35 }
        : { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 };
      const nPose = inPause
        ? { ...Cast.pose('puzzled'), face: 'thinking', turn: -20 }
        : { ...Cast.pose('handsOnHips'), face: 'listening', turn: -20 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'hana', -2.0, 0.6, t, hPose),
          Kids.at(C, 'mohamed', -0.6, 0.2, t, mPose),
          Kids.at(C, 'nadeen', 0.9, 0.6, t, nPose),
        ]);
      // the exam paper
      s += W.sheet(1100, 40, 760, 680, 1);
      s += `<g>${HUD.T(1140, 92, 'Exam style', { anchor: 'start', fam: 'Inter', weight: 500, size: 26, fill: W.INK2 })}</g>`;
      s += W.examBox(t, {
        a: tQ - 0.2,
        x: 1140,
        y: 150,
        w: 680,
        num: '3',
        q: 'Write down all the factors of 90.',
        marks: '[2]',
      });
      s += W.ladder(t, {
        x: 1150,
        y: 280,
        rh: 44,
        size: 34,
        n: 90,
        steps: F.steps,
        times: stepT,
        stop: tStop + 0.2,
        stopText: 'Stop: 10 is already on the right.',
      });
      s += HUD.pauseCard(t, tPause, S.lines[2].end - tPause, 1480, 470);
      s += HUD.timedPill(t, 540, 110, 'Your turn', 0.4, {
        tone: 'dark',
        size: 48,
        out: tPause - 0.3,
      });
      s += W.strip(t, {
        a: tSo - 0.2,
        factors: F.factors,
        y: 905,
        bandH: 170,
        x0: 150,
        x1: 1770,
        size: 40,
        label: 'Answer: the factors of 90',
        show: (i) => readT[i],
        arcs: (j) => tTwelve + j * 0.25,
      });
      if (t > tTwelve + 1.0)
        s += HUD.timedPill(t, 540, 110, '12 factors: both marks', tTwelve + 1.0, {
          tone: 'green',
          size: 30,
        });
      return s;
    },
  });
})();
