// Scene 7, summary: three points (draw it: time across, points plotted, straight lines; the trend
// and the biggest change by the steepest line; between two points is only an estimate), then
// Noha's payoff: the trend is down, the phone stays.
(() => {
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's7',
    lines: [
      'To sum up.',
      'A time series graph shows how data changes over time.',
      {
        text: 'Time goes across. Plot each point accurately, then join the points with straight lines.',
        hold: 0.3,
      },
      'The trend is how the data changes over the whole time.',
      {
        text: 'For the biggest rise or fall, work out each change. The steepest line wins, not the highest point.',
        hold: 0.3,
      },
      { text: 'And a value read between two points is only an estimate.', hold: 0.4 },
      'As for Noha: the trend is down. The phone stays.',
      { text: 'For now.', hold: 1.0 },
    ],
    draw(t, S) {
      const t1 = S.said('Time goes across'),
        t2 = S.said('The trend is how'),
        t3 = S.said('And a value'),
        tNoha = S.said('As for Noha'),
        tNow = S.said('For now');
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -8.6], [-0.9, 1.6, -7.8], k1),
        tgt: [-0.9, 1.15, 2],
        fov: 40,
        cx: 520,
        cy: 520,
      });
      const P = Pl.pitch(C, t, { gold: true, benchZ: 1.8, ballX: 0.2, ballZ: -0.4 });
      const nPose =
        t < tNoha
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 }
          : t < tNow
            ? { ...Kids.holding('phone'), face: 'smug', turn: 25, headTilt: 5 }
            : { ...Kids.holding('phone'), face: 'deadpan', turn: 25, headTilt: 5 };
      const aPose = {
        ...Cast.pose(t < tNoha ? 'stand' : 'armsFolded'),
        face: t < tNow ? 'listening' : 'smug',
        turn: 20,
      };
      const mPose = { ...Cast.pose('handsOnHips'), face: 'listening', turn: -20 };
      let s =
        P.bg +
        W3.paint([
          ...P.items,
          Kids.at(C, 'aya', -2.7, 0.5, t, aPose),
          Kids.at(C, 'noha', -1.3, 0.0, t, nPose),
          Kids.at(C, 'mahmoud', 0.2, 0.6, t, mPose),
        ]);
      s += HUD.card(t, {
        a: 0.6,
        x: 1000,
        y: 60,
        w: 860,
        title: 'Time series graphs',
        rows: [
          {
            a: t1,
            segs: [
              ['1  ', HUD.C.brass],
              ['Time across; plot, then', HUD.C.white],
            ],
            size: 40,
          },
          { a: t1 + 2.0, segs: [['    join with straight lines', HUD.C.white]], size: 40, gap: 6 },
          {
            a: t2,
            segs: [
              ['2  ', HUD.C.brass],
              ['Trend: the overall direction', HUD.C.white],
            ],
            size: 40,
            gap: 22,
          },
          {
            a: S.said('For the biggest'),
            segs: [['    Biggest change: steepest line', HUD.C.white]],
            size: 40,
            gap: 6,
          },
          {
            a: t3,
            segs: [
              ['3  ', HUD.C.brass],
              ['Between points: an estimate', HUD.C.white],
            ],
            size: 40,
            gap: 22,
          },
        ],
      });
      s += HUD.timedPill(t, 560, 120, 'Trend down. Phone stays.', tNoha + 1.2, {
        tone: 'green',
        size: 40,
      });
      return s;
    },
  });
})();
