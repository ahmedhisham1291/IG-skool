// Scene 8, summary: list or tree, and the question to ask; then at the club Noha tries the six
// codes in order, and the last one opens the lock.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's8',
    place: (t, S) => t > S.said('Now Noha tries') - 0.2,
    draw(t, S) {
      const tList = S.said('make a list'),
        tTree = S.said('or draw a tree'),
        tTurn = S.said('Give each'),
        tAsk = S.said('Ask,'),
        tThen = S.said('Then count'),
        tOut = S.said('out of all'),
        tN = S.said('Now Noha tries'),
        tries = [
          S.said('The first one', tN),
          S.said('The second', tN),
          S.said('Third', tN),
          S.said('fourth', tN),
          S.said('fifth', tN),
        ],
        tLeft = S.said('There is only'),
        tLast = S.said('Eight, seven, one'),
        tClick = S.said('Click'),
        tSix = S.said('Six codes'),
        tA = S.said('Of course');
      if (t < tN - 0.2) {
        let s = Board.board(t, { label: 'Summary' });
        s += ink(t, tList, 300, 170, 'a list in order', { ...J(54, W.SKY_D), anchor: 'middle' });
        D.codes.forEach((c, i) => {
          s += group(
            vis(t, tList + i * 0.15),
            Club.code(180, 255 + i * 110, c, {
              s: 74,
              fill: t > tTurn && i % 2 === 0 && t < tAsk ? '#FBF1D9' : null,
            }),
          );
        });
        s += ink(t, tTree, 800, 170, 'a tree diagram', { ...J(54, W.SKY_D), anchor: 'middle' });
        if (t > tTree)
          s += Tree.draw(t, {
            paths: D.two,
            x0: 560,
            xs: [730, 920],
            y: 290,
            gap: 150,
            r: 42,
            size: 50,
            fill: Club.COIN,
            at: (lv) => tTree + lv * 0.4,
            lit: (p) => (t > tThen && p.join('') === 'HH' ? W.GREEN_D : null),
          });
        const X = 1060;
        s += ink(t, tTurn, X, 290, 'Each one gets its turn', J(56));
        s += ink(t, tTurn, X, 360, 'in first place.', J(56));
        s += ink(t, tAsk, X, 500, 'Ask: can the same thing', J(56, W.BRASS_D));
        s += ink(t, tAsk, X, 570, 'come again?', J(56, W.BRASS_D));
        s += Kit.eq(t, tThen, X, 750, ['P  =', ['paths you want', 'all the paths']], {
          size: 72,
          fill: W.GREEN_D,
        });
        if (t < tOut) return s;
        return s;
      }
      let s = '';
      const n = tries.filter((a) => t > a).length;
      const idx = t > tLast ? 5 : Math.max(0, n - 1);
      const open = K.ease.back(K.prog(t, tClick, 0.5));
      const ok = t > tClick;
      s += `<rect x="560" y="60" width="1310" height="860" rx="32" fill="#FFFFFF"/>`;
      s += Club.lock(960, 690, 1, t < tries[0] ? ['?', '?', '?'] : D.codes[idx], {
        open: t > tClick ? open : 0,
        ring: ok ? W.GREEN_D : t > tries[0] + 0.5 && t < tLast ? W.RED_D : null,
        fill: ok ? '#0E7A5B' : null,
      });
      D.codes.forEach((c, i) => {
        const a = i < 5 ? tries[i] : tLeft;
        const y = 160 + i * 128;
        s += group(
          vis(t, tN + 0.3 + i * 0.1),
          HUD.T(1400, y, c.join(' '), {
            anchor: 'start',
            size: 80,
            fill: i === 5 && t > tLeft ? W.GREEN_D : t > a ? W.INK2 : W.INK,
          }),
        );
        s += group(
          vis(t, i < 5 ? a + 0.4 : tClick),
          HUD.T(1610, y, i < 5 ? '✗' : '✓', {
            anchor: 'start',
            size: 72,
            fill: i < 5 ? W.RED_D : W.GREEN_D,
          }),
        );
      });
      s += HUD.timedPill(t, 960, 210, '6 codes, and it was the last one', tSix, {
        tone: 'dark',
        size: 42,
      });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('think', 'determined', 25)],
          [tries[2], P('think', 'worried', 25)],
          [tClick, P('cheer', 'cheer', 20)],
        ]),
        { x: 300, y: 930, h: 510, a: tN - 0.5, out: tA - 0.1 },
      );
      s += Board.kid(t, 'ahmed', P('shrug', 'deadpan', 25), { x: 300, y: 930, h: 500, a: tA });
      s += HUD.bubble(t, tA, 'Of course it was.', 320, 220, 320, 400, { size: 48 });
      return s;
    },
  });
})();
