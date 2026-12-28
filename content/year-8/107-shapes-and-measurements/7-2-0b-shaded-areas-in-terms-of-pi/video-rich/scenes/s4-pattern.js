// Scene 4, other sizes: r = 2, 9 and 20 give 4, 81 and 400 times (4 - pi). The number outside is the
// radius squared.
(() => {
  const W = Work;
  const { one: Q, sizes: L } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const a = [
          S.said('When the radius is two'),
          S.said('When the radius is nine'),
          S.said('And when the radius'),
        ],
        b = [S.said('Sixteen take'), S.said('Three hundred and'), S.said('we get four hundred')],
        c = [
          S.said('So it is four'),
          S.said('That is eighty-one'),
          S.said('we get four hundred') + 1,
        ],
        both = S.said('Four goes'),
        d0 = S.said('What do you'),
        d1 = S.said('The bracket is'),
        d2 = S.said('And the number'),
        d3 = [S.said('Two, and four'), S.said('Seven, and'), S.said('Nine, and')],
        d4 = S.said('It is the radius');
      let s = Board.board(t, { label: 'Other sizes' });
      const X = [90, 330, 470, 1010];
      ['', 'r', 'square − circle', 'factorised'].forEach(
        (h, i) => (s += St.ink(t, 0.3, X[i], 160, h, { size: 42, fill: W.INK2 })),
      );
      s += `<path d="M 80 185 H 1840" stroke="${W.LINE}" stroke-width="4"/>`;
      const rows = [L[0], Q, L[1], L[2]],
        when = [a[0], 0.4, a[1], a[2]],
        diff = [b[0], 0.4, b[1], b[2]],
        fact = [c[0], 0.4, c[1], c[2]],
        pair = [d3[0], d3[1], d3[2], d3[2] + 1.4];
      const px = [22, 42, 50, 64];
      const hl = Circ.p(t, d1, d2);
      s += `<rect x="1160" y="205" width="300" height="600" rx="24" fill="#FFF3D0" opacity="${hl.toFixed(3)}"/>`;
      rows.forEach((q, i) => {
        const y = 290 + i * 150;
        const now = t > when[i] && t < (when[i === 0 ? 2 : i + 1] ?? d0) && i !== 1;
        s += Tile.tile(170, y - 22, px[i], { op: Circ.p(t, when[i]), sw: 4 });
        s += Circ.math(t, when[i], X[1], y, `${q.r}`, 72, W.SKY_D);
        s += Circ.math(t, diff[i], X[2], y, `${q.square} − ${q.k}π`, 72);
        s +=
          Circ.math(t, fact[i], 1170, y, `${q.k}`, 84, W.GREEN_D, { anchor: 'end' }) +
          Circ.math(t, fact[i], 1176, y, '(4 − π)', 84, W.GREEN_D);
        if (now)
          s += `<rect x="70" y="${y - 88}" width="1390" height="132" rx="20" fill="none" stroke="${W.BRASS}" stroke-width="5"/>`;
        const k = Circ.p(t, pair[i]);
        if (k > 0)
          s += `<g opacity="${k.toFixed(3)}">${HUD.T(1530, y, `${q.r}² = ${q.k}`, { anchor: 'start', size: 60, fill: W.BRASS_D })}</g>`;
      });
      s += Circ.pill(t, both, 1690, 272, '4 goes into both', 'brass', 40, a[1]);
      s += Circ.pill(t, d0, 700, 870, 'What do you notice?', 'dark', 54, d1);
      s += Circ.pill(t, d1, 700, 870, 'always the same bracket', 'brass', 54, d2);
      s += Circ.pill(t, d2, 700, 870, 'and the number outside?', 'plain', 54, d4);
      s += Circ.pill(t, d4, 700, 870, 'the radius squared!', 'green', 60);
      s += Board.kid(
        t,
        'noha',
        St.P(t < d4 ? 'think' : 'celebrate', t < d4 ? 'thinking' : 'excited', -20),
        { x: 1740, y: 942, h: 130, a: d0 },
      );
      return s;
    },
  });
})();
