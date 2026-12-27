// Scene 1, hook: the next play needs a boat. Its side is a trapezium, 5 m and 8 m, 2 m high. Three
// friends know the formula, but each one takes the half somewhere else. Who is right?
(() => {
  const { P, by } = St;
  const { boat: Bt } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tKids = S.said('Mahmoud, Aya and'),
        tTrap = S.said('The side of the boat'),
        t5 = S.said('The parallel sides are'),
        t8 = S.said('and eight metres'),
        tH = S.said('The height is two'),
        tHow = S.said('How much do'),
        tF = S.said('They all know'),
        tA = S.said('A half, times'),
        tBut = S.said('But they start'),
        tMah = S.said('Mahmoud says'),
        tAya = S.said('Aya says'),
        tEs = S.said('Eslam says'),
        tSure = S.said('Everyone is sure'),
        tWho = S.said('So who is'),
        tDay = S.said('Today we');
      let s = Hall.floor(230) + Hall.curtains(232);
      const F = Hall.frame(585, 650, 150);
      s += Hall.boat(F, Bt);
      const { a, b, h, lean } = Bt;
      s += Hall.seg(t, t5, F, [0, 0], [b, 0]) + Hall.seg(t, t8, F, [lean, h], [lean + a, h]);
      s += Hall.label(t, t5 + 0.6, 960, F.Y(0), `${b} m`, 'plain', 54);
      s += Hall.label(t, t8, 960, F.Y(h) - 6, `${a} m`, 'plain', 54);
      s += Hall.seg(t, tH, F, [0, 0], [0, h], { col: Hall.OUT, dash: '26 18' });
      s += Hall.right(t, tH, F, 0, 0, { col: Hall.OUT });
      s += Hall.label(t, tH + 0.4, F.X(0) + 90, F.Y(1), `${h} m`, 'plain', 54);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 200, a: tKids });
      const say = (x, at, text, tone) => Hall.label(t, at, x, 850, text, tone, 48);
      s += kid('mahmoud', 330, [
        [0, P('stand', 'happy', 25)],
        [tMah, P('present', 'explaining', 25)],
        [tAya, P('stand', 'listening', 30)],
        [tSure, P('handsOnHips', 'smug', 20)],
      ]);
      s += kid('aya', 960, [
        [0, P('stand', 'happy', 10)],
        [tAya, P('present', 'explaining', -15)],
        [tEs, P('stand', 'listening', 30)],
        [tSure, P('handsOnHips', 'smug', 10)],
      ]);
      s += kid('eslam', 1590, [
        [0, P('stand', 'happy', -20)],
        [tEs, P('present', 'explaining', -20)],
        [tSure, P('handsOnHips', 'smug', -20)],
      ]);
      s += say(535, tMah + 0.8, 'halve a + b', 'sky');
      s += say(812, tAya + 0.8, 'halve h', 'brass');
      s += say(1320, tEs + 0.8, 'halve at the end', 'green');
      const top = (at, text, tone, out, size = 62) =>
        HUD.timedPill(t, 960, 125, text, at, { size, tone, out });
      s += HUD.banner(t, 0.2, 'A boat for the next play', { size: 72, y: 125, out: tTrap - 0.2 });
      s += top(tTrap, 'The side is a trapezium', 'dark', tHow - 0.2);
      s += top(tHow, 'How much do they paint?', 'dark', tF - 0.1);
      s += top(tA, 'A = ½ × (a + b) × h', 'plain', tWho - 0.2, 76);
      s += top(tWho, 'Who is right?', 'dark', tDay + 60);
      return s;
    },
  });
})();
