// Scene 1, hook: a cardboard robot for the school show, to cover with foil. No formula for a robot,
// but it is made of shapes that we know: a compound shape.
(() => {
  const { P, by } = St;
  const { front: F } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tCard = S.said('It is made of'),
        tFoil = S.said('and they want'),
        tFront = S.said('Here is the front'),
        tStr = S.said('It has straight'),
        tRound = S.said('and a round'),
        tHow = S.said('How much'),
        tAya = S.said('Aya looks'),
        tR = S.said('A rectangle has'),
        tC = S.said('A circle has'),
        tNo = S.said('But nobody'),
        tEs = S.said('Eslam smiles'),
        tMade = S.said('This robot is made'),
        tComp = S.said('A shape like');
      let s = Bot.hall(780);
      const u = 6.1,
        x = 800;
      s += Bot.robot(x, 930, u, { fill: Bot.CARD });
      const base = 930 - 7.5 * u;
      // the front of the robot lights up, first as one piece, then as two known shapes
      const on = Circ.p(t, tFront);
      s += `<g opacity="${on.toFixed(3)}">${Bot.body(x, base, u, { fill: Bot.FOIL, stroke: '#C9A35B', sw: 9 })}</g>`;
      const two = Circ.p(t, tMade);
      if (two > 0)
        s +=
          Bot.rect(x - F.r * u, base - F.h * u, F.w * u, F.h * u, { fill: '#CDE4F5', op: two }) +
          Bot.dome(x - F.r * u, base - F.h * u, F.w * u, 'up', { fill: '#F6E3AE', op: two });
      s += Circ.line(t, tStr, x - F.r * u, base, x - F.r * u, base - F.h * u, {
        col: '#1C6FB7',
        sw: 12,
        out: tHow,
      });
      s += Circ.line(t, tStr, x + F.r * u, base, x + F.r * u, base - F.h * u, {
        col: '#1C6FB7',
        sw: 12,
        out: tHow,
      });
      if (t < tHow) s += Circ.arc(t, tRound, x, base - F.h * u, F.r * u, 0, 180, { d: 0.9 });
      s += HUD.banner(t, 0.2, 'A robot for the show', {
        x: 1400,
        y: 150,
        size: 62,
        out: tHow - 0.3,
      });
      s += Circ.pill(t, tFoil, 1400, 300, 'cover it with foil', 'plain', 52, tHow - 0.2);
      s += Circ.pill(t, tHow, 1400, 150, 'How much foil?', 'dark', 62, tAya);
      s += Circ.pill(t, tR, 1400, 130, 'rectangle: l × w', 'sky', 54, tEs);
      s += Circ.pill(t, tC, 1400, 240, 'circle: πr²', 'sky', 54, tEs);
      s += Circ.pill(t, tNo, 1400, 350, 'robot: ???', 'red', 54, tEs);
      s += Circ.pill(t, tMade, 1400, 150, 'shapes that we know', 'plain', 56);
      s += Circ.pill(t, tComp, 1400, 270, 'a compound shape', 'dark', 64);
      void tCard;
      const kid = (id, kx, list) =>
        Board.kid(t, id, by(t, list), { x: kx, y: 942, h: 280, a: 0.2 });
      s += kid('eslam', 1240, [
        [0, P('stand', 'happy', -20)],
        [tHow, P('stand', 'listening', 10)],
        [tEs, P('stand', 'smug', -20)],
        [tMade, P('point', 'explaining', -40)],
      ]);
      s += kid('aya', 1440, [
        [0, P('stand', 'happy', -20)],
        [tAya, P('think', 'thinking', -15)],
        [tNo, P('shrug', 'puzzled', -10)],
        [tEs, P('stand', 'listening', -30)],
      ]);
      s += kid('mahmoud', 1640, [
        [0, P('present', 'proud', -20)],
        [tHow, P('stand', 'thinking', -20)],
        [tNo, P('stand', 'surprised', -20)],
        [tEs, P('stand', 'listening', -30)],
      ]);
      return s;
    },
  });
})();
