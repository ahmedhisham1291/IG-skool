// Scene 2, the three steps: divide into a rectangle A and a semicircle B, 2000 and 628.3..., add:
// 2628.3 cm2.
(() => {
  const W = Work;
  const { front: F } = D;
  const U = 9.8,
    X = 440,
    Y = 830;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const a0 = S.said('Step one'),
        a1 = S.said('Draw a line'),
        a2 = S.said('Now we have'),
        a3 = S.said('and a semicircle'),
        a4 = S.said('Call them'),
        b0 = S.said('Step two'),
        b1 = S.said('A is forty'),
        b2 = S.said('and fifty'),
        b3 = S.said('Forty times'),
        b4 = S.said('B sits on'),
        b5 = S.said('So its diameter'),
        b6 = S.said('and its radius'),
        b7 = S.said('A half, times pi'),
        b8 = S.said('is six hundred'),
        c0 = S.said('Step three'),
        c1 = S.said('Two thousand plus'),
        c2 = S.said('is two thousand six');
      let s = Board.board(t, { label: 'Three steps' });
      s += `<path d="M 880 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const y0 = Y - F.h * U,
        x0 = X - F.r * U,
        w = F.w * U;
      s += Bot.body(X, Y, U, { fill: Bot.FOIL });
      s += Bot.rect(x0, y0, w, F.h * U, {
        fill: t > b1 && t < b4 ? '#9CCBEE' : '#CDE4F5',
        op: Circ.p(t, a2),
      });
      s += Bot.dome(x0, y0, w, 'up', {
        fill: t > b4 && t < c0 ? '#F3CF7A' : '#F6E3AE',
        op: Circ.p(t, a3),
      });
      s += Circ.line(t, a1, x0 - 30, y0, x0 + w + 30, y0, { col: '#C23B3B', sw: 7, dash: '20 14' });
      s +=
        Bot.letter(t, a4, X, Y - F.h * U * 0.55, 'A') +
        Bot.letter(t, a4 + 0.4, X, y0 - F.r * U * 0.6, 'B');
      s += Circ.pill(t, b1, X, Y + 52, `${F.w} cm`, 'plain', 52);
      s += Circ.pill(t, b2, x0 - 84, Y - (F.h * U) / 2, `${F.h} cm`, 'plain', 52);
      s += Circ.line(t, b5, x0, y0, x0 + w, y0, { sw: 9, out: b6 });
      s += Circ.pill(t, b5, X, y0 + 54, `d = ${F.w}`, 'sky', 46, b6);
      s += Circ.line(t, b6, X, y0, X + F.r * U, y0, { sw: 9, dot: true });
      s += Circ.pill(t, b6, X + 104, y0 + 52, `r = ${F.r}`, 'sky', 46);
      const step = (at, y, n, text) =>
        t < at
          ? ''
          : `<g opacity="${Circ.p(t, at).toFixed(3)}"><circle cx="958" cy="${y - 16}" r="34" fill="#FFE08A" stroke="${W.INK}" stroke-width="4"/>${HUD.T(958, y, n, { size: 46 })}</g>${St.ink(t, at, 1020, y, text, Circ.J(56))}`;
      s += step(a0, 180, '1', 'divide into simple shapes');
      s += step(b0, 300, '2', 'work out each area');
      s += Circ.math(t, b3, 1020, 400, `A = ${F.w} × ${F.h} = ${F.A}`, 60);
      s += Circ.math(t, b7, 1020, 520, `B = {1|2} × π × ${F.r}²`, 60);
      s += Circ.math(t, b8, 1500, 520, `= ${F.B}`, 60);
      s += step(c0, 670, '3', 'add');
      s += Circ.math(t, c1, 1020, 760, `${F.A} + ${F.B}`, 60);
      s += Circ.math(t, c2, 1020, 880, `= ${F.all} cm² (1 d.p.)`, 84, W.GREEN_D);
      return s;
    },
  });
})();
