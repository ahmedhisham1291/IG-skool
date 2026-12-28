// Scene 8, summary: leave pi in, divide by pi then root, divide by pi then halve, round at the end.
// Then the circle is painted, and Omar stands in the middle until it dries.
(() => {
  const W = Work;
  const { P, by } = St;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const a0 = S.said('In terms of pi'),
        a1 = S.said('To find the radius'),
        a2 = S.said('From the circumference'),
        a3 = S.said('And round only'),
        e0 = S.said('The circle is ready'),
        e1 = S.said('But where'),
        e2 = S.said('He painted'),
        e3 = S.said('Now he has');
      const SW = e0 - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        s += Circ.rows(
          t,
          110,
          230,
          [
            [a0, 'in terms of π:  leave π in the answer', 66],
            [a1, 'from the area:  ÷ π, then √', 66, W.SKY_D],
            [a2, 'from the circumference:  ÷ π, then ÷ 2', 66, W.BRASS_D],
            [a3, 'round only at the end', 66, W.RED_D],
          ],
          175,
        );
        s += Circ.math(t, a0 + 1, 1420, 230, `${D.exact.d}π cm`, 76, W.GREEN_D);
        s += Circ.math(t, a1 + 1.4, 1420, 420, 'r = √{{A|π}}', 76, W.SKY_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      const G = { x: 960, y: 650, rx: 640, ry: 245 };
      let g = Circ.yard();
      g += Circ.ground(G.x, G.y, G.rx, G.ry, { fill: '#E9A23B', u: 1 });
      // the last wet shine on the paint
      g += `<ellipse cx="${G.x - 250}" cy="${G.y - 90}" rx="150" ry="26" fill="#FFFFFF" opacity="0.28"/><ellipse cx="${G.x + 280}" cy="${G.y + 110}" rx="120" ry="20" fill="#FFFFFF" opacity="0.24"/>`;
      const kid = (id, x, y, list, h = 240) => Board.kid(t, id, by(t, list), { x, y, h, a: SW });
      g += kid('omar', G.x, G.y + 30, [
        [0, P('stand', 'proud', 0)],
        [e2, P('oops', 'oops', 0)],
        [e3, P('shrug', 'laughing', 0)],
      ]);
      g += Circ.tin(G.x + 130, G.y + 26, 80, '');
      g += kid('layla', 180, 900, [
        [0, P('stand', 'happy', 25)],
        [e1, P('think', 'puzzled', 25)],
        [e2, P('point', 'surprised', 40)],
        [e3, P('stand', 'laughing', 25)],
      ]);
      g += kid('rehab', 1740, 900, [
        [0, P('celebrate', 'excited', -20)],
        [e1, P('stand', 'puzzled', -25)],
        [e2, P('stand', 'surprised', -25)],
        [e3, P('stand', 'laughing', -25)],
      ]);
      g += HUD.timedPill(t, 960, 130, 'The circle is ready', e0 + 0.2, {
        size: 62,
        tone: 'dark',
        out: e1 - 0.2,
      });
      g += HUD.timedPill(t, 960, 130, 'Where is Omar?', e1, {
        size: 62,
        tone: 'plain',
        out: e3 - 0.2,
      });
      g += HUD.timedPill(t, 960, 130, 'wet paint!', e3, { size: 62, tone: 'red' });
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
