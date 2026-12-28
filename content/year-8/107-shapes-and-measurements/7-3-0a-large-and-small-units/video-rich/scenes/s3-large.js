// Scene 3, the prefixes for large units, from hecto up to tera; each step from kilo is x 1000; the
// letters are small for hecto and kilo and capital for mega, giga and tera.
(() => {
  const W = Work;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const at = {
        hecto: [S.said('Hecto means'), S.said('one hundred.'), S.said('ten squared')],
        kilo: [S.said('Kilo means'), S.said('one thousand,'), S.said('ten to the power three')],
        mega: [S.said('Mega means'), S.said('one million,'), S.said('ten to the power six')],
        giga: [S.said('Giga means'), S.said('one billion,'), S.said('ten to the power nine')],
        tera: [
          S.said('And tera means'),
          S.said('one trillion.'),
          S.said('ten to the power twelve'),
        ],
      };
      const e0 = S.said('Look at the steps'),
        g = [S.said('From kilo to'), S.said('from mega to'), S.said('and from giga')],
        g1 = S.said('each one is'),
        l0 = S.said('Now look at the letters'),
        l1 = S.said('Hecto and kilo'),
        l2 = S.said('Mega, giga and');
      let s = Board.board(t, { label: 'Large units' });
      const names = ['hecto', 'kilo', 'mega', 'giga', 'tera'];
      const box = {};
      names.forEach((n, i) => (box[n] = Circ.p(t, i < 2 ? l1 : l2)));
      s += Un.table(
        t,
        (n) => {
          const q = at[n];
          if (!q) return null;
          const next = at[names[names.indexOf(n) + 1]];
          return { a: q[0], b: q[1], c: q[2], hot: Circ.p(t, q[0], next ? next[0] : e0) };
        },
        { box },
      );
      ['× 1000', '× 1000', '× 1000'].forEach(
        (x, i) => (s += Un.step(t, g[i], 3 - i, 2 - i, x, W.SKY_D)),
      );
      s += Circ.pill(t, g1, 960, 740, 'each step: a thousand times larger', 'plain', 52, l0);
      s += Circ.pill(t, l1, 480, 740, 'small letter: h, k', 'plain', 52);
      s += Circ.pill(t, l2, 1180, 740, 'capital letter: M, G, T', 'red', 52);
      return s;
    },
  });
})();
