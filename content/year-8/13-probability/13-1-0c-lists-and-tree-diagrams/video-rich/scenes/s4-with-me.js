// Scene 4, three coins: every path of the last tree divides once more. Eight outcomes; exactly two
// heads; and "not three heads" by lifting one path out.
(() => {
  const W = Work;
  const { ink } = St;
  const { eq } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tThree = S.said('This time'),
        tDiv = S.said('and let every'),
        l1 = S.said('Two paths'),
        l2 = S.said('then four'),
        l3 = S.said('then eight'),
        tEight = S.said('So there are eight'),
        tQ1 = S.said('What is the probability of three'),
        tOnly = S.said('Only one path'),
        a1 = S.said('So it is one eighth'),
        tQ2 = S.said('What is the probability of exactly'),
        tMean = S.said('That means two'),
        hit = {
          HHT: S.said('Heads, heads, tails', tQ2),
          HTH: S.said('Heads, tails, heads', S.end('Heads, heads, tails', tQ2)),
          THH: S.said('Tails, heads, heads', tQ2),
        },
        a2 = S.said('Three paths'),
        a2b = S.said('Three eighths'),
        tQ3 = S.said('And the probability'),
        tLift = S.said('Lift that one'),
        tOne = S.said('One take away'),
        a3 = S.said('seven eighths');
      let s = Board.board(t, { label: 'Together' });
      const key = (p) => p.join('');
      s += Tree.draw(t, {
        paths: D.three,
        x0: 110,
        xs: [300, 510, 720],
        y: 218,
        gap: 95,
        r: 38,
        size: 46,
        fill: Club.COIN,
        at: (lv) => (lv < 2 ? 0.2 : tDiv + 0.4),
        lit: (p) => {
          if (t > l1 && t < tEight) return null;
          if (t > tOnly && t < tQ2) return key(p) === 'HHH' ? W.GREEN_D : null;
          if (t > tQ2 && t < tQ3) return hit[key(p)] && t > hit[key(p)] ? W.GREEN_D : null;
          return t > tOne && key(p) !== 'HHH' ? W.GREEN_D : null;
        },
        dim: (p) => (key(p) === 'HHH' ? W.fadeIn(t, tLift, 0.6) : 0),
        out: { x: 830, w: 190, size: 56, text: key, at: (p, i) => l3 + 0.4 + i * 0.1 },
      });
      [
        [300, l1, '2'],
        [510, l2, '4'],
        [720, l3, '8'],
      ].forEach(([x, a, n]) => {
        s += HUD.timedPill(t, x, 120, n, a, { tone: 'dark', size: 46 });
      });
      const X = 1130;
      s += ink(t, tThree, X, 190, '3 coins', { ...J(68), out: tEight });
      s += ink(t, tEight, X, 180, '2 × 2 × 2 = 8 outcomes', J(64));
      s += ink(t, tQ1, X, 310, 'P(three heads)', J(60, W.SKY_D));
      s += eq(t, a1, X + 440, 290, ['=', ['1', '8']], { size: 84, fill: W.GREEN_D });
      s += ink(t, tQ2, X, 485, 'P(exactly two heads)', J(60, W.SKY_D));
      s += ink(t, tMean, X, 555, 'two, and not three', { size: 46 });
      s += eq(t, a2, X + 440, 590, ['=', ['3', '8']], {
        size: 84,
        fill: t > a2b ? W.GREEN_D : W.INK,
      });
      s += ink(t, tQ3, X, 740, 'P(not three heads)', J(60, W.SKY_D));
      s += eq(t, tOne, X, 850, ['=  1  −', ['1', '8']], { size: 84 });
      s += eq(t, a3, X + 440, 850, ['=', ['7', '8']], { size: 84, fill: W.GREEN_D });
      return s;
    },
  });
})();
