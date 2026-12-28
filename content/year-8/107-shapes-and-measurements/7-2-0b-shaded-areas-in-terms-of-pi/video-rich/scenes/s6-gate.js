// Scene 6, a new picture: a triangle in a semicircle. r = 4: 8 pi - 16 = 8(pi - 2); r = 14: 98(pi - 2);
// the rule is a half r2 (pi - 2).
(() => {
  const W = Work;
  const { small: Q, wide: B } = D;
  const X = 440,
    Y = 560,
    R = 340;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('A triangle sits'),
        a1 = S.said('Its base is'),
        a2 = S.said('and its height'),
        a3 = S.said('The part outside'),
        b0 = S.said('Say the radius'),
        b1 = S.said('The semicircle is'),
        b2 = S.said('That is eight pi'),
        b3 = S.said('The triangle has'),
        b4 = S.said('A half, times eight'),
        b5 = S.said('is sixteen'),
        c0 = S.said('So the gold'),
        c1 = S.said('Eight goes'),
        c2 = S.said('Eight, bracket'),
        d0 = S.said('When the radius is fourteen'),
        d1 = S.said('The bracket is'),
        d2 = S.said('And eight is'),
        d3 = S.said('Ninety-eight is'),
        d4 = S.said('So the rule');
      let s = Board.board(t, { label: 'The garden gate' });
      s += `<path d="M 880 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const semi = t > b1 && t < b3,
        tri = t > b3 && t < c0;
      s += Tile.gate(X, Y, R, {
        gold: t > a3 || semi ? (semi ? '#FFE08A' : Tile.GOLD) : '#FFFFFF',
        blue: tri ? '#7DBDEB' : semi ? '#FFE08A' : Tile.BLUE,
        tri: Circ.p(t, a0 + 0.6),
        op: W.fadeIn(t, 0.4, 0.4),
      });
      s += Circ.line(t, a1, X - R, Y, X + R, Y, { col: '#C23B3B', sw: 12, out: b0 });
      s += Circ.pill(t, a1 + 0.3, X, Y + 60, 'base = diameter', 'red', 50, b0);
      s += Circ.line(t, a2, X, Y, X, Y - R, { col: '#0F2542', sw: 9, dash: '18 14' });
      s += Circ.pill(t, a2 + 0.3, X + 4, Y - 110, 'height = radius', 'sky', 46, b0);
      s += Circ.pill(t, b0, X + 4, Y - 110, `r = ${Q.r}`, 'sky', 50, d0);
      s += Circ.pill(t, b3, X, Y + 60, `base = ${Q.base}`, 'red', 50, d0);
      s +=
        Circ.pill(t, d0, X + 4, Y - 110, `r = ${B.r}`, 'sky', 50, d4) +
        Circ.pill(t, d4, X + 4, Y - 110, 'r', 'sky', 56);
      s += Circ.pill(t, a3, X, 160, 'gold: outside the triangle', 'brass', 48);
      s += Circ.math(t, b1, 940, 200, `semicircle: {1|2} × π × ${Q.sq}`, 58);
      s += Circ.math(t, b2, 1590, 200, `= ${Q.k}π`, 64);
      s += Circ.math(t, b4, 940, 330, `triangle: {1|2} × ${Q.base} × ${Q.r}`, 58);
      s += Circ.math(t, b5, 1590, 330, `= ${Q.tri}`, 64);
      s += Circ.math(t, c0, 940, 460, `gold: ${Q.k}π − ${Q.tri}`, 66);
      s += Circ.pill(t, c1, 1660, 440, `${Q.k} goes into both`, 'brass', 42, d0);
      for (const [at, y, q] of [
        [c2, 580, Q],
        [d0 + 1.4, 690, B],
      ])
        s +=
          Circ.math(t, at, 940, y, `r = ${q.r}:`, 72) +
          Circ.math(t, at, 1322, y, `${q.k}`, 80, W.GREEN_D, { anchor: 'end' }) +
          Circ.math(t, at, 1342, y, '(π − 2)', 80, W.GREEN_D);
      s += `<rect x="1334" y="510" width="290" height="205" rx="20" fill="none" stroke="${W.BRASS}" stroke-width="6" opacity="${Circ.p(t, d1, d2).toFixed(3)}"/>`;
      s += St.ink(t, d2, 1650, 575, `half of ${Q.sq}`, Circ.J(40, W.BRASS_D));
      s += St.ink(t, d3, 1650, 685, `half of ${B.sq}`, Circ.J(40, W.BRASS_D));
      s += `<rect x="920" y="742" width="760" height="180" rx="28" fill="#FFFDF8" stroke="${W.GREEN_D}" stroke-width="6" opacity="${Circ.p(t, d4).toFixed(3)}"/>`;
      s += Circ.math(t, d4 + 0.4, 960, 850, 'rule:  {1|2}r²(π − 2)', 78, W.GREEN_D);
      return s;
    },
  });
})();
