// Scene 6, the foot: two equal semicircles make one circle. 140 + 78.5... = 218.5 cm2.
(() => {
  const W = Work;
  const { foot: Q } = D;
  const U = 25,
    X = 480,
    Y = 290;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('The foot of'),
        a1 = S.said('Do we work'),
        a2 = S.said('But put them'),
        a3 = S.said('They make'),
        b0 = S.said('The rectangle is'),
        b1 = S.said('The circle has'),
        b2 = S.said('That is seventy-eight'),
        b3 = S.said('Altogether');
      let s = Board.board(t, { label: 'Two semicircles, one circle' });
      s += `<path d="M 960 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const w = Q.w * U,
        h = Q.h * U,
        r = Q.r * U,
        y0 = Y - h / 2;
      const m = K.ease.io(K.prog(t, a2, 1.6)),
        y1 = 690 - r;
      s += Bot.rect(X - w / 2, y0, w, h, { fill: '#CDE4F5', op: W.fadeIn(t, a0, 0.4) });
      const op = W.fadeIn(t, a0, 0.4);
      const ghost = { fill: '#FFFFFF', stroke: '#B9C6D8', sw: 3, op: m };
      s += Bot.dome(X - w / 2, y0, h, 'left', ghost) + Bot.dome(X + w / 2, y0, h, 'right', ghost);
      const at = (x) => x + (X - x) * m;
      s += Bot.dome(at(X - w / 2), y0 + (y1 - y0) * m, h, 'left', { fill: '#F3CF7A', op });
      s += Bot.dome(at(X + w / 2), y0 + (y1 - y0) * m, h, 'right', { fill: '#F3CF7A', op });
      s += Circ.pill(t, a1, X, 510, 'two semicircles?', 'plain', 52, a2);
      s += Circ.pill(t, a3, X, 870, 'one whole circle', 'dark', 54);
      s += Circ.pill(t, 1.2, X, y0 - 40, `${Q.w} cm`, 'plain', 48);
      s += Circ.pill(t, 1.5, X, Y, `${Q.h} cm`, 'plain', 48);
      s += Circ.line(t, 1.5, X - 90, y0 + 6, X - 90, y0 + h - 6, { sw: 6, col: '#0F2542' });
      s +=
        Circ.line(t, b1, X, 690, X + r, 690, { dot: true }) +
        Circ.pill(t, b1 + 0.3, X + 62, 738, `r = ${Q.r}`, 'sky', 40);
      s += Circ.rows(
        t,
        1030,
        250,
        [
          [b0, `rectangle: ${Q.w} × ${Q.h} = ${Q.A}`, 62],
          [b1, `circle: π × ${Q.r}²`, 62],
          [b2, `= ${Q.B}`, 62],
          [b3, `${Q.A} + ${Q.B}`, 68],
          [b3 + 0.9, `= ${Q.all} cm² (1 d.p.)`, 84, W.GREEN_D],
        ],
        140,
      );
      return s;
    },
  });
})();
