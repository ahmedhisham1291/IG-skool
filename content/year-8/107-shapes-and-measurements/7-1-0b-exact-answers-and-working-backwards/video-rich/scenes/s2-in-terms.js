// Scene 2, in terms of pi: diameter 20 cm gives C = 20 pi cm and A = 100 pi cm2, exact; 62.8 is rounded.
(() => {
  const W = Work;
  const { exact: E } = D;
  const C = { x: 500, y: 510, r: 330 };
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const a0 = S.said('Here is'),
        a1 = S.said('Its diameter'),
        a2 = S.said('What is the circumference'),
        a3 = S.said('C equals'),
        a4 = S.said('That is pi times'),
        a5 = S.said('We can write'),
        a6 = S.said('This is called'),
        a7 = S.said('It means we'),
        b0 = S.said('Now the area'),
        b1 = S.said('Twenty divided'),
        b2 = S.said('A equals'),
        b3 = S.said('Ten squared'),
        b4 = S.said('So the area'),
        c0 = S.said('Why do we'),
        c1 = S.said('It is quick'),
        c2 = S.said('With the calculator'),
        c3 = S.said('That one is'),
        c4 = S.said('But it helps');
      let s = Board.board(t, { label: 'Leave π in the answer' });
      s += `<path d="M 960 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      s += Circ.circle(C.x, C.y, C.r, {
        op: W.fadeIn(t, a0, 0.4),
        fill: t > b0 ? '#FBE7BF' : '#EEF5FA',
        edge:
          t < b0 + 0.3 ? K.ease.io(K.prog(t, a2, 1.4)) : t > c2 ? K.ease.io(K.prog(t, c2, 1.6)) : 0,
      });
      s += Circ.line(t, a1, C.x - C.r, C.y, C.x + C.r, C.y, { out: b1 });
      s += Circ.pill(t, a1 + 0.6, C.x, C.y - 66, `d = ${E.d} cm`, 'sky', 58, b1);
      s += Circ.line(t, b1, C.x, C.y, C.x + C.r, C.y, { dot: true });
      s += Circ.pill(t, b1 + 0.6, C.x + 150, C.y - 66, `r = ${E.r} cm`, 'sky', 54);
      s += Circ.rows(
        t,
        1030,
        190,
        [
          [a3, 'C = πd', 68],
          [a4, `= π × ${E.d}`, 68],
          [a5, `= ${E.d}π cm`, 92, W.GREEN_D],
        ],
        105,
      );
      s += Circ.pill(t, a6, 1610, 190, 'in terms of π', 'dark', 50, b0);
      s += St.ink(t, a7, 1610, 275, 'π stays in the answer', {
        size: 38,
        fill: W.INK2,
        anchor: 'middle',
        out: b0,
      });
      s += Circ.rows(
        t,
        1030,
        530,
        [
          [b1, `r = ${E.d} ÷ 2 = ${E.r} cm`, 60, W.INK, c0],
          [b2, 'A = πr²', 68, W.INK, c0],
          [b3, `= π × ${E.A}`, 68, W.INK, c0],
        ],
        92,
      );
      // the area answer moves up beside the exact circumference when the working is wiped
      s += Circ.math(t, b4, 1030, 830, `= ${E.A}π cm²`, 92, W.GREEN_D, { out: c0 });
      s += Circ.math(t, c0 + 0.3, 1030, 520, `A = ${E.A}π cm²`, 84, W.GREEN_D);
      s += Circ.pill(t, c1, 1130, 630, 'quick', 'green', 56);
      s += Circ.pill(t, c1 + 0.9, 1400, 630, 'exact', 'green', 56);
      s += Circ.math(t, c2, 1030, 760, `${E.d}π = ${E.C1} cm`, 76);
      s += St.ink(t, c3, 1610, 760, '(rounded)', Circ.J(50, W.RED_D));
      s += St.ink(t, c4, 1030, 860, 'This shows how long it is.', { size: 44, fill: W.INK2 });
      return s;
    },
  });
})();
