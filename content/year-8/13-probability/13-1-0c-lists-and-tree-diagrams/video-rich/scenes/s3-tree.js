// Scene 3, a tree diagram for two throws of a coin: two branches, then two more on each. Follow
// every path to its end: four outcomes.
(() => {
  const W = Work;
  const { ink } = St;
  const { eq } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tWay = S.said('There is another'),
        tPath = S.said('We draw paths'),
        tName = S.said('It is called'),
        tCoin = S.said('Ahmed throws'),
        tHere = S.said('Start here'),
        tF = S.said('The first throw'),
        tB = S.said('So we draw two'),
        tH = S.said('H for'),
        tT = S.said('T for'),
        t2 = S.said('Now the second'),
        tAH = S.said('After heads'),
        tAT = S.said('After tails'),
        tFol = S.said('Now follow'),
        ends = [
          S.said('Heads, heads', tFol),
          S.said('Heads, tails', tFol),
          S.said('Tails, heads', tFol),
          // from the end of the path before it: "Heads, tails. Tails, heads." also holds these words
          S.said('Tails, tails', S.end('Tails, heads', tFol)),
        ],
        tFour = S.said('Four paths'),
        tFair = S.said('The coin is fair'),
        tQ1 = S.said('What is the probability of two'),
        a1 = S.said('One path'),
        a1q = S.said('One quarter'),
        tQ2 = S.said('What is the probability of one'),
        h1 = S.said('Heads, tails', tQ2),
        h2 = S.said('tails, heads', tQ2),
        a2 = S.said('Two paths'),
        a2h = S.said('That is a half');
      let s = Board.board(t, { label: 'A tree diagram' });
      if (t < tHere + 0.3) {
        s += ink(t, tWay, 960, 260, 'Another way to find every outcome', {
          ...J(70),
          anchor: 'middle',
          out: tHere - 0.1,
        });
        s += Kit.group(
          Kit.vis(t, tPath, tCoin - 0.1),
          `<path d="M 700 560 L 960 450 M 700 560 L 960 670 M 960 450 L 1220 400 M 960 450 L 1220 500 M 960 670 L 1220 620 M 960 670 L 1220 720" stroke="${W.BRASS}" stroke-width="12" stroke-linecap="round" fill="none"/>`,
        );
        s += ink(t, tName, 960, 850, 'a tree diagram', {
          ...J(92, W.GREEN_D),
          anchor: 'middle',
          out: tCoin - 0.1,
        });
        s += Kit.group(
          Kit.vis(t, tCoin, tHere - 0.1),
          Kit.coin(820, 560, 120, 'H', { sx: Math.cos(t * 7) }) +
            Kit.coin(1120, 560, 120, 'T', { sx: Math.cos(t * 7 + 1) }) +
            HUD.T(820, 760, 'first throw', { size: 50 }) +
            HUD.T(1120, 760, 'second throw', { size: 50 }),
        );
        s += Board.kid(t, 'ahmed', St.P('point', 'excited', 25), {
          x: 480,
          y: 900,
          h: 330,
          a: tCoin,
          out: tHere - 0.1,
        });
        if (t < tHere) return s;
      }
      s += Tree.draw(t, {
        paths: D.two,
        x0: 130,
        xs: [430, 740],
        y: 225,
        gap: 180,
        r: 52,
        size: 62,
        fill: Club.COIN,
        at: (lv, pre) =>
          lv === 0
            ? pre[0] === 'H'
              ? Math.min(tB, tH - 0.3)
              : Math.min(tB + 0.3, tT - 0.3)
            : pre[0] === 'H'
              ? tAH + 0.6
              : tAT + 0.3,
        lit: (p) => {
          const key = p.join('');
          const i = D.two.findIndex((q) => q.join('') === key);
          if (t < tFour) return t > ends[i] && (i === 3 || t < ends[i + 1]) ? W.BRASS_D : null;
          if (t > a1 && t < tQ2) return key === 'HH' ? W.GREEN_D : null;
          if (t > tQ2)
            return (key === 'HT' && t > h1) || (key === 'TH' && t > h2) ? W.GREEN_D : null;
          return null;
        },
        out: { x: 870, w: 170, size: 62, text: (p) => p.join(''), at: (p, i) => ends[i] },
      });
      s += ink(t, tHere, 90, 400, 'start', { size: 40, fill: W.INK2 });
      s += ink(t, tF, 430, 150, 'first throw', { size: 42, fill: W.INK2, anchor: 'middle' });
      s += ink(t, t2, 740, 150, 'second throw', { size: 42, fill: W.INK2, anchor: 'middle' });
      const X = 1180;
      s += ink(t, tH, X, 300, 'H: heads', { ...J(64), out: tFol });
      s += ink(t, tT, X, 390, 'T: tails', { ...J(64), out: tFol });
      s += ink(t, tFour, X, 190, '4 paths, 4 outcomes', J(64));
      s += ink(t, tFair, X, 265, 'all equally likely', { size: 48 });
      s += ink(t, tQ1, X, 390, 'P(two heads)', J(62, W.SKY_D));
      s += eq(t, a1, X, 500, ['=', ['1', '4']], { size: 88 });
      s += ink(t, a1q, X + 220, 530, 'one quarter', J(58, W.GREEN_D));
      s += ink(t, tQ2, X, 675, 'P(one head, one tail)', J(62, W.SKY_D));
      s += eq(t, a2, X, 790, ['=', ['2', '4']], { size: 88 });
      s += eq(t, a2h, X + 220, 790, ['=', ['1', '2']], { size: 88, fill: W.GREEN_D });
      return s;
    },
  });
})();
