// Scene 2, the idea: draw Noha's time series graph step by step. Time (weeks 1 to 6) on the
// horizontal axis; screen time up the vertical axis, 0 to 30 hours in steps of 5; each point
// plotted, then joined with straight lines in order; title and labels. One small rise, but the
// line goes down overall: the trend.
(() => {
  const { ease, prog, mix } = K;
  const S1 = D.screen;
  const PT = ['Week one,', 'Week two,', 'Week three,', 'Week four,', 'Week five,', 'Week six,'];
  Lesson.add({
    id: 's2',
    lines: [
      'A time series graph shows how something changes over time.',
      'Time always goes on the horizontal axis. Here, the weeks, one to six.',
      'Screen time goes up the vertical axis, with a sensible scale.',
      { text: 'Zero to thirty hours, in steps of five, is easy to read.', hold: 0.3 },
      'Now plot each point accurately. Week one, twenty-eight hours.',
      'Week two, twenty-five. Week three, twenty-six.',
      { text: 'Week four, twenty-one. Week five, eighteen. Week six, sixteen.', hold: 0.3 },
      { text: 'Then join the points with straight lines, in order.', hold: 0.4 },
      { text: 'Last, a title, and a label on each axis, with the units.', hold: 0.4 },
      'Now the pattern is easy to see.',
      { text: 'One small rise, but overall, the line goes down.', hold: 0.4 },
      'That overall direction is called the trend.',
      { text: "Noha's trend: her screen time is going down.", hold: 0.8 },
    ],
    draw(t, S) {
      const tHor = S.said('Time always'),
        tVert = S.said('Screen time goes up'),
        tScale = S.said('Zero to thirty'),
        tJoin = S.said('Then join'),
        tTitle = S.said('Last, a title'),
        tPat = S.said('Now the pattern'),
        tRise = S.said('One small rise'),
        tDown = S.said('the line goes down'),
        tTrend = S.said('called the trend'),
        tNoha = S.said("Noha's trend");
      const pts = PT.map((w) => S.said(w, 4) + 0.5);
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.7, -7.2], [-0.8, 1.65, -6.7], k1),
        tgt: [-0.8, 1.2, 3],
        fov: 42,
        cx: 480,
        cy: 430,
      });
      const R = Pl.classroom(C, t);
      const aPose =
        t < tJoin
          ? { ...Kids.holding('marker'), face: 'explaining', turn: 30 }
          : t < tPat
            ? { ...Cast.pose('present'), face: 'explaining', turn: 30 }
            : { ...Cast.pose('point'), face: 'determined', turn: 35 };
      const nPose =
        t < tNoha
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 }
          : { ...Cast.pose('handsOnHips'), face: 'smug', turn: 25 };
      const mPose =
        t < tRise
          ? { ...Cast.pose('stand'), face: 'listening', turn: 20 }
          : { ...Cast.pose('think'), face: 'thinking', turn: 20 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'mahmoud', -2.4, 0.9, t, mPose),
          Kids.at(C, 'noha', -1.1, 0.5, t, nPose),
          Kids.at(C, 'aya', 0.3, 0.2, t, aPose),
        ]);
      s += Work.sheet(1040, 40, 840, 860, Work.fadeIn(t, 0.4, 0.6));
      s += TS.graph(t, {
        x: 1230,
        y: 200,
        w: 600,
        h: 500,
        n: 6,
        xs: S1.t,
        vals: S1.v,
        yMax: 30,
        yStep: 5,
        xLabel: 'Week',
        yLabel: 'Screen time (hours)',
        title: "Noha's weekly screen time",
        guides: true,
        at: {
          axes: tHor + 0.6,
          scale: tVert + 0.3,
          xLab: tTitle + 1.4,
          yLab: tTitle + 1.9,
          title: tTitle + 0.6,
          pts,
          join: tJoin + 0.4,
        },
        ring: { i: 2, a: tRise + 0.2, col: Work.GREEN_D },
      });
      if (t > tScale)
        s += `<g opacity="${Work.fadeIn(t, tScale).toFixed(3)}">${HUD.T(1460, 850, 'Even steps of 5', { fam: 'Inter', weight: 500, size: 28, fill: Work.INK2 })}</g>`;
      if (t > tDown) {
        // the trend: a soft brass arrow over the whole line
        const u = ease.io(prog(t, tDown, 1.2));
        s += `<path d="M 1290 190 L ${(1290 + 500 * u).toFixed(1)} ${(190 + 200 * u).toFixed(1)}" stroke="${Work.BRASS}" stroke-width="10" stroke-linecap="round" opacity="0.75"/>`;
      }
      s += HUD.timedPill(t, 540, 110, 'Trend: going down', tTrend, { tone: 'dark', size: 44 });
      return s;
    },
  });
})();
