// Scene 5, do it with me: a total less than 5. Which totals? 2, 3 and 4, not 5 itself. Loop them
// and count 1 + 2 + 3 = 6 of the 36.
(() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const COL = { 2: '#CFE3F3', 3: '#FBE3A6', 4: '#CDEBDD' };
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tAsk = S.said('What is the probability'),
        tWhich = S.said('Which totals'),
        tTwo = S.said('Two', tWhich),
        tNot = S.said('Not five'),
        tLoop = S.said('Draw a loop'),
        q = [S.said('How many twos'), S.said('How many threes'), S.said('How many fours')],
        a = [S.said('One', q[0]), S.said('Two', q[1]), S.said('Three', q[2])],
        tSum = S.said('One plus two'),
        tSo = S.said('So the probability'),
        tEq = S.said('which is equivalent'),
        tSame = S.said('That is the same');
      const g = {
        x: 250,
        y: 800,
        c: 118,
        cols: D.D6,
        rows: D.D6,
        bottom: 'First dice',
        side: 'Second dice',
        val: (x, y) => [x + y, 1],
        dim: (x, y) => (x + y > 5 || (x + y === 5 && t > tNot + 1) ? W.fadeIn(t, tLoop) * 0.7 : 0),
        fill: (x, y) => {
          const v = x + y;
          if (v === 5 && t > tNot && t < tLoop) return '#FBEAEA';
          return v < 5 && t > q[v - 2] ? COL[v] : null;
        },
      };
      let s = Board.board(t, { label: 'Do it with me' }) + Grid.draw(g);
      s += Grid.loop(g, (x, y) => x + y < 5, W.fadeIn(t, tLoop, 0.8));
      const X = 1080;
      s += ink(t, tAsk, X, 170, 'P(total less than 5)', J(72, W.SKY_D));
      s += ink(t, tTwo, X, 280, '2,  3,  4', J(80, W.GREEN_D));
      s += ink(t, tNot, X + 390, 280, 'not 5', J(64, W.RED_D));
      [2, 3, 4].forEach((v, i) => {
        s += ink(t, q[i], X, 400 + i * 82, `How many ${v}s?`, { size: 50 });
        s += ink(t, a[i], X + 420, 404 + i * 82, i + 1, J(74, W.GREEN_D));
      });
      s += ink(t, tSum, X + 500, 486, '1 + 2 + 3 = 6', J(56, W.GREEN_D));
      const k = W.fadeIn(t, tSo + 0.4);
      if (k > 0)
        s += `<g opacity="${k.toFixed(3)}">${HUD.T(X, 740, 'P  =', { size: 88, anchor: 'start' })}${Grid.frac(X + 190, 740, 6, 36, 120)}${t > tEq ? HUD.T(X + 420, 740, '=', { size: 88 }) + Grid.frac(X + 480, 740, 1, 6, 120, W.GREEN_D) : ''}</g>`;
      s += HUD.timedPill(t, 1440, 890, 'the same as camel 7!', tSame, { tone: 'brass', size: 50 });
      return s;
    },
  });
})();
