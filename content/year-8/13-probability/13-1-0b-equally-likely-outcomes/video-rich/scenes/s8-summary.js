// Scene 8, summary: the grid, the labels, the loop over all of them; count the crosses, not the
// camels; then the race again: which camel would you pick?
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tDraw = S.said('Draw a grid'),
        tOne = S.said('One object'),
        tOther = S.said('the other up'),
        tRead = S.said('Read the labels'),
        tEvery = S.said('Every place'),
        tLoop = S.said('Draw a loop'),
        tWrite = S.said('Then write'),
        tRem = S.said('And remember'),
        tNew = S.said('Noha wants'),
        tWhich = S.said('Which one'),
        tNext = S.said('Next time');
      if (t < tNew - 0.2) {
        const g = {
          x: 250,
          y: 800,
          c: 118,
          cols: D.D6,
          rows: D.D6,
          bottom: 'First dice',
          side: 'Second dice',
          lines: W.fadeIn(t, tDraw),
          ax: W.fadeIn(t, tOne),
          ay: W.fadeIn(t, tOther),
          ringSide: t > tRead && t < tEvery ? 1 : 0,
          cross: (a) => W.fadeIn(t, tEvery + a * 0.12),
          fill: (a, b) => (a + b === 7 && t > tLoop ? '#FBE3A6' : null),
        };
        let s = Board.board(t, { label: 'Summary' }) + Grid.draw(g);
        s += Grid.capsule(g, [1, 6], [6, 1], K.ease.io(K.prog(t, tLoop, 0.9)), W.BRASS_D);
        const X = 1080;
        s += ink(t, tOne, X, 170, '1.  bottom, and side', J(58));
        s += ink(t, tRead, X, 270, '2.  read the labels', J(58, W.BRASS_D));
        s += ink(t, tEvery, X, 370, '3.  equally likely places', J(58, W.GREEN_D));
        s += ink(t, tLoop, X, 470, '4.  loop the ones you want', J(58));
        const k = W.fadeIn(t, tWrite);
        if (k > 0)
          s += `<g opacity="${k.toFixed(3)}">${HUD.T(X, 670, 'P  =', { size: 88, anchor: 'start' })}${Grid.frac(X + 200, 670, 'in the loop', 'all of them', 68, W.SKY_D)}</g>`;
        s += HUD.timedPill(t, 1450, 860, 'Count the crosses, not the camels', tRem, {
          tone: 'brass',
          size: 46,
        });
        return s;
      }
      let s = Race.draw({
        t,
        steps: (n) => D.dice.filter((p) => D.total(p) === n).length,
        lit: (n) =>
          t > tWhich && n === 2 + (Math.floor((t - tWhich) * 4) % 11) && t < tNext
            ? '#FBF0D9'
            : null,
      });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('think', 'thinking', 25)],
          [tNext, P('wave', 'happy', 20)],
        ]),
        { x: 225, y: 455, h: 400, a: -1 },
      );
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('stand', 'smug', 25)],
          [tNext, P('wave', 'happy', 20)],
        ]),
        { x: 225, y: 930, h: 400, a: -1 },
      );
      s += HUD.timedPill(t, 1160, 480, 'Which camel would you pick?', tWhich, {
        tone: 'dark',
        size: 64,
        out: tNext,
      });
      s += HUD.timedPill(t, 1160, 480, 'Next: coins, and a tree', tNext, {
        tone: 'dark',
        size: 64,
      });
      return s;
    },
  });
})();
