// Scene 8, summary: the four steps beside the tray; then back at the camp the dice stop on six and
// six, one chance in thirty-six, and Hadeer wins the slice.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { eq, roll, group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's8',
    place: (t, S) => t > S.said('Now Talia throws') - 0.2,
    draw(t, S) {
      const t1 = S.said('Draw a grid'),
        t2 = S.said('Count all the'),
        t3 = S.said('Count the boxes you'),
        t4 = S.said('Write one'),
        tHook = S.said('And remember'),
        tN = S.said('Now Talia throws'),
        tRoll = S.said('They roll'),
        t6 = S.said('Six.'),
        t66 = S.said('And six'),
        t12 = S.said('Twelve!'),
        tWin = S.said('Hadeer wins'),
        tOne = S.said('One chance'),
        tUn = S.said('Unlikely is'),
        tE = S.said('Eslam looks'),
        tNext = S.said('Next time');
      if (t < tN - 0.2) {
        let s = Board.board(t, { label: 'Summary' });
        s += Camp.tray(t, {
          a: t1,
          cell: (a, b) => {
            const on = a + b === 7 && t > t3;
            const n = a - 1 + (b - 1) * 6;
            return {
              text: a + b,
              size: 60,
              a: t1 + 0.3,
              fill: on ? '#CDEBDD' : t > t2 && n < (t - t2) * 30 && t < t3 ? '#F3DF83' : null,
              ring: on ? W.GREEN_D : null,
            };
          },
        });
        const X = 1060;
        s += ink(t, t1, X, 210, 'Draw a grid: 1 box, 1 outcome', J(56));
        s += ink(t, t2, X, 320, 'Count all the boxes:  36', J(56));
        s += ink(t, t3, X, 430, 'Count the ones you want:  6', J(56));
        s += eq(t, t4, X, 570, ['P(7)  =', ['6', '36'], '=', ['1', '6']], {
          size: 88,
          fill: W.GREEN_D,
        });
        s += HUD.timedPill(t, 1420, 800, 'Count the boxes, not the totals', tHook + 0.8, {
          tone: 'brass',
          size: 52,
        });
        return s;
      }
      const end = t > tE - 0.1;
      let s = Camp.pizza(1215, 850, 330, 1 - K.fade(t, tWin + 1.2, 0.8));
      if (!end) {
        s += group(
          vis(t, tN, tE - 0.1),
          t < tRoll
            ? roll(t, 1e9, 1, 735, 640, 175, 6, { from: 40 }) +
                roll(t, 1e9, 1, 940, 640, 175, 6, { from: 40 })
            : roll(t, tRoll, Math.max(0.6, t6 - tRoll), 735, 640, 175, 6) +
                roll(t, tRoll + 0.2, Math.max(0.6, t66 - tRoll - 0.1), 940, 640, 175, 6),
        );
      }
      s += HUD.timedPill(t, 970, 380, '6 + 6 = 12', t12, { tone: 'dark', size: 92, out: tE });
      s += HUD.timedPill(t, 970, 180, 'Hadeer wins the slice!', tWin, {
        tone: 'green',
        size: 62,
        out: tOne,
      });
      s += HUD.timedPill(t, 970, 180, '1 chance in 36', tOne, { tone: 'sky', size: 66, out: tUn });
      s += HUD.timedPill(t, 970, 180, 'Unlikely is not impossible.', tUn, {
        tone: 'brass',
        size: 66,
        out: tE,
      });
      s += HUD.bubble(t, tNext, 'Next time, we order two!', 880, 260, 470, 440, { size: 64 });
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, P('point', 'excited', 25)],
          [t12, P('stand', 'surprised', 25)],
        ]),
        { x: 330, y: 935, h: 500, a: tN - 0.5, out: tWin - 0.1 },
      );
      s += Board.kid(t, 'hadeer', P('cheer', 'cheer', 20), {
        x: 330,
        y: 935,
        h: 510,
        a: tWin,
        out: tE - 0.1,
      });
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('shrug', 'deadpan', 30)],
          [tNext, P('point', 'laughing', 25)],
        ]),
        { x: 360, y: 935, h: 520, a: tE },
      );
      return s;
    },
  });
})();
