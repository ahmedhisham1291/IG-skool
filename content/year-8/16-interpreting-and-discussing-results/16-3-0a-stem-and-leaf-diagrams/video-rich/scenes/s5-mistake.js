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
        tAh = S.said('The mode is five'),
        tCounted = S.said('He has counted'),
        tBut = S.said('But a leaf'),
        tRead = S.said('Read each leaf'),
        t25 = S.said('Twenty-five appears'),
        t35 = S.said('Thirty-five appears'),
        tSo = S.said('So the mode'),
        tScore = S.said('Talia, one');
      const DG = { x: 260, y: 300, rh: 140, size: 112, sw: 124, cw: 120, w: 1000 };
      let s = Board.board(t, {
        label: 'Class quiz scores (out of 50)',
        k: Work.fadeIn(t, tShows - 0.6, 0.6),
      });
      const col = (r, i) => {
        if (!isFive(r, i)) return Work.SKY_D;
        if (t > tRead) return Q.rows[r].stem === 3 ? Work.GREEN_D : Work.INK2;
        if (t > tCounted) return Work.RED_D;
        return Work.SKY_D;
      };
      const fives = [];
      Q.rows.forEach((row, r) => row.leaves.forEach((l, i) => l === 5 && fives.push({ r, i })));
      s += SL.diagram(t, {
        ...DG,
        rows: Q.rows,
        at: { frame: tShows + 0.4 },
        leafAt: (r, i) => tShows + 1.0 + r * 0.25 + i * 0.07,
        leafCol: col,
        key: { a: tKey, size: 48, dy: -40, text: 'Key: 3 | 5 means 35' },
        ring:
          t < tRead
            ? fives.map((p, k) => ({ ...p, a: tCounted + 0.8 + k * 0.25, col: Work.RED_D }))
            : fives
                .filter((p) => Q.rows[p.r].stem === 3)
                .map((p) => ({ ...p, a: t35, col: Work.GREEN_D })),
        rowMark: t > t35 ? { r: 2, a: t35, col: Work.GREEN_D } : null,
      });
      s += HUD.timedPill(t, 1480, 300, 'Nobody scored 5', tBut + 1.2, {
        tone: 'red',
        size: 44,
        out: t25 - 0.2,
      });
      s += HUD.timedPill(t, 1480, 300, '25 twice, 35 three times', t25, {
        tone: 'sky',
        size: 40,
        out: tSo - 0.2,
      });
      s += HUD.timedPill(t, 1480, 300, 'Mode = 35', tSo, { tone: 'green', size: 56 });
      s += HUD.timedPill(t, 1480, 440, 'Talia 1 – 0 Ahmed', tScore, { tone: 'dark', size: 48 });
      const aPose =
        t < tBut
          ? { ...Cast.pose('point'), face: 'smug', turn: -30 }
          : { ...Cast.pose('shrug'), face: 'oops', turn: -25 };
      s += Board.kid(t, 'ahmed', aPose, { x: 1790, a: tAh - 1.2, out: tRead - 0.2 });
      s += HUD.bubble(t, tAh, 'Mode = 5', 1560, 640, 1760, 720, { size: 52, out: tRead });
      const tPose =
        t < tScore
          ? { ...Kids.holding('marker'), face: 'explaining', turn: -30 }
          : { ...Cast.pose('armsFolded'), face: 'smug', turn: -25 };
      s += Board.kid(t, 'talia', tPose, { x: 1790, a: tRead });
      return s;
    },
  });
})();
