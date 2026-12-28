// Scene 2, one tile: r = 7, side 14, 196 - 49 pi. The picture shows it: square, take away circle.
(() => {
  const W = Work;
  const { one: Q } = D;
  const X = 430,
    Y = 380,
    R = 250;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const a0 = S.said('The radius of'),
        a1 = S.said('The gold part'),
        a2 = S.said('take away the circle'),
        b0 = S.said('How long is'),
        b1 = S.said('It is the same'),
        b2 = S.said('So it is fourteen'),
        b3 = S.said('Fourteen times'),
        b4 = S.said('is one hundred and ninety-six'),
        c0 = S.said('The circle is pi'),
        c1 = S.said('That is forty-nine'),
        c2 = S.said('And we stop'),
        d0 = S.said('So the shaded');
      let s = Board.board(t, { label: 'One tile' });
      s += `<path d="M 860 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const sqOn = t > b3 && t < c0,
        cOn = t > c0 && t < d0;
      s += Tile.tile(X, Y, R, {
        gold: sqOn ? '#FFE08A' : Tile.GOLD,
        blue: cOn ? '#7DBDEB' : sqOn ? '#FFE08A' : Tile.BLUE,
      });
      s += Circ.line(t, a0, X, Y, X + R, Y, { dot: true, col: '#0F2542', out: b1 });
      s += Circ.pill(t, a0 + 0.4, X + 126, Y - 54, `r = ${Q.r} cm`, 'sky', 52, b1);
      s += Circ.line(t, b1, X - R, Y, X + R, Y, { col: '#0F2542' });
      s += Circ.pill(t, b1 + 0.4, X, Y - 54, `2 × ${Q.r}`, 'sky', 52, b2);
      s += Circ.pill(t, b2, X, Y - 54, `${Q.side} cm`, 'green', 56);
      s += Circ.line(t, b0, X - R, Y + R + 26, X + R, Y + R + 26, { col: '#C23B3B', sw: 8 });
      s += Circ.pill(t, b0, X, Y + R + 72, 'side = ?', 'red', 52, b2);
      s += Circ.pill(t, b2, X, Y + R + 72, `side = ${Q.side} cm`, 'green', 52);
      // the picture as a sentence: square, take away circle
      const m = 74,
        py = 830;
      s += `<g opacity="${Circ.p(t, a1).toFixed(3)}">${Tile.tile(150, py, m, { sw: 4 })}${HUD.T(275, py + 22, '=', { size: 70 })}<rect x="330" y="${py - m}" width="${2 * m}" height="${2 * m}" fill="${Tile.GOLD}" stroke="${Tile.OUT}" stroke-width="4"/></g>`;
      s += `<g opacity="${Circ.p(t, a2).toFixed(3)}">${HUD.T(530, py + 22, '−', { size: 80, fill: W.RED_D })}<circle cx="656" cy="${py}" r="${m}" fill="${Tile.BLUE}" stroke="${Tile.OUT}" stroke-width="4"/></g>`;
      s += St.ink(t, b3, 930, 200, 'the square', { size: 44, fill: W.INK2 });
      s += Circ.math(t, b3, 930, 290, `${Q.side} × ${Q.side}`, 76);
      s += Circ.math(t, b4, 1230, 290, `= ${Q.square}`, 76);
      s += St.ink(t, c0, 930, 420, 'the circle', { size: 44, fill: W.INK2 });
      s += Circ.math(t, c0, 930, 510, `π × ${Q.r}²`, 76);
      s += Circ.math(t, c1, 1230, 510, `= ${Q.k}π`, 76);
      s += Circ.pill(t, c2, 1640, 485, 'stop: keep π', 'dark', 48);
      s += St.ink(t, d0, 930, 660, 'the gold part', { size: 44, fill: W.INK2 });
      s += Circ.math(t, d0 + 0.8, 930, 780, `${Q.square} − ${Q.k}π`, 110, W.GREEN_D);
      return s;
    },
  });
})();
