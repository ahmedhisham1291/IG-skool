// Scene 9, summary: the whole circle first, then a half or a quarter; the perimeter has two parts.
// Then Yassin wants the quarter, and Youssef has eaten it.
(() => {
  const W = Work;
  const { P, by } = St;
  const { quarter: B } = D;
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const a0 = S.said('For a part'),
        a1 = S.said('For a semicircle'),
        a2 = S.said('For a quarter-circle'),
        a3 = S.said('And the perimeter'),
        a4 = S.said('half of the circumference'),
        a5 = S.said('and the diameter'),
        e0 = S.said('Now Yassin'),
        e1 = S.said('But he took'),
        e2 = S.said('and Youssef'),
        e3 = S.said('All three hundred');
      const SW = e0 - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        s += St.ink(t, a0, 110, 210, 'Whole circle first, then the part.', Circ.J(68));
        s += Circ.part(270, 480, 150, 0, 180, { fill: '#FBE7BF', op: W.fadeIn(t, a1, 0.4) });
        s += Circ.math(t, a1 + 0.5, 480, 450, 'A = {1|2}πr²', 76, W.GREEN_D);
        s += Circ.part(1080, 500, 190, 0, 90, { fill: '#FBE7BF', op: W.fadeIn(t, a2, 0.4) });
        s += Circ.math(t, a2 + 0.5, 1330, 450, 'A = {1|4}πr²', 76, W.GREEN_D);
        s += Circ.part(270, 800, 150, 0, 180, { fill: '#EEF5FA', op: W.fadeIn(t, a3, 0.4) });
        s += St.ink(t, a3, 480, 690, 'Perimeter of a semicircle:', Circ.J(58));
        s += Circ.arc(t, a4, 270, 800, 150, 0, 180);
        s += Circ.math(t, a4, 480, 790, 'half of the circumference', 60, W.RED_D);
        s += Circ.line(t, a5, 120, 800, 420, 800, { sw: 14 });
        s += Circ.math(t, a5, 1220, 790, '+ the diameter', 60, W.SKY_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Circ.shop(700);
      const gone = K.ease.io(K.prog(t, e2, 0.5));
      g += `<ellipse cx="960" cy="800" rx="330" ry="70" fill="#FFFFFF" stroke="#0A1A30" stroke-width="5"/>`;
      if (gone < 1) g += Circ.pizza(820, 812, 300, 0, 90, { op: 1 - gone });
      else
        for (const [x, y, r] of [
          [860, 790, 12],
          [980, 812, 9],
          [1080, 786, 10],
        ])
          g += `<circle cx="${x}" cy="${y}" r="${r}" fill="#C98F46" stroke="#0A1A30" stroke-width="2"/>`;
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 280, a: SW });
      g += kid('yassin', 420, [
        [0, P('point', 'excited', 40)],
        [e2, P('stand', 'surprised', 30)],
        [e3, P('shrug', 'laughing', 25)],
      ]);
      g += kid('youssef', 1500, [
        [0, P('stand', 'happy', -25)],
        [e2, P('stand', 'smug', -20)],
        [e3, P('thumbsUp', 'happy', -20)],
      ]);
      g += kid('hadeer', 1720, [
        [0, P('stand', 'happy', -25)],
        [e2, P('stand', 'laughing', -25)],
      ]);
      g += Circ.pill(t, e1, 960, 200, 'too slow!', 'plain', 62, e3 - 0.2);
      g += Circ.pill(t, e3, 960, 200, `all ${Math.floor(B.area)} cm²!`, 'brass', 66);
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
