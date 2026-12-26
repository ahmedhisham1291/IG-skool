// Scene 4, the table of totals: the same grid, each place holding its total. The six 7s make a
// line; there is one 12.
(() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tTotal = S.said('They move on'),
        tSame = S.said('So take the same'),
        t11 = S.said('One and one'),
        t21 = S.said('Two and one'),
        tKeep = S.said('Keep going'),
        t66 = S.said('until six and'),
        tFind = S.said('Now find every'),
        tLine = S.said('Look'),
        tLoop = S.said('Draw a loop'),
        tSix = S.said('Six out of'),
        tEq = S.said('which is equivalent'),
        tNoha = S.said("Now find Noha's"),
        tOnly = S.said('There is only'),
        tOne = S.said('One out of'),
        tNot = S.said('So Ahmed was'),
        tMove = S.said('Six outcomes move');
      const c = [];
      ['One', 'two', 'three', 'four', 'five', 'six'].forEach((w, i) =>
        c.push(S.said(w, i ? c[i - 1] + 0.05 : tLoop + 0.5)),
      );
      const span = Math.max(1.5, t66 - tKeep);
      const at = (a, b) =>
        a === 1 && b === 1
          ? t11
          : a === 2 && b === 1
            ? t21
            : a === 6 && b === 6
              ? t66 + 0.9
              : tKeep + (((b - 1) * 6 + a - 1) / 36) * span;
      const g = {
        x: 250,
        y: 800,
        c: 118,
        cols: D.D6,
        rows: D.D6,
        bottom: 'First dice',
        side: 'Second dice',
        hotX: t > t11 && t < t21 ? 1 : t > t21 && t < tKeep ? 2 : null,
        hotY: t > t11 && t < tKeep ? 1 : null,
        cross: (a, b) => 1 - W.fadeIn(t, Math.min(at(a, b), t11) - (t < tSame ? 0 : 0.2), 0.3),
        val: (a, b) => [a + b, W.fadeIn(t, at(a, b), 0.3)],
        fill: (a, b) =>
          a + b === 7 && t > tFind && (t < tNoha || t > tMove)
            ? t > c[a - 1] || t < tLoop
              ? '#FBE3A6'
              : '#FBF0D9'
            : a + b === 12 && t > tNoha
              ? '#CFE3F3'
              : null,
      };
      let s = Board.board(t, { label: 'The table of totals' }) + Grid.draw(g);
      s += Grid.capsule(g, [1, 6], [6, 1], K.ease.io(K.prog(t, tLoop, 0.9)), W.BRASS_D);
      s += Grid.loop(g, (a, b) => a + b === 12, W.fadeIn(t, tOnly), W.SKY_D);
      const X = 1080;
      s += ink(t, tTotal, X, 170, 'Every place holds a total', J(62));
      const ks = W.fadeIn(t, t11) * (1 - W.fadeIn(t, tFind - 0.2, 0.3));
      if (ks > 0) {
        const [p, q] = t > t66 ? [6, 6] : t > t21 ? [2, 1] : [1, 1];
        s += `<g opacity="${ks.toFixed(3)}">${Grid.die(X + 90, 400, 150, p, '#1C6FB7')}${HUD.T(X + 205, 425, '+', { size: 80 })}${Grid.die(X + 320, 400, 150, q, '#8A6A24')}${HUD.T(X + 440, 440, `= ${p + q}`, { size: 110, anchor: 'start' })}</g>`;
      }
      s += ink(t, tLine, X, 290, 'the 7s make a line', { size: 48, fill: W.BRASS_D, out: tLoop });
      const n = c.filter((a) => t >= a).length;
      if (n && t < tSix) s += HUD.T(X + 200, 500, n, { size: 230, fill: W.BRASS_D });
      const row = (a, y, txt, num, col, eq) => {
        const k = W.fadeIn(t, a);
        if (k <= 0) return '';
        return `<g opacity="${k.toFixed(3)}">${HUD.T(X, y, txt, { size: 68, anchor: 'start', fill: col })}${Grid.frac(X + 340, y, num, 36, 92, col)}${eq && t > eq ? HUD.T(X + 500, y, '=', { size: 80, fill: col }) + Grid.frac(X + 560, y, 1, 6, 92, col) : ''}</g>`;
      };
      s += row(tSix, 380, 'camel 7:', 6, W.BRASS_D, tEq);
      s += row(tOne, 610, 'camel 12:', 1, W.SKY_D);
      s += HUD.timedPill(t, 1440, 800, '7 is a better camel', tNot, { tone: 'green', size: 60 });
      return s;
    },
  });
})();
