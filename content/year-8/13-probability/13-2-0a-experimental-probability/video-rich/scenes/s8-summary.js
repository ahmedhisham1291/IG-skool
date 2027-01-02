// Scene 8, summary: think or throw, many throws, compare, add two sets; then the kitchen floor is
// wet, and the probability that Yassir cleans it is 1.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { eq, die, group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's8',
    place: (t, S) => t > S.said('Yassir picks') - 0.2,
    draw(t, S) {
      const tT = S.said('Theoretical'),
        tE = S.said('Experimental'),
        tF = S.said('Frequency,'),
        tL = S.said('Use a large'),
        tC = S.said('Then compare'),
        tClose = S.said('If the two are'),
        tFar = S.said('If they are far'),
        tTwo = S.said('And two sets'),
        tAdd = S.said('Add the frequencies'),
        tY = S.said('Yassir picks'),
        t201 = S.said('for throw number'),
        tMum = S.said('His mother'),
        tP = S.said('The probability that you'),
        tOne = S.said('is one', tP);
      if (t < tY - 0.2) {
        let s = Board.board(t, { label: 'Summary' });
        s += group(vis(t, tT), die(170, 195, 120, 5));
        s +=
          ink(t, tT, 270, 185, 'Theoretical probability', J(58, W.SKY_D)) +
          ink(t, tT + 1, 270, 245, 'think', { size: 48 });
        s += group(vis(t, tE), Lab.bottle(170, 400, 180));
        s +=
          ink(t, tE, 270, 365, 'Experimental probability', J(58, W.SKY_D)) +
          ink(t, tE + 1, 270, 425, 'throw and count', { size: 48 });
        s += eq(t, tF, 1000, 290, ['=', ['frequency', 'total number of throws']], {
          size: 76,
          fill: W.GREEN_D,
        });
        const row = (y, a, txt, col) => ink(t, a, 110, y, txt, J(58, col));
        s += row(580, tL, 'Use a large number of throws.', W.INK);
        s += row(690, tC, 'Then compare:', W.INK);
        s += ink(t, tClose, 560, 690, 'close: it seems fair', J(58, W.GREEN_D));
        s += ink(t, tFar, 560, 770, 'far apart: it may be biased', J(58, W.RED_D));
        s += row(880, tTwo, 'Two sets of results?', W.BRASS_D);
        s += ink(t, tAdd, 700, 880, 'Add the frequencies, add the throws.', J(58));
        return s;
      }
      let s = '';
      s +=
        t < tMum
          ? group(1, Lab.bottle(590, 560, 300))
          : Lab.toss(t, tMum - 0.01, 0.9, {
              x0: 590,
              y0: 560,
              x1: 1060,
              floor: 890,
              h: 300,
              stands: false,
            });
      s += HUD.timedPill(t, 1130, 260, 'throw number 201', t201, {
        tone: 'sky',
        size: 72,
        out: tMum,
      });
      s += HUD.timedPill(t, 1130, 260, 'P(you clean this) = 1', tOne - 1, {
        tone: 'dark',
        size: 92,
      });
      s += Board.kid(
        t,
        'yassir',
        by(t, [
          [0, P('present', 'excited', 25)],
          [tMum, P('stand', 'worried', 25)],
          [tOne, P('shrug', 'smug', 20)],
        ]),
        { x: 350, y: 935, h: 510, a: tY - 0.5 },
      );
      return s;
    },
  });
})();
