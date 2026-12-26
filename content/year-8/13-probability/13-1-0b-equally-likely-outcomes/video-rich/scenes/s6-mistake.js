// Scene 6, the common mistake: eleven totals, so 1/11 each. The table shows the totals do not come
// equally often; count the outcomes. A total of 3 is (1, 2) and (2, 1): 2 of the 36.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tNoha = S.said('Noha says'),
        tEach = S.said('so each one'),
        tNo = S.said('No!'),
        t7 = S.said('Seven is there'),
        t12 = S.said('Twelve is there'),
        tNot = S.said('The totals are not'),
        tCross = S.said('The crosses are'),
        tCount = S.said('So always count'),
        t3 = S.said('For a total of'),
        t12a = S.said('count one, two'),
        t21a = S.said('and also two'),
        tTwo = S.said('That is two'),
        tEq = S.said('which is equivalent');
      const g = {
        x: 250,
        y: 800,
        c: 118,
        cols: D.D6,
        rows: D.D6,
        bottom: 'First dice',
        side: 'Second dice',
        val: (a, b) => [a + b, 1],
        hotX: t > t12a && t < t21a ? 1 : t > t21a && t < tTwo ? 2 : null,
        hotY: t > t12a && t < t21a ? 2 : t > t21a && t < tTwo ? 1 : null,
        fill: (a, b) => {
          const v = a + b;
          if (v === 7 && t > t7 && t < tCount) return '#FBE3A6';
          if (v === 12 && t > t12 && t < tCount) return '#CFE3F3';
          if (v === 3 && t > t3) return '#CDEBDD';
          return t > tCross && t < tCount ? '#E3F6EF' : null;
        },
      };
      let s = Board.board(t, { label: 'A common mistake' }) + Grid.draw(g);
      s += Grid.loop(
        g,
        (a, b) => (a === 1 && b === 2 && t > t12a) || (a === 2 && b === 1 && t > t21a),
        W.fadeIn(t, t12a),
      );
      const X = 1080;
      const k = W.fadeIn(t, tNoha) * (1 - W.fadeIn(t, tCount - 0.1, 0.35));
      if (k > 0) {
        s += `<g opacity="${k.toFixed(3)}">${HUD.T(X, 200, 'Noha: 11 camels', { size: 62, anchor: 'start' })}${t > tEach ? HUD.T(X, 370, 'each one', { size: 62, anchor: 'start', fill: W.RED_D }) + Grid.frac(X + 290, 370, 1, 11, 110, W.RED_D) : ''}`;
        const u = W.fadeIn(t, tNo, 0.4);
        if (u > 0)
          s += `<path d="M ${X - 10} 420 L ${X - 10 + 480 * u} ${420 - 170 * u}" stroke="${W.RED_D}" stroke-width="12" stroke-linecap="round"/>`;
        s += '</g>';
      }
      s += ink(t, t7, X, 580, '7:  six times', { ...J(66, W.BRASS_D), out: tCount });
      s += ink(t, t12, X, 670, '12:  only once', { ...J(66, W.SKY_D), out: tCount });
      s += ink(t, tNot, X, 780, 'totals: not equally likely', { ...J(56, W.RED_D), out: tCount });
      s += ink(t, tCross, X, 860, 'outcomes: equally likely', { ...J(56, W.GREEN_D), out: tCount });
      s += ink(t, tCount, X, 190, 'Count the outcomes,', J(66, W.GREEN_D));
      s += ink(t, tCount + 1.4, X, 275, 'not the different totals.', J(66, W.GREEN_D));
      s += ink(t, t3, X, 420, 'Total of 3:', J(62));
      s += ink(t, t12a, X, 520, '(1, 2)', J(80, W.GREEN_D));
      s += ink(t, t21a, X + 270, 520, '(2, 1)', J(80, W.GREEN_D));
      const p = W.fadeIn(t, tTwo);
      if (p > 0)
        s += `<g opacity="${p.toFixed(3)}">${HUD.T(X, 740, 'P  =', { size: 88, anchor: 'start' })}${Grid.frac(X + 190, 740, 2, 36, 120)}${t > tEq ? HUD.T(X + 420, 740, '=', { size: 88 }) + Grid.frac(X + 480, 740, 1, 18, 120, W.GREEN_D) : ''}</g>`;
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('count', 'smug', -25)],
          [tNo, P('stand', 'oops', -25)],
        ]),
        { x: 1770, y: 925, h: 290, a: tNoha, out: t7 - 0.3 },
      );
      return s;
    },
  });
})();
