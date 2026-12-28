// Scene 6, in terms of pi: diameter 16 cm, area 32 pi cm2, perimeter 8 pi + 16 cm, and not 24 pi.
(() => {
  const W = Work;
  const { pi: Q } = D;
  const C = [480, 600],
    R = 350;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('This semicircle'),
        a1 = S.said('The radius is'),
        a2 = S.said('Eight squared'),
        a3 = S.said('and half of'),
        a4 = S.said('So the area'),
        b0 = S.said('And the perimeter'),
        b1 = S.said('The circumference is'),
        b2 = S.said('Half of it'),
        b3 = S.said('Then add'),
        b4 = S.said('So the perimeter'),
        b5 = S.said('And we stop'),
        b6 = S.said('We cannot');
      let s = Board.board(t, { label: 'In terms of π' });
      s += `<path d="M 940 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      s += Circ.part(...C, R, 0, 180, {
        fill: t > a4 && t < b0 ? '#BFE5CF' : '#FBE7BF',
        op: W.fadeIn(t, a0, 0.4),
      });
      s += Circ.line(t, a0 + 0.8, C[0] - R, C[1], C[0] + R, C[1]);
      s += Circ.pill(t, a0 + 1.4, C[0], C[1] + 70, `d = ${Q.d} cm`, 'sky', 58);
      s += Circ.pill(t, a1, C[0] + 175, C[1] - 60, `r = ${Q.r}`, 'sky', 50, b0);
      s += Circ.arc(t, b2, ...C, R, 0, 180);
      s += Circ.pill(t, b2 + 0.6, C[0], C[1] - R - 60, `${Q.arc}π`, 'red', 58);
      s += Circ.line(t, b3, C[0] - R, C[1], C[0] + R, C[1], { sw: 14 });
      s += Circ.rows(
        t,
        1000,
        190,
        [
          [a2, `${Q.r}² = ${Q.sq}`, 64],
          [a3, `${Q.sq} ÷ 2 = ${Q.A}`, 64],
          [a4, `A = ${Q.A}π cm²`, 88, W.GREEN_D],
        ],
        104,
      );
      s += `<path d="M 1000 455 H 1820" stroke="${W.LINE}" stroke-width="3" opacity="${Circ.p(t, b0).toFixed(3)}"/>`;
      s += Circ.rows(
        t,
        1000,
        540,
        [
          [b1, `C = ${Q.d}π`, 64],
          [b2, `half: ${Q.arc}π`, 64, W.RED_D],
          [b4, `P = ${Q.arc}π + ${Q.d} cm`, 88, W.GREEN_D],
        ],
        104,
      );
      s += Circ.pill(t, b5, 1720, 640, 'stop here', 'dark', 46, b6);
      s += Circ.math(t, b6, 1000, 870, `✗ ${Q.arc + Q.d}π`, 72, W.RED_D);
      s += St.ink(t, b6 + 1.2, 1230, 865, `${Q.d} has no π`, { size: 46, fill: W.INK2 });
      return s;
    },
  });
})();
