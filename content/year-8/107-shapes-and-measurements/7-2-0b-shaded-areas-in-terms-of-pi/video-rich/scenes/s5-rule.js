// Scene 5, why: with r. Square 2r by 2r = 4r2, circle pi r2, so r2(4 - pi). Then r = 30: 772.6 cm2.
(() => {
  const W = Work;
  const { big: B } = D;
  const X = 430,
    Y = 430,
    R = 270;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const a0 = S.said('Call the radius'),
        a1 = S.said('The side of the square'),
        a2 = S.said('Two r times'),
        a3 = S.said('is four r squared'),
        a4 = S.said('The circle is pi'),
        a5 = S.said('So the shaded'),
        a6 = S.said('r squared goes'),
        a7 = S.said('r squared, bracket'),
        b0 = S.said('That is a general'),
        b1 = S.said('It works'),
        c0 = S.said('For a very big'),
        c1 = S.said('Thirty squared'),
        c2 = S.said('Nine hundred times'),
        c3 = S.said('is seven hundred and seventy-two');
      let s = Board.board(t, { label: 'The rule' });
      s += `<path d="M 860 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const sq = t > a2 && t < a4,
        ci = t > a4 && t < a5;
      s += Tile.tile(X, Y, R, {
        gold: sq ? '#FFE08A' : Tile.GOLD,
        blue: ci ? '#7DBDEB' : sq ? '#FFE08A' : Tile.BLUE,
      });
      s += Circ.line(t, a0, X, Y, X + R, Y, { dot: true, col: '#0F2542' });
      s += Circ.pill(t, a0 + 0.3, X + 135, Y - 54, 'r', 'sky', 60, c0);
      s += Circ.pill(t, c0, X + 135, Y - 54, `r = ${B.r} cm`, 'sky', 50);
      s += Circ.line(t, a1, X - R, Y + R + 26, X + R, Y + R + 26, { col: '#1C6FB7', sw: 8 });
      s += Circ.pill(t, a1 + 0.3, X, Y + R + 78, '2r', 'sky', 58);
      s += Circ.math(t, a2, 930, 190, '2r × 2r', 72);
      s += Circ.math(t, a3, 1250, 190, '= 4r²', 72);
      s += St.ink(t, a2, 1570, 185, 'square', { size: 42, fill: W.INK2 });
      s += Circ.math(t, a4, 1250, 290, '= πr²', 72);
      s += Circ.math(t, a4, 930, 290, 'π × r²', 72);
      s += St.ink(t, a4, 1570, 285, 'circle', { size: 42, fill: W.INK2 });
      s += Circ.math(t, a5, 930, 420, '4r² − πr²', 90);
      s += Circ.pill(t, a6, 1600, 395, 'r² goes into both', 'brass', 44);
      s += `<rect x="900" y="475" width="640" height="150" rx="28" fill="#FFFDF8" stroke="${W.GREEN_D}" stroke-width="6" opacity="${Circ.p(t, a7).toFixed(3)}"/>`;
      s += Circ.math(t, a7, 940, 590, 'r²(4 − π)', 118, W.GREEN_D);
      s +=
        St.ink(t, b0, 1570, 540, 'general', { size: 44, fill: W.INK2 }) +
        St.ink(t, b0, 1570, 594, 'expression', { size: 44, fill: W.INK2 });
      s += Circ.pill(t, b1, 1210, 700, 'works for every tile', 'dark', 52, c0);
      s += Circ.math(t, c1, 930, 740, `${B.r}² = ${B.k}`, 72);
      s += Circ.math(t, c2, 1360, 740, `${B.k} × (4 − π)`, 72);
      s += Circ.math(t, c3, 930, 870, `= ${B.area} cm² (1 d.p.)`, 88, W.GREEN_D);
      return s;
    },
  });
})();
