// Scene 5, the common mistake: the mode read as a leaf. Quiz scores out of 50:
// 1|8 9, 2|4 5 5, 3|0 2 5 5 5 7, 4|1 3 5. Ahmed says the mode is 5 (the leaf 5 appears six
// times, in three rows). Read with the stem: 25 twice, 35 three times. The mode is 35.
(() => {
  const { ease, prog, mix } = K;
  const Q = D.quiz;
  const isFive = (r, i) => Q.rows[r].leaves[i] === 5;
  Lesson.add({
    id: 's5',
    lines: [
      'Now a mistake that costs marks.',
      'This diagram shows the scores of fourteen students in a class quiz, out of fifty.',
      { text: 'Key: three and five means thirty-five.', hold: 0.3 },
      {
        text: 'The question asks for the mode. Ahmed answers in two seconds. The mode is five.',
        hold: 0.5,
      },
      'He has counted leaves. The leaf five appears six times, in three different rows.',
      { text: 'But a leaf on its own is not a value. Nobody scored five.', hold: 0.4 },
      'Read each leaf with its stem. Twenty-five appears twice. Thirty-five appears three times.',
      { text: 'So the mode is thirty-five.', hold: 0.4 },
      { text: 'Talia, one. Ahmed, nil.', hold: 0.8 },
    ],
    draw(t, S) {
      const tShows = S.said('This diagram'),
        tKey = S.said('Key: three'),
        tAsk = S.said('The question asks'),
        tAh = S.said('The mode is five'),
        tCounted = S.said('He has counted'),
        tBut = S.said('But a leaf'),
        tRead = S.said('Read each leaf'),
        t25 = S.said('Twenty-five appears'),
        t35 = S.said('Thirty-five appears'),
        tSo = S.said('So the mode'),
        tScore = S.said('Talia, one');
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.5, 1.7, -7.0], [-0.7, 1.65, -6.5], k1),
        tgt: [-0.7, 1.2, 3],
        fov: 42,
        cx: 480,
        cy: 430,
      });
      const R = Pl.classroom(C, t);
      const aPose =
        t < tAh
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 }
          : t < tBut
            ? { ...Cast.pose('point'), face: 'smug', turn: 30 }
            : t < tScore
              ? { ...Cast.pose('handsOnHips'), face: 'oops', turn: 25 }
              : { ...Cast.pose('shrug'), face: 'deadpan', turn: 25 };
      const tPose =
        t < tBut
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 }
          : t < tScore
            ? { ...Kids.holding('marker'), face: 'explaining', turn: 35 }
            : { ...Cast.pose('armsFolded'), face: 'smug', turn: 25 };
      const yPose = { ...Cast.pose('stand'), face: t < tBut ? 'listening' : 'thinking', turn: 15 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'yassir', -2.4, 0.9, t, yPose),
          Kids.at(C, 'ahmed', -1.1, 0.4, t, aPose),
          Kids.at(C, 'talia', 0.3, 0.3, t, tPose),
        ]);
      s += Work.sheet(1040, 40, 840, 860, Work.fadeIn(t, tShows - 0.3, 0.6));
      s += SL.label(t, tShows, 1080, 92, 'Class quiz scores (out of 50)');
      const col = (r, i) => {
        if (!isFive(r, i)) return Work.SKY_D;
        if (t > tRead) return Q.rows[r].stem === 3 ? Work.GREEN_D : Work.INK2;
        if (t > tCounted) return Work.RED_D;
        return Work.SKY_D;
      };
      const fives = [];
      Q.rows.forEach((row, r) => row.leaves.forEach((l, i) => l === 5 && fives.push({ r, i })));
      s += SL.diagram(t, {
        x: 1200,
        y: 240,
        rh: 84,
        size: 52,
        cw: 66,
        rows: Q.rows,
        at: { frame: tShows + 0.4 },
        leafAt: (r, i) => tShows + 1.0 + r * 0.25 + i * 0.07,
        leafCol: col,
        key: { a: tKey, text: 'Key: 3 | 5 means 35' },
        ring:
          t < tRead
            ? fives.map((f, k) => ({ ...f, a: tCounted + 0.8 + k * 0.25, col: Work.RED_D }))
            : fives
                .filter((f) => Q.rows[f.r].stem === 3)
                .map((f) => ({ ...f, a: t35, col: Work.GREEN_D })),
        rowMark: t > t35 ? { r: 2, a: t35, col: Work.GREEN_D } : null,
        w: 560,
      });
      s += HUD.bubble(t, tAh, 'Mode = 5', 700, 170, 560, 330, { size: 40, out: tRead });
      s += HUD.timedPill(t, 1460, 760, 'Nobody scored 5', tBut + 1.2, {
        tone: 'red',
        size: 32,
        out: t25 - 0.2,
      });
      s += HUD.timedPill(t, 1460, 760, '25 twice, 35 three times', t25, {
        tone: 'sky',
        size: 32,
        out: tSo - 0.2,
      });
      s += HUD.timedPill(t, 1460, 760, 'Mode = 35', tSo, { tone: 'green', size: 40 });
      s += HUD.timedPill(t, 560, 120, 'Talia 1 – 0 Ahmed', tScore, { tone: 'dark', size: 44 });
      return s;
    },
  });
})();
