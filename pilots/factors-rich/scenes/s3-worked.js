// Scene 3, worked example at exercise level: all the factors of 120. Test 1, 2, 3, ... in
// order and write each partner; 7, 9 and 11 leave remainders; stop at 12, already on the right.
// Read down the left, up the right: 16 factors.
(() => {
  const { ease, prog, mix } = K;
  const W = Work,
    F = D.f120;
  const STEP_WORDS = [
    'One times',
    'Two times',
    'Three times',
    'Four times',
    'Five times',
    'Six times',
    'Seven?',
    'Eight times',
    'Nine?',
    'Ten times',
    'Eleven?',
  ];
  const READ = [
    'One,',
    'two,',
    'three,',
    'four,',
    'five,',
    'six,',
    'eight,',
    'ten,',
    'twelve,',
    'fifteen,',
    'twenty,',
    'twenty-four,',
    'thirty,',
    'forty,',
    'sixty,',
    'one hundred and twenty.',
  ];
  if (F.steps.length !== STEP_WORDS.length || F.factors.length !== READ.length)
    throw new Error('s3: steps');

  Lesson.add({
    id: 's3',
    lines: [
      'Now a bigger number, at exam level.',
      'Find all the factors of one hundred and twenty.',
      { text: 'Guess, and you will miss some. So we use a system.', hold: 0.3 },
      'Test the whole numbers in order, starting at one.',
      { text: 'Every time one works, write down its partner.', hold: 0.4 },
      'One times one hundred and twenty.',
      'Two times sixty.',
      'Three times forty.',
      'Four times thirty.',
      'Five times twenty-four.',
      'Six times twenty.',
      'Seven? One hundred and twenty divided by seven is seventeen, remainder one.',
      'Not a factor.',
      'Eight times fifteen.',
      'Nine? Thirteen, remainder three. No.',
      'Ten times twelve.',
      'Eleven? No.',
      'The next number to test is twelve, and twelve is already on the right.',
      { text: 'The left side has met the right side, so stop.', hold: 0.5 },
      'Now read down the left, then up the right.',
      {
        text: 'One, two, three, four, five, six, eight, ten, twelve, fifteen, twenty, twenty-four, thirty, forty, sixty, one hundred and twenty.',
        hold: 0.6,
      },
      { text: 'Sixteen factors, eight pairs, and nothing missed.', hold: 0.8 },
    ],
    draw(t, S) {
      const tSys = S.said('So we use'),
        tTest = S.said('Test the whole'),
        times = STEP_WORDS.map((w) => S.said(w, 5)),
        tStop = S.said('The next number'),
        tMet = S.said('The left side has met'),
        tRead = S.said('Now read'),
        tUp = S.said('then up the right'),
        tSixteen = S.said('Sixteen factors'),
        readT = READ.map((w) => S.said(w, 20));
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.3, 1.7, -7.0], [-0.5, 1.65, -6.4], k1),
        tgt: [-0.5, 1.2, 3],
        fov: 42,
        cx: 540,
        cy: 420,
      });
      const R = Pl.classroom(C, t);
      const mk = Kids.holding('marker');
      const mPose =
        t < tTest
          ? { ...Cast.pose('present'), face: 'explaining', turn: 30 }
          : t < tRead
            ? { ...mk, face: 'determined', turn: 40 }
            : { ...Cast.pose('point'), face: 'explaining', turn: 40 };
      const hPose =
        t < tSys
          ? { ...Cast.pose('shrug'), face: 'puzzled', turn: 20 }
          : { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 };
      const nPose =
        t > tMet && t < tRead + 1
          ? { ...Cast.pose('thumbsUp'), face: 'happy', turn: -25 }
          : { ...Cast.pose('handsOnHips'), face: 'listening', turn: -25 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'hana', -2.0, 0.6, t, hPose),
          Kids.at(C, 'mohamed', -0.6, 0.2, t, mPose),
          Kids.at(C, 'nadeen', 0.9, 0.6, t, nPose),
        ]);
      // the sheet
      s += W.sheet(1100, 40, 760, 680, 1);
      s += W.head(1140, 92, 'Exam practice', 'Find all the factors of 120.', 1, { size: 38 });
      s += `<path d="M 1140 162 H 1820" stroke="${W.LINE}" stroke-width="2"/>`;
      s += W.ladder(t, {
        x: 1150,
        y: 214,
        rh: 45,
        size: 36,
        n: 120,
        steps: F.steps,
        times,
        stop: tStop + 0.3,
        stopText: 'Stop: 12 is already on the right.',
        missDim: tRead,
      });
      // read down the left, then up the right: two thin arrows beside the columns
      const yTop = 200,
        yBot = 214 + 10 * 45 + 6;
      const dk = ease.io(prog(t, tRead + 0.2, 1.0)),
        uk = ease.io(prog(t, tUp, 1.0));
      if (dk > 0) {
        const y2 = yTop + (yBot - yTop) * dk;
        s += `<path d="M 1146 ${yTop} V ${y2.toFixed(1)}" stroke="${W.BRASS}" stroke-width="4" stroke-linecap="round"/><path d="M 1137 ${(y2 - 12).toFixed(1)} L 1146 ${y2.toFixed(1)} L 1155 ${(y2 - 12).toFixed(1)}" fill="none" stroke="${W.BRASS}" stroke-width="4" stroke-linecap="round"/>`;
      }
      if (uk > 0) {
        const y2 = yBot - (yBot - yTop) * uk;
        s += `<path d="M 1352 ${yBot} V ${y2.toFixed(1)}" stroke="${W.SKY_D}" stroke-width="4" stroke-linecap="round"/><path d="M 1343 ${(y2 + 12).toFixed(1)} L 1352 ${y2.toFixed(1)} L 1361 ${(y2 + 12).toFixed(1)}" fill="none" stroke="${W.SKY_D}" stroke-width="4" stroke-linecap="round"/>`;
      }
      s += W.strip(t, {
        a: tRead + 0.4,
        factors: F.factors,
        y: 905,
        bandH: 170,
        x0: 110,
        x1: 1810,
        size: 38,
        label: 'factors of 120, in order',
        show: (i) => readT[i],
        arcs: (j) => tSixteen + 0.1 + j * 0.22,
      });
      if (t > tSixteen + 0.3)
        s += HUD.timedPill(t, 540, 110, '16 factors', tSixteen + 0.3, { tone: 'brass', size: 32 });
      return s;
    },
  });
})();
