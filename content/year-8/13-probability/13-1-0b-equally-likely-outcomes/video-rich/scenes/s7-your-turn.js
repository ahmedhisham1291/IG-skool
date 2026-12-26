// Scene 7, your turn: two spinners, 1 to 5 and 1 to 3, added. The first spinner goes UP THE SIDE
// this time: the labels are large and stay on screen. 5-second pause, then 3 of 15 places.
(() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tHere = S.said('Here are two'),
        t5 = S.said('One is numbered'),
        t3 = S.said('The other is numbered'),
        tAdd = S.said('Their numbers'),
        tLook = S.said('Look at the labels'),
        tSide = S.said('This time the first'),
        tFill = S.said('Fill in'),
        tFind = S.said('and find the probability'),
        tPause = S.said('work it out') + 0.8,
        tReady = S.said('Ready'),
        tTable = S.said('Here is the table'),
        tCount = S.said('Count all'),
        tLoop = S.said('Now loop'),
        p = [S.said('Two and three'), S.said('Three and two'), S.said('Four and one')],
        tOut = S.said('Three out of'),
        tEq = S.said('which is equivalent');
      const c = [];
      ['five', 'ten', 'fifteen'].forEach((w, i) => c.push(S.said(w, i ? c[i - 1] + 0.05 : tCount)));
      const k0 = W.fadeIn(t, tLook - 0.2);
      const g = {
        x: 270,
        y: 790,
        c: 136,
        cols: [1, 2, 3],
        rows: [1, 2, 3, 4, 5],
        bottom: 'Second spinner',
        side: 'First spinner',
        lines: k0,
        ax: k0,
        ay: k0,
        ringSide: W.fadeIn(t, tSide) * (1 - W.fadeIn(t, tReady)),
        val: (a, b) => [a + b, W.fadeIn(t, tTable + (a - 1 + (b - 1) * 3) * 0.05)],
        fill: (a, b) =>
          a + b === 5 && t > tLoop ? '#CDEBDD' : t > c[a - 1] && t < tLoop ? '#FBF0D9' : null,
      };
      let s = Board.board(t, { label: 'Your turn' }) + Grid.draw(g);
      const steps = [
        [3, 2],
        [2, 3],
        [1, 4],
      ];
      s += Grid.loop(
        g,
        (a, b) => steps.some(([x, y], i) => a === x && b === y && t > p[i]),
        W.fadeIn(t, p[0]),
      );
      // the spinners: large in the middle at first, then small at the top right
      const m = K.ease.io(K.prog(t, tLook - 0.4, 0.8));
      const at = (big, small) => K.lerp(big, small, m);
      const show = W.fadeIn(t, tHere) * (1 - W.fadeIn(t, tReady - 0.2, 0.4));
      if (show > 0) {
        const r = at(230, 125);
        const xa = at(560, 1140),
          xb = at(1360, 1560),
          y = at(470, 210);
        s += `<g opacity="${show.toFixed(3)}">${Grid.spinner(xa, y, r, 5, 40 + 8 * Math.sin(t * 2))}${Grid.spinner(xb, y, r, 3, 70 + 8 * Math.cos(t * 2))}${t > t5 ? HUD.T(xa, y + r + 66, 'first: 1 to 5', { size: 48, fill: W.BRASS_D }) : ''}${t > t3 ? HUD.T(xb, y + r + 66, 'second: 1 to 3', { size: 48, fill: W.SKY_D }) : ''}</g>`;
      }
      s += ink(t, tAdd, 960, 880, 'Add the two numbers', {
        anchor: 'middle',
        ...J(64),
        out: tLook - 0.4,
      });
      const X = 900;
      s += HUD.timedPill(t, 1330, 520, 'First spinner: up the side!', tSide + 0.4, {
        tone: 'brass',
        size: 54,
        out: tPause - 0.2,
      });
      s += ink(t, tFill, X, 660, '1.  Fill in the totals.', { ...J(54), out: tPause - 0.2 });
      s += ink(t, tFind, X, 750, '2.  Find P(total of 5).', { ...J(54), out: tPause - 0.2 });
      s += HUD.pauseCard(t, tPause, 5, 1330, 640);
      const n = c.filter((a) => t >= a).length;
      if (n && t < tLoop) s += HUD.T(1300, 480, n * 5, { size: 230, fill: W.BRASS_D });
      s += ink(t, tLoop, X, 200, 'Totals of 5:', J(66, W.GREEN_D));
      ['2 + 3', '3 + 2', '4 + 1'].forEach(
        (q, i) => (s += ink(t, p[i], X + i * 300, 330, q, J(80))),
      );
      const k = W.fadeIn(t, tOut);
      if (k > 0)
        s += `<g opacity="${k.toFixed(3)}">${HUD.T(X, 610, 'P(total of 5)  =', { size: 72, anchor: 'start' })}${Grid.frac(X + 540, 610, 3, 15, 130)}${t > tEq ? HUD.T(X + 740, 610, '=', { size: 88 }) + Grid.frac(X + 800, 610, 1, 5, 130, W.GREEN_D) : ''}</g>`;
      return s;
    },
  });
})();
