// Scene 4, the prefixes for small units, under the large ones: centi, milli, micro, nano. The letter
// for micro is Greek and sounds like a cat.
(() => {
  const W = Work;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const at = {
        centi: [S.said('Centi is'), S.said('one hundredth.'), S.said('ten to the power minus two')],
        milli: [
          S.said('Milli is'),
          S.said('one thousandth,'),
          S.said('ten to the power minus three'),
        ],
        micro: [S.said('Micro is'), S.said('one millionth,'), S.said('ten to the power minus six')],
        nano: [
          S.said('And nano is'),
          S.said('one billionth,'),
          S.said('ten to the power minus nine'),
        ],
      };
      const e0 = S.said('From milli to'),
        g = [e0, S.said('and from micro')],
        g1 = S.said('each one is'),
        l1 = S.said('All of these'),
        l2 = S.said('But look at'),
        l3 = S.said('It is a Greek'),
        l4 = S.said('We read it'),
        l5 = S.said('like the sound');
      let s = Board.board(t, { label: 'Small units' });
      const names = ['centi', 'milli', 'micro', 'nano'];
      const box = {};
      names.forEach((n) => (box[n] = Circ.p(t, l1, n === 'micro' ? undefined : l2)));
      s += Un.table(
        t,
        (n) => {
          const q = at[n];
          if (!q) return { a: -1, b: -1, c: -1, hot: 0 };
          const next = at[names[names.indexOf(n) + 1]];
          return { a: q[0], b: q[1], c: q[2], hot: Circ.p(t, q[0], next ? next[0] : e0) };
        },
        { box },
      );
      s += `<path d="M 80 ${Un.TY(4) + 24} H 1460" stroke="${W.BRASS}" stroke-width="4"/>`;
      g.forEach((a, i) => (s += Un.step(t, a, 6 + i, 7 + i, '÷ 1000', W.BRASS_D)));
      s += Circ.pill(t, g1, 1680, 500, 'smaller', 'brass', 48, l1);
      s += Circ.pill(t, l3, 1680, 190, 'a Greek letter', 'plain', 44);
      s += Un.m(t, l2, 1680, 390, 'µ', 190, W.INK, { anchor: 'middle' });
      s += Un.cat(1690, 540, 72, Circ.p(t, l5));
      s += Circ.pill(t, l4, 1680, 450, '“mew”', 'dark', 50);
      return s;
    },
  });
})();
