// Scene 3, worked fully: neither dice shows a 1. Cross off the column and the row with a 1, loop
// the rest, count 25, over all 36.
(() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tAsk = S.said('What is the probability'),
        tCol = S.said('This column'),
        tRow = S.said('This row'),
        tLoop = S.said('Draw a loop'),
        tCount = S.said('Count them'),
        tOut = S.said('Twenty-five outcomes'),
        tSo = S.said('So the probability'),
        tTop = S.said('The top number'),
        tBot = S.said('The bottom number');
      const c = [];
      ['Five', 'ten', 'fifteen', 'twenty', 'twenty-five'].forEach((w, i) =>
        c.push(S.said(w, i ? c[i - 1] + 0.05 : tCount)),
      );
      const kc = W.fadeIn(t, tCol),
        kr = W.fadeIn(t, tRow);
      const back = W.fadeIn(t, tBot);
      const g = {
        x: 250,
        y: 800,
        c: 118,
        cols: D.D6,
        rows: D.D6,
        bottom: 'First dice',
        side: 'Second dice',
        hotX: t > tCol && t < tLoop ? 1 : null,
        hotY: t > tRow && t < tLoop ? 1 : null,
        cross: () => 1,
        dim: (a, b) => Math.max(a === 1 ? kc : 0, b === 1 ? kr : 0) * (1 - back),
        fill: (a, b) =>
          t > tBot
            ? '#E8F1FA'
            : a > 1 && b > 1 && ((t > c[a - 2] && t < tOut) || t > tTop)
              ? '#E3F6EF'
              : (a === 1 && t > tCol && t < tLoop) || (b === 1 && t > tRow && t < tLoop)
                ? '#FBEAEA'
                : null,
      };
      let s = Board.board(t, { label: 'Worked example' }) + Grid.draw(g);
      s += Grid.loop(g, (a, b) => a > 1 && b > 1, W.fadeIn(t, tLoop, 0.8));
      const X = 1080;
      s += ink(t, tAsk, X, 170, 'Neither dice shows a 1', J(66, W.SKY_D));
      s += HUD.timedPill(t, 1420, 330, 'first dice is 1: not wanted', tCol + 0.6, {
        tone: 'red',
        size: 46,
        out: tLoop,
      });
      s += HUD.timedPill(t, 1420, 450, 'second dice is 1: not wanted', tRow + 0.6, {
        tone: 'red',
        size: 46,
        out: tLoop,
      });
      const n = c.filter((a) => t >= a).length;
      if (n && t < tOut) s += HUD.T(X + 200, 500, n * 5, { size: 210, fill: W.GREEN_D });
      s += ink(t, tOut, X, 330, 'in the loop:  25', { ...J(66, W.GREEN_D) });
      s += ink(t, tOut + 1.2, X, 420, 'all the crosses:  36', { ...J(66, W.SKY_D) });
      const k = W.fadeIn(t, tSo + 0.5);
      if (k > 0)
        s += `<g opacity="${k.toFixed(3)}">${HUD.T(X, 670, 'P  =', { size: 100, anchor: 'start' })}${Grid.frac(X + 230, 670, 25, 36, 150)}</g>`;
      s += ink(t, tTop, X + 470, 590, '← in the loop', J(52, W.GREEN_D));
      s += ink(t, tBot, X + 470, 760, '← all of them', J(52, W.SKY_D));
      return s;
    },
  });
})();
