// Scene 2, the idea: the grid. The first dice along the bottom, the second up the side; one throw
// is one cross; (2, 5) and (5, 2) are different; all the throws make 36 crosses.
(() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tEach = S.said('Each thing that'),
        tGrid = S.said('Here is a grid'),
        tFirst = S.said('The first dice'),
        tSecond = S.said('The second dice'),
        tGo = S.said("Let's throw"),
        tT2 = S.said('Two on the first'),
        tW2 = S.said('walk along to two'),
        tT5 = S.said('Five on the second'),
        tC5 = S.said('climb up to five'),
        tPut = S.said('Put a cross'),
        tThis = S.said('This cross is'),
        tAgain = S.said('Now throw again'),
        tW5 = S.said('Walk to five'),
        tC2 = S.said('climb to two'),
        tDiff = S.said('A different cross'),
        tSo = S.said('So two, five'),
        tAll = S.said('Now put a cross'),
        tCount = S.said('Count them'),
        t36 = S.said('There are thirty-six'),
        tFair = S.said('The dice are fair');
      const words = ['Six', 'twelve', 'eighteen', 'twenty-four', 'thirty', 'thirty-six'];
      const c = [];
      words.forEach((w, i) => c.push(S.said(w, i ? c[i - 1] + 0.05 : tCount)));
      const g = {
        x: 250,
        y: 800,
        c: 118,
        cols: D.D6,
        rows: D.D6,
        bottom: 'First dice',
        side: 'Second dice',
        lines: W.fadeIn(t, tGrid),
        ax: W.fadeIn(t, tFirst),
        ay: W.fadeIn(t, tSecond),
        hotX: t > tW2 && t < tAgain ? 2 : t > tW5 && t < tAll ? 5 : null,
        hotY: t > tC5 && t < tAgain ? 5 : t > tC2 && t < tAll ? 2 : null,
        fill: (a) => {
          const i = a - 1;
          return t > c[i] && t < t36 ? '#FBF0D9' : t > tFair ? '#E3F6EF' : null;
        },
        cross: (a, b) =>
          Math.max(
            a === 2 && b === 5 ? W.fadeIn(t, tPut) : 0,
            a === 5 && b === 2 ? W.fadeIn(t, tC2 + 0.9) : 0,
            W.fadeIn(t, tAll + 0.3 + (a - 1) * 0.3 + (b - 1) * 0.05),
          ),
      };
      let s = Board.board(t, { label: 'The idea' }) + Grid.draw(g);
      if (t > tW2 && t < tAgain)
        s += Grid.walk(g, 2, 5, K.ease.io(K.prog(t, tW2, 0.9)), K.ease.io(K.prog(t, tC5, 0.9)));
      if (t > tW5 && t < tDiff + 1.2)
        s += Grid.walk(g, 5, 2, K.ease.io(K.prog(t, tW5, 0.8)), K.ease.io(K.prog(t, tC2, 0.8)));
      const X = 1080;
      s += ink(t, tEach, X, 170, 'Outcome:', J(72, W.GREEN_D));
      s += ink(t, tEach + 0.6, X, 240, 'one thing that can happen', { size: 46 });
      const k = W.fadeIn(t, tGo) * (1 - W.fadeIn(t, tAll - 0.2, 0.35));
      if (k > 0) {
        const two = t >= tAgain;
        s += `<g opacity="${k.toFixed(3)}">`;
        if (t > (two ? tAgain : tT2))
          s +=
            Grid.die(X + 80, 390, 150, two ? 5 : 2, '#1C6FB7') +
            HUD.T(X + 80, 510, 'first', { size: 40, fill: '#1C6FB7' });
        if (t > (two ? tAgain + 0.9 : tT5))
          s +=
            Grid.die(X + 300, 390, 150, two ? 2 : 5, '#8A6A24') +
            HUD.T(X + 300, 510, 'second', { size: 40, fill: '#8A6A24' });
        s += '</g>';
      }
      s += ink(t, tThis, X, 630, '(2, 5)', { ...J(90), out: tAll - 0.2 });
      s += ink(t, tDiff, X + 330, 630, '(5, 2)', { ...J(90), out: tAll - 0.2 });
      s += ink(t, tSo, X, 730, 'two different outcomes', { ...J(62, W.RED_D), out: tAll - 0.2 });
      const n = c.filter((a) => t >= a).length;
      if (n && t < t36) s += HUD.T(X + 200, 520, n * 6, { size: 210, fill: W.BRASS_D });
      s += ink(t, t36, X, 480, '36 outcomes', J(120));
      s += ink(t, tFair, X, 610, 'Fair dice:', { size: 50 });
      s += ink(t, tFair + 0.8, X, 690, 'every cross is', J(66, W.GREEN_D));
      s += ink(t, tFair + 0.8, X, 770, 'equally likely', J(84, W.GREEN_D));
      return s;
    },
  });
})();
