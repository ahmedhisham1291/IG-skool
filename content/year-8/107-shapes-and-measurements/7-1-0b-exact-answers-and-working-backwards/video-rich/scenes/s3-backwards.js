// Scene 3, backwards: pi r2 = 48, r2 = 48 / pi = 15.278..., r = 3.908... = 3.9 m (1 d.p.). The check
// with 3.9 gives about 47.8.
(() => {
  const W = Work;
  const { P, by } = St;
  const { paint: A } = D;
  const C = { x: 450, y: 420, r: 285 };
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const a0 = S.said('The area is'),
        a1 = S.said('Pi times r squared'),
        b0 = S.said('We want r'),
        b1 = S.said('Divide by pi'),
        b2 = S.said('So r squared is'),
        b3 = S.said('The calculator says'),
        b4 = S.said('Do not round'),
        c0 = S.said('Is that the radius'),
        c1 = S.said('It is r squared'),
        c2 = S.said('To undo a'),
        c3 = S.said('The square root is'),
        c4 = S.said('Now we round'),
        c5 = S.said('The radius is'),
        d0 = S.said('So the rope'),
        d1 = S.said("Let's check"),
        d2 = S.said('Pi times three point nine'),
        d3 = S.said('That is very');
      let s = Board.board(t, { label: 'From the area to the radius' });
      s += `<path d="M 860 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      s += Circ.circle(C.x, C.y, C.r, { fill: '#F6D08E', op: W.fadeIn(t, 0.3, 0.4) });
      s += Circ.line(t, 0.8, C.x, C.y, C.x + C.r, C.y, { dot: true, col: '#8A5F3C' });
      s += Circ.pill(t, a0, C.x, C.y + 130, `${A.A} m²`, 'brass', 70);
      s += Circ.pill(t, 1, C.x + 140, C.y - 62, 'r = ?', 'red', 56, c5);
      s += Circ.pill(t, c5 + 0.3, C.x + 140, C.y - 62, `r = ${A.r1} m`, 'green', 56);
      s += Circ.rows(
        t,
        930,
        180,
        [
          [a1, `π × r² = ${A.A}`, 72],
          [b2, `r² = ${A.A} ÷ π`, 72],
          [b3, `r² = ${A.q}`, 72, W.INK],
          [c3, `r = √{${A.q}}`, 72],
          [c3 + 1.2, `r = ${A.r}`, 72],
          [c5, `r = ${A.r1} m (1 d.p.)`, 84, W.GREEN_D],
        ],
        116,
      );
      const side = (at, y, text, col, out) =>
        St.ink(t, at, 1850, y, text, { ...Circ.J(46, col), anchor: 'end', out });
      s += side(b0, 180, 'undo × π', W.SKY_D);
      s += side(b1, 296, '÷ π', W.SKY_D);
      s += side(b4, 412, 'do not round yet', W.RED_D);
      s += side(c2, 528, 'undo the square: √', W.SKY_D);
      s += side(c4, 644, 'now round', W.SKY_D);
      s += Circ.pill(t, c1, 450, 790, 'r² = r × r', 'plain', 56, d1);
      s += Circ.math(t, d2, 930, 890, `Check: π × ${A.r1}² ≈ ${A.check}`, 60, W.INK2);
      s += side(d3, 890, `✓ close to ${A.A}`, W.GREEN_D);
      s += Board.kid(
        t,
        'omar',
        by(t, [
          [0, P('shrug', 'puzzled', 20)],
          [c2, P('think', 'thinking', 20)],
          [d0, P('thumbsUp', 'happy', 20)],
        ]),
        { x: 150, h: 230, a: c0, out: d3 },
      );
      return s;
    },
  });
})();
