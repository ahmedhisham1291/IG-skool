// Scene 4, with me: back to Noha's graph. In which week did the screen time fall the most?
// Changes week to week: -3, +1, -5, -3, -2. The biggest fall is 5 hours, weeks 3 to 4: the
// steepest line down. (Week 4: her phone was being repaired.)
(() => {
  const { ease, prog, mix } = K;
  const S1 = D.screen;
  Lesson.add({
    id: 's4',
    lines: [
      'Back to Noha. Her dad asks a fair question.',
      { text: 'Between which two weeks did her screen time fall the most?', hold: 0.4 },
      'Your go, with me. Find each change, week to week.',
      'Week one to two: down three. Two to three: up one.',
      'Three to four: down five. Four to five: down three. Five to six: down two.',
      { text: 'The biggest fall is five hours, from week three to week four.', hold: 0.3 },
      { text: 'On the graph, it is the steepest line going down.', hold: 0.5 },
      { text: 'Noha remembers week four. Her phone was being repaired.', hold: 0.8 },
    ],
    draw(t, S) {
      const tQ = S.said('Between which'),
        tGo = S.said('Your go'),
        tBig = S.said('The biggest fall'),
        tSteep = S.said('steepest line'),
        tRem = S.said('Noha remembers'),
        tRep = S.said('Her phone was');
      const chg = [
        S.said('Week one to two'),
        S.said('Two to three'),
        S.said('Three to four'),
        S.said('Four to five'),
        S.said('Five to six'),
      ].map((x) => x + 0.6);
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.5, 1.7, -7.0], [-0.7, 1.65, -6.5], k1),
        tgt: [-0.7, 1.2, 3],
        fov: 42,
        cx: 480,
        cy: 430,
      });
      const R = Pl.classroom(C, t);
      const nPose =
        t < tRem
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 }
          : t < tRep
            ? { ...Cast.pose('think'), face: 'thinking', turn: 25 }
            : { ...Cast.pose('shrug'), face: 'deadpan', turn: 25 };
      const aPose =
        t < tGo
          ? { ...Cast.pose('stand'), face: 'listening', turn: 20 }
          : { ...Kids.holding('marker'), face: 'explaining', turn: 35 };
      const mPose =
        t < tRep + 1
          ? { ...Cast.pose('stand'), face: 'listening', turn: 15 }
          : { ...Cast.pose('armsFolded'), face: 'smug', turn: 15 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'mahmoud', -2.4, 0.9, t, mPose),
          Kids.at(C, 'noha', -1.1, 0.4, t, nPose),
          Kids.at(C, 'aya', 0.3, 0.3, t, aPose),
        ]);
      s += Work.sheet(1040, 40, 840, 860, 1);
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
        at: {
          axes: -2,
          scale: -2,
          xLab: -2,
          yLab: -2,
          title: -2,
          pts: S1.v.map(() => -2),
          join: -2,
        },
        chg: {
          a: chg,
          text: (d) => (d > 0 ? `+${d}` : `−${-d}`),
          flip: [true, false, false, false, false],
        },
        hl: { seg: S1.fall, a: tBig, col: Work.RED_D },
      });
      s += HUD.timedPill(t, 540, 110, 'Biggest fall?', tQ, {
        tone: 'dark',
        size: 44,
        out: tBig - 0.3,
      });
      s += HUD.timedPill(t, 540, 110, 'Weeks 3 to 4: down 5 hours', tBig, {
        tone: 'red',
        size: 40,
      });
      s += HUD.timedPill(t, 1460, 850, 'Steepest line down = biggest fall', tSteep, {
        tone: 'brass',
        size: 28,
      });
      return s;
    },
  });
})();
