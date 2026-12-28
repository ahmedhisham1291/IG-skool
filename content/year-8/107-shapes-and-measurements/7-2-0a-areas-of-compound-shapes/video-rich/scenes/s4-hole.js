// Scene 4, the face: a circle with a hole. 706.8... - 60 = 646.9 cm2.
(() => {
  const W = Work;
  const { face: Q } = D;
  const U = 23,
    X = 470,
    Y = 510;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const a0 = S.said('It is a circle'),
        a1 = S.said('and the mouth'),
        a2 = S.said('The mouth is a'),
        a3 = S.said('The hole needs'),
        a4 = S.said('So this time'),
        a5 = S.said('We subtract'),
        b0 = S.said('The diameter of'),
        b1 = S.said('so the radius'),
        b2 = S.said('Pi times fifteen'),
        b3 = S.said('is seven hundred'),
        b4 = S.said('The mouth is twelve'),
        b5 = S.said('That is sixty'),
        b6 = S.said('Take it away'),
        b7 = S.said('Six hundred and forty-six');
      let s = Board.board(t, { label: 'A shape with a hole' });
      s += `<path d="M 960 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      s += Bot.head(X, Y, U, { fill: t > a5 ? '#CDE4F5' : Bot.FOIL });
      const mx = X - (Q.w / 2) * U,
        my = Y + 5 * U;
      if (t > a1 && t < b4 + 60)
        s += `<rect x="${mx}" y="${my}" width="${Q.w * U}" height="${Q.h * U}" fill="none" stroke="#C23B3B" stroke-width="9" opacity="${Circ.p(t, a1).toFixed(3)}"/>`;
      s += Circ.pill(t, a1 + 0.3, X, my + (Q.h * U) / 2, 'hole', 'red', 46, b4);
      s += Circ.pill(t, b4, X, my + (Q.h * U) / 2, `${Q.w} × ${Q.h} cm`, 'red', 44);
      s += Circ.line(t, b0, X - Q.r * U, Y, X + Q.r * U, Y, { out: b1 });
      s += Circ.pill(t, b0 + 0.3, X, Y - 150, `d = ${Q.d} cm`, 'sky', 52, b1);
      s += Circ.line(t, b1, X, Y, X + Q.r * U, Y, { dot: true });
      s += Circ.pill(t, b1 + 0.3, X + 190, Y + 56, `r = ${Q.r} cm`, 'sky', 48);
      s += Circ.pill(t, a4, 1210, 190, 'add', 'red', 60, b0);
      if (t > a4 + 0.5 && t < b0)
        s += `<path d="M 1130 190 H 1290" stroke="#C23B3B" stroke-width="10" stroke-linecap="round"/>`;
      s += Circ.pill(t, a5, 1510, 190, 'subtract', 'green', 60, b0);
      s += St.ink(t, b0, 1030, 200, 'circle − hole', Circ.J(68, W.SKY_D));
      s += Circ.math(t, b2, 1030, 350, `circle: π × ${Q.r}²`, 66);
      s += Circ.math(t, b3, 1510, 350, `= ${Q.disc}`, 66);
      s += Circ.math(t, b4, 1030, 490, `hole: ${Q.w} × ${Q.h}`, 66);
      s += Circ.math(t, b5, 1510, 490, `= ${Q.hole}`, 66);
      s += Circ.math(t, b6, 1030, 650, `${Q.disc} − ${Q.hole}`, 72);
      s += Circ.math(t, b7, 1030, 800, `= ${Q.all} cm² (1 d.p.)`, 84, W.GREEN_D);
      void a0;
      void a2;
      void a3;
      s += Board.kid(
        t,
        'mahmoud',
        St.by(t, [
          [0, St.P('present', 'happy', 25)],
          [a3, St.P('think', 'thinking', 20)],
        ]),
        { x: 130, h: 220, a: 0.4, out: b0 },
      );
      return s;
    },
  });
})();
