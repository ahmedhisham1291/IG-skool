// Scene 5, the stage: estimate with one significant figure, 38; then 30.42 + 5.97... = 36.4 m2.
(() => {
  const W = Work;
  const { stage: Q, near: N } = D;
  const U = 78,
    X = 90,
    Y = 330;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const a0 = S.said('The stage is'),
        a1 = S.said('The numbers'),
        a2 = S.said('make an estimate'),
        b0 = S.said('Round every'),
        b1 = S.said('Seven point eight'),
        b2 = S.said('and three point nine'),
        b3 = S.said('For pi'),
        b4 = S.said('The rectangle is about'),
        b5 = S.said('The radius is about'),
        b6 = S.said('so the semicircle'),
        b7 = S.said('Together, about'),
        c0 = S.said('Now the accurate'),
        c1 = S.said('The rectangle is thirty'),
        c2 = S.said('The radius is one'),
        c3 = S.said('and the semicircle is five'),
        c4 = S.said('Together, thirty-six'),
        c5 = S.said('That is close');
      let s = Board.board(t, { label: 'Estimate first' });
      s += `<path d="M 940 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const k = W.fadeIn(t, a0, 0.4);
      s +=
        Bot.rect(X, Y, Q.w * U, Q.h * U, { fill: '#E0B57F', op: k }) +
        Bot.dome(X + Q.w * U, Y, Q.h * U, 'right', { fill: '#E9C893', op: k });
      const x1 = X + (Q.w * U) / 2,
        y1 = Y + (Q.h * U) / 2;
      s += Circ.pill(t, a1, x1, Y + Q.h * U + 60, `${Q.w} m`, 'plain', 54, b1);
      s += Circ.pill(t, a1 + 0.4, X + 110, y1, `${Q.h} m`, 'plain', 54, b2);
      s += Circ.pill(t, b1, x1, Y + Q.h * U + 60, `≈ ${N.w}`, 'brass', 60, c0);
      s += Circ.pill(t, b2, X + 110, y1, `≈ ${N.h}`, 'brass', 60, c0);
      s += Circ.pill(t, c0, x1, Y + Q.h * U + 60, `${Q.w} m`, 'sky', 54);
      s += Circ.pill(t, c0, X + 110, y1, `${Q.h} m`, 'sky', 54);
      s += Circ.line(t, b5, X + Q.w * U, y1, X + (Q.w + Q.r) * U, y1, { sw: 8, dot: true });
      s += Circ.pill(t, b5, X + Q.w * U + 72, y1 + 50, `${N.r}`, 'brass', 46, c2);
      s += Circ.pill(t, c2, X + Q.w * U + 72, y1 + 50, `${Q.r}`, 'sky', 46);
      s += St.ink(t, a2, 1000, 190, 'Estimate', Circ.J(60, W.BRASS_D));
      s += St.ink(t, b0, 1330, 190, 'to 1 significant figure', { size: 40, fill: W.INK2 });
      s += St.ink(t, b3, 1000, 260, `π ≈ ${N.pi}`, Circ.J(52, W.BRASS_D));
      s += Circ.math(t, b4, 1000, 345, `${N.w} × ${N.h} = ${N.A}`, 60);
      s += Circ.math(t, b6, 1000, 445, `{1|2} × ${N.pi} × ${N.r}² = ${N.B}`, 56);
      s += Circ.math(t, b7, 1420, 445, `about ${N.all} m²`, 64, W.BRASS_D);
      s += `<path d="M 1000 520 H 1820" stroke="${W.LINE}" stroke-width="3" opacity="${Circ.p(t, c0).toFixed(3)}"/>`;
      s += St.ink(t, c0, 1000, 600, 'Accurate', Circ.J(60, W.SKY_D));
      s += Circ.math(t, c1, 1000, 685, `${Q.w} × ${Q.h} = ${Q.A}`, 60);
      s += Circ.math(t, c3, 1000, 785, `{1|2} × π × ${Q.r}² = ${Q.B}`, 56);
      s += Circ.math(t, c4, 1000, 895, `${Q.all} m² (1 d.p.)`, 76, W.GREEN_D);
      s += Circ.pill(t, c5, 1640, 875, `✓ close to ${N.all}`, 'green', 48);
      s += Board.kid(
        t,
        'aya',
        St.by(t, [
          [0, St.P('stand', 'puzzled', 20)],
          [a2, St.P('think', 'thinking', 20)],
          [b7, St.P('thumbsUp', 'happy', 20)],
        ]),
        { x: 150, h: 200, a: a1, out: c0 },
      );
      return s;
    },
  });
})();
