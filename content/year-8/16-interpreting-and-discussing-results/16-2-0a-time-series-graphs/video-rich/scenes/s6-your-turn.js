// Scene 6, your turn, exam style [2 marks]: total views of Aya's video at the end of each day,
// 120, 410, 650, 760, 800. (a) the biggest increase: changes +290, +240, +110, +40, so day 1 to
// day 2 (not day 5, the highest point) [1]; (b) the trend: up every day, by less each day [1].
(() => {
  const { ease, prog, mix } = K;
  const V = D.views;
  Lesson.add({
    id: 's6',
    lines: [
      'Your turn. This one is exam style.',
      'Aya posts a video of the padel final. The table shows its total views at the end of each day.',
      {
        text: 'One hundred and twenty, four hundred and ten, six hundred and fifty, seven hundred and sixty, eight hundred.',
        hold: 0.3,
      },
      'Part A: between which two days did the views increase the most? One mark.',
      { text: 'Part B: describe the trend. One mark.', hold: 0.4 },
      { text: 'Pause the video now, and work it out.', hold: 5.0 },
      'Ready? Work out each change.',
      'Up two hundred and ninety, then two hundred and forty, then one hundred and ten, then forty.',
      { text: 'Part A: the biggest increase is from day one to day two.', hold: 0.3 },
      { text: 'Not day five. That is just the highest point.', hold: 0.4 },
      'Part B: the views go up every day, but by less each day.',
      { text: 'For the mark, say both: up every day, and by less each day.', hold: 0.8 },
    ],
    draw(t, S) {
      const tPost = S.said('Aya posts'),
        tTab = S.said('The table shows'),
        tA = S.said('Part A: between'),
        tB = S.said('Part B: describe'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready?'),
        tAa = S.said('Part A: the biggest'),
        tNot = S.said('Not day five'),
        tBb = S.said('Part B: the views'),
        tMark = S.said('For the mark');
      const cols = [
        'One hundred and twenty,',
        'four hundred and ten,',
        'six hundred and fifty,',
        'seven hundred and sixty,',
        'eight hundred.',
      ].map((w) => S.said(w, 2) + 0.2);
      const chg = ['Up two hundred', 'then two hundred', 'then one hundred', 'then forty.'].map(
        (w) => S.said(w, 7) + 0.3,
      );
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.3, 1.7, -7.0], [-0.5, 1.65, -6.4], k1),
        tgt: [-0.5, 1.2, 3],
        fov: 42,
        cx: 500,
        cy: 430,
      });
      const R = Pl.classroom(C, t);
      const inPause = t > tPause && t < tReady;
      const aPose = inPause
        ? { ...Kids.holding('phone'), face: 'deadpan', turn: 20, headTilt: 6 }
        : { ...Cast.pose('stand'), face: 'listening', turn: 25 };
      const mPose = inPause
        ? { ...Kids.holding('marker'), face: 'determined', turn: 30 }
        : t > tMark
          ? { ...Cast.pose('thumbsUp'), face: 'happy', turn: 25 }
          : { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 };
      const nPose = inPause
        ? { ...Cast.pose('think'), face: 'thinking', turn: -20 }
        : { ...Cast.pose('handsOnHips'), face: 'listening', turn: -20 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'aya', -2.2, 0.6, t, aPose),
          Kids.at(C, 'mahmoud', -0.8, 0.2, t, mPose),
          Kids.at(C, 'noha', 0.7, 0.6, t, nPose),
        ]);
      s += Work.sheet(1000, 30, 880, 880, 1);
      s += HUD.T(1040, 82, 'Exam style', {
        anchor: 'start',
        fam: 'Inter',
        weight: 500,
        size: 26,
        fill: Work.INK2,
      });
      if (t > tPost) {
        const k = Work.fadeIn(t, tPost);
        s += `<g opacity="${k.toFixed(3)}">${HUD.T(1040, 134, '4', { anchor: 'start', size: 40 })}${HUD.T(1096, 134, 'Total views of a video at the end of each day.', { anchor: 'start', fam: 'Inter', weight: 500, size: 30 })}</g>`;
      }
      s += TS.table(t, {
        a: tTab,
        at: cols,
        x: 1096,
        y: 160,
        hw: 160,
        cw: 116,
        rh: 52,
        size: 30,
        h1: 'Day',
        h2: 'Views',
        xs: V.t,
        vals: V.v,
        mark: { i: V.top, a: tNot, col: Work.RED_D },
      });
      const part = (a, y, label, q, marks) =>
        t < a
          ? ''
          : `<g opacity="${Work.fadeIn(t, a).toFixed(3)}">${HUD.T(1096, y, label, { anchor: 'start', size: 32 })}${HUD.T(1146, y, q, { anchor: 'start', fam: 'Inter', weight: 500, size: 30 })}${HUD.T(1840, y, marks, { anchor: 'end', fam: 'Inter', weight: 500, size: 28, fill: Work.INK2 })}</g>`;
      s += part(tA, 330, '(a)', 'Between which two days did the', '');
      s += part(tA, 370, '', 'views increase the most?', '[1]');
      s += part(tB, 430, '(b)', 'Describe the trend.', '[1]');
      // the answer: a graph of the views with each change, then the two answers
      s += TS.graph(t, {
        x: 1200,
        y: 520,
        w: 520,
        h: 220,
        n: 5,
        xs: V.t,
        vals: V.v,
        yMax: 800,
        yStep: 200,
        yLabGap: 80,
        fs: 24,
        xLabel: 'Day',
        yLabel: 'Views',
        at: {
          axes: tReady,
          xLab: tReady + 0.4,
          pts: V.v.map((_, i) => tReady + 0.2 + i * 0.2),
          join: tReady + 1.2,
        },
        chg: { a: chg, text: (d) => `+${d}`, dy: [10, -10, -16, -14] },
        hl: { seg: V.rise, a: tAa, col: Work.GREEN_D },
      });
      s += HUD.pauseCard(t, tPause, S.lines[5].end - tPause, 500, 160);
      s += HUD.timedPill(t, 540, 110, 'Your turn', 0.4, {
        tone: 'dark',
        size: 48,
        out: tPause - 0.3,
      });
      s += HUD.card(t, {
        a: tAa,
        x: 50,
        y: 40,
        w: 880,
        title: 'Answer',
        rows: [
          {
            a: tAa + 0.4,
            segs: [
              ['(a)  ', HUD.C.muted],
              ['Day 1 to day 2  (+290)', HUD.C.white],
            ],
            size: 40,
          },
          {
            a: tBb,
            segs: [
              ['(b)  ', HUD.C.muted],
              ['Up every day,', HUD.C.white],
            ],
            size: 40,
          },
          {
            a: tBb + 1.6,
            segs: [
              ['       ', HUD.C.muted],
              ['by less each day', HUD.C.white],
            ],
            size: 40,
            gap: 6,
          },
          { a: tMark + 1.0, segs: [['Both marks', HUD.C.successInk]], size: 36 },
        ],
      });
      return s;
    },
  });
})();
