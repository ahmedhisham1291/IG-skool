// Scene 1, hook: the offer in the pizza shop. Half of a 29 cm pizza or a quarter of a 42 cm pizza,
// the same price. Yassin takes the half without thinking.
(() => {
  const { P, by } = St;
  const { half: A, quarter: B } = D;
  const U = 12.6; // one centimetre, the same for both pizzas
  const CA = [470, 470],
    CB = [1310, 384];
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tHalf = S.said('You can have half'),
        tQ = S.said('or a quarter'),
        tSame = S.said('Both have'),
        tYas = S.said('Yassin does not'),
        tMore = S.said('Half is more'),
        tTake = S.said('I take'),
        tHad = S.said('Hadeer looks'),
        t29 = S.said('The medium pizza is'),
        t42 = S.said('The giant pizza is'),
        tWait = S.said('Wait, she'),
        tWhich = S.said('Which piece'),
        tDay = S.said('Today we');
      let s = Circ.shop(650);
      const rest = (at) =>
        1 - 0.72 * K.ease.io(K.prog(t, at, 0.7)) * (t < t29 || t > tWait ? 1 : 0.35);
      const [ra, rb] = [A.r * U, B.r * U];
      s += Circ.pizza(...CA, ra, 180, 360, { op: rest(tHalf) }) + Circ.pizza(...CA, ra, 0, 180);
      s += Circ.pizza(...CB, rb, 90, 360, { op: rest(tQ) }) + Circ.pizza(...CB, rb, 0, 90);
      s += Circ.pill(t, tHalf + 0.5, CA[0], 170, 'half of a medium', 'dark', 52, t29 - 0.2);
      s += Circ.pill(t, tQ + 0.5, 1650, 130, 'a quarter of a giant', 'dark', 46, t42 - 0.2);
      s += Circ.pill(t, tSame, 890, 330, 'same price', 'brass', 56, tHad);
      s += Circ.pill(t, tMore, 890, 440, '½ > ¼', 'plain', 72, tHad);
      s += Circ.line(t, t29, CA[0] - ra, CA[1], CA[0] + ra, CA[1], { col: '#1C6FB7' });
      s += Circ.pill(t, t29 + 0.6, CA[0], CA[1] + 70, `${A.d} cm`, 'sky', 58);
      s += Circ.line(t, t42, CB[0] - rb, CB[1], CB[0] + rb, CB[1], { col: '#1C6FB7' });
      s += Circ.pill(t, t42 + 0.6, CB[0], CB[1] + 80, `${B.d} cm`, 'sky', 58);
      s += Circ.pill(t, tWhich, 890, 124, 'Which piece is bigger?', 'dark', 58);
      void tDay;
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 940, h: 270, a: 0.2 });
      s += kid('yassin', 760, [
        [0, P('stand', 'happy', 10)],
        [tYas, P('point', 'smug', -40)],
        [tTake, P('celebrate', 'excited', -10)],
        [tWait, P('stand', 'surprised', 25)],
        [tWhich, P('think', 'thinking', 20)],
      ]);
      s += kid('youssef', 960, [
        [0, P('stand', 'happy', 0)],
        [tYas, P('stand', 'listening', -25)],
        [tWhich, P('shrug', 'puzzled', 0)],
      ]);
      s += kid('hadeer', 1160, [
        [0, P('stand', 'happy', -15)],
        [tYas, P('stand', 'listening', -30)],
        [tHad, P('think', 'thinking', 20)],
        [tWait, P('pointUp', 'explaining', -20)],
      ]);
      return s;
    },
  });
})();
