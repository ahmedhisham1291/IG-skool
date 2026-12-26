// Scene 7, summary: five lines beside the diagram; then the payoff: the Falcons win the day, and
// Ahmed's prize for the most consistent team is to put the karts away.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const X = Stem({
    cx: 1270,
    y: 270,
    rh: 100,
    size: 66,
    step: 50,
    stems: [3, 4, 5],
    left: D.falcons,
    right: D.sharks,
    head: 48,
  });
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tTwo = S.said('A back-to-back'),
        tBoth = S.said('On both sides'),
        tKey = S.said('Each side needs'),
        tCmp = S.said('Compare an average'),
        tRan = S.said('and the range'),
        tSlow = S.said('And for times'),
        tWin = S.said('So the Falcons'),
        tAsk = S.said('Ahmed asks'),
        tGive = S.said('Yassir gives'),
        tTurn = S.said('It is his turn');
      let s = Board.board(t, { label: t < tWin ? 'Summary' : '' });
      const kL = 1 - W.fadeIn(t, tWin - 0.1, 0.4);
      if (kL > 0) {
        const row = (i, y, at, parts) =>
          g(
            W.fadeIn(t, at),
            `<circle cx="118" cy="${y - 16}" r="28" fill="${W.INK}"/>` +
              HUD.T(118, y - 3, String(i), { size: 36, fill: '#FFFFFF' }),
          ) +
          parts.map(([a, txt], j) => ink(t, a, 172, y + j * 60, txt, { j: 1, size: 50 })).join('');
        let a = row(1, 170, tTwo, [[tTwo, 'Two sets, one stem.']]);
        a += row(2, 280, tBoth, [
          [tBoth, 'Smallest leaf nearest the stem,'],
          [tBoth + 0.8, 'on both sides.'],
        ]);
        a += row(3, 450, tKey, [[tKey, 'A key for each side.']]);
        a += row(4, 560, tCmp, [
          [tCmp, 'Average: which set is higher.'],
          [tRan, 'Range: which is more consistent.'],
        ]);
        a += row(5, 730, tSlow, [[tSlow, 'Times: higher means slower.']]);
        const near = (list) => (r, v) =>
          t > tBoth + 0.4 && t < tKey && list.includes(v) ? W.GREEN_D : null;
        a += X.frame(t, tTwo);
        a +=
          X.leaves(t, 'left', { at: () => tTwo + 0.4, hl: near([38, 41, 52]) }) +
          X.leaves(t, 'right', { at: () => tTwo + 0.4, hl: near([48, 50]) });
        a += ink(t, tKey, 1010, 610, 'Falcons: 1 | 4 means 41 seconds', {
          size: 44,
          fill: W.SKY_D,
        });
        a += ink(t, tKey + 0.6, 1010, 680, 'Sharks: 4 | 8 means 48 seconds', {
          size: 44,
          fill: W.BRASS_D,
        });
        a += ink(t, tCmp, 1010, 790, `Medians: ${D.falcons.median} s and ${D.sharks.median} s`, {
          j: 1,
          size: 54,
        });
        a += ink(t, tRan, 1010, 865, `Ranges: ${D.falcons.range} s and ${D.sharks.range} s`, {
          j: 1,
          size: 54,
        });
        s += g(kL, a);
      }
      const kP = W.fadeIn(t, tWin);
      if (kP > 0) {
        let a =
          Draw.track(42, 1878, 590, 280) +
          Draw.kart(560, 670, 1.15, '#3498DB') +
          Draw.kart(1330, 670, 1.15, '#C9A35B');
        a += HUD.timedPill(t, 560, 130, 'Falcons: faster on average', tWin + 0.2, {
          tone: 'sky',
          size: 52,
        });
        a += Draw.trophy(560, 410, 1);
        a += HUD.timedPill(t, 1330, 130, 'Sharks: more consistent', tAsk + 0.4, {
          tone: 'brass',
          size: 52,
        });
        s += g(kP, a);
        s += HUD.timedPill(t, 1330, 300, 'Prize: put the karts away', tTurn, {
          tone: 'dark',
          size: 52,
        });
      }
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('handsOnHips', 'proud', -25)],
          [tGive, P('celebrate', 'excited', -25)],
          [tTurn, P('stand', 'oops', -25)],
        ]),
        { x: 1780, a: tAsk },
      );
      s += Board.kid(t, 'yassir', H('stopwatch', 'smug', 25), { x: 170, a: tGive });
      return s;
    },
  });
})();
