// Scene 7, two mistakes: the radius used as the side gives less than zero; 196 left in the bracket,
// where both parts have to be divided by 49.
(() => {
  const W = Work;
  const { P } = St;
  const { one: Q, slip: X } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a0 = S.said('Ahmed uses'),
        a1 = S.said('Forty-nine take'),
        a2 = S.said('That is less'),
        a3 = S.said('An area cannot'),
        a4 = S.said('The side is'),
        b0 = S.said('Talia takes'),
        b1 = S.said('but she writes'),
        b2 = S.said('Multiply it'),
        b3 = S.said('and you see'),
        b4 = S.said('Divide both'),
        b5 = S.said('So inside');
      let s = Board.board(t, { label: 'Watch out' });
      s += `<path d="M 860 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const o1 = b0 - 0.2;
      const k1 = W.fadeIn(t, 0.3, 0.4) * (1 - W.fadeIn(t, o1, 0.3));
      if (k1 > 0) {
        const cx = 470,
          cy = 430,
          r = 240;
        let g = Tile.tile(cx, cy, r, {});
        // a square with a side of 7 is only a quarter of the tile: it cannot hold the circle
        g += `<rect x="${cx}" y="${cy - r}" width="${r}" height="${r}" fill="#FBEAEA" fill-opacity="0.75" stroke="#C23B3B" stroke-width="9" opacity="${Circ.p(t, a0, a4).toFixed(3)}"/>`;
        g += Circ.pill(t, a0 + 0.4, cx + r / 2, cy - r / 2, `${X.side} × ${X.side}`, 'red', 52, a4);
        g +=
          Circ.line(t, a4, cx - r, cy + r + 28, cx + r, cy + r + 28, { col: '#0E7A5B', sw: 10 }) +
          Circ.pill(t, a4 + 0.3, cx, cy + r + 84, `side = ${Q.side}`, 'green', 54);
        s += `<g opacity="${k1.toFixed(3)}">${g}</g>`;
        s += Board.kid(t, 'ahmed', P(t < a2 ? 'stand' : 'oops', t < a2 ? 'happy' : 'oops', 20), {
          x: 140,
          h: 230,
          a: a0,
          out: o1,
        });
      }
      s += Circ.rows(
        t,
        930,
        200,
        [
          [0.6, 'Mistake 1: the radius for the side', 54, W.INK2, o1],
          [a1, `✗ ${X.square} − ${Q.k}π`, 84, W.RED_D, o1],
          [a2, 'less than zero?!', 64, W.INK, o1],
          [a4, `✓ ${Q.side}² − ${Q.k}π = ${Q.square} − ${Q.k}π`, 64, W.GREEN_D, o1],
        ],
        155,
      );
      void a3;
      if (t > b0) {
        s += Circ.math(t, b0, 110, 260, `${Q.square} − ${Q.k}π`, 104);
        s += Circ.math(t, b1, 110, 420, `✗ ${Q.k}(${Q.square} − π)`, 88, W.RED_D);
        s += Circ.math(t, b5, 110, 600, `✓ ${Q.k}(4 − π)`, 104, W.GREEN_D);
        s += Board.kid(
          t,
          'talia',
          P(
            t < b3 ? 'stand' : t < b5 ? 'oops' : 'thumbsUp',
            t < b3 ? 'happy' : t < b5 ? 'oops' : 'happy',
            20,
          ),
          { x: 180, h: 230, a: b0 },
        );
        s += Circ.rows(
          t,
          930,
          200,
          [
            [b0, 'Mistake 2: only one part divided', 54, W.INK2],
            [b2, `${Q.k} × ${Q.square} = ${Q.k * Q.square}`, 68],
            [b3, 'far too big!', 64, W.RED_D],
            [b4, `${Q.square} ÷ ${Q.k} = 4`, 76, W.SKY_D],
            [b4 + 0.9, `${Q.k}π ÷ ${Q.k} = π`, 76, W.SKY_D],
          ],
          145,
        );
      }
      return s;
    },
  });
})();
