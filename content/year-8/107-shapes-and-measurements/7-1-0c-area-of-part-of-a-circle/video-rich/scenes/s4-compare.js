// Scene 4, the two pieces side by side, to one scale: 330.3 and 346.4 cm2. The quarter has 16 more.
(() => {
  const { P, by } = St;
  const { half: A, quarter: B, more } = D;
  const U = 17;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const a1 = S.said('The half has'),
        a2 = S.said('The quarter has'),
        a3 = S.said('The quarter is'),
        a4 = S.said('It has sixteen'),
        b0 = S.said('How can'),
        b1 = S.said('It is a quarter of'),
        b2 = S.said('The radius is squared'),
        b3 = S.said('So do not');
      let s = Circ.shop(700);
      const CA = [420, 560],
        CB = [1220, 600];
      const g = Circ.p(t, b1, b3 + 60);
      if (g > 0)
        s +=
          Circ.circle(CA[0], CA[1], A.r * U, { fill: 'none', stroke: '#8A6A24', sw: 5, op: g }) +
          Circ.circle(CB[0], CB[1], B.r * U, { fill: 'none', stroke: '#8A6A24', sw: 5, op: g });
      s += Circ.pizza(...CA, A.r * U, 0, 180) + Circ.pizza(...CB, B.r * U, 0, 90);
      s += Circ.pill(t, a1, CA[0], 470, `${A.show} cm²`, 'plain', 64);
      s += Circ.pill(t, a2, CB[0] + 165, 490, `${B.show} cm²`, t > a3 ? 'green' : 'plain', 64);
      s += Circ.pill(t, a3, 960, 190, 'The quarter is bigger!', 'dark', 64, b0 - 0.1);
      s += Circ.pill(t, a4, CB[0] + 390, 330, `+${more} cm²`, 'green', 60);
      s += Circ.pill(t, b0, 960, 190, '¼ more than ½?', 'plain', 64, b1 - 0.1);
      s += Circ.pill(t, b1, 960, 190, 'a much bigger circle', 'dark', 64, b2 - 0.1);
      s += Circ.pill(t, b2, 960, 190, 'the radius is squared', 'brass', 64, b3 - 0.1);
      s += Circ.pill(t, b3, 960, 190, 'Do not guess. Work it out.', 'dark', 64);
      s +=
        Circ.line(t, b2, CA[0], CA[1], CA[0] + A.r * U, CA[1]) +
        Circ.pill(t, b2 + 0.3, CA[0] + 124, CA[1] + 52, `${A.r}`, 'sky', 48);
      s +=
        Circ.line(t, b2 + 0.4, CB[0], CB[1], CB[0] + B.r * U, CB[1]) +
        Circ.pill(t, b2 + 0.7, CB[0] + 180, CB[1] + 52, `${B.r}`, 'sky', 48);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 250, a: 0.2 });
      s += kid('yassin', 780, [
        [0, P('stand', 'listening', -10)],
        [a3, P('oops', 'surprised', 20)],
        [b0, P('shrug', 'puzzled', 20)],
        [b3, P('stand', 'determined', 0)],
      ]);
      s += kid('hadeer', 960, [
        [0, P('stand', 'listening', 0)],
        [a3, P('celebrate', 'excited', 0)],
        [b0, P('stand', 'explaining', -20)],
        [b3, P('pointUp', 'happy', 0)],
      ]);
      return s;
    },
  });
})();
