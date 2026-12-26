// Scene 1, hook: a sand wall competition. Team one has 9 litres of sand and a triangle mould 20 cm
// across and 15 cm high; how long will the wall be? The volume is known, the length is not.
(() => {
  const { P, by } = St;
  const { wall: Wl } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tNine = S.said('Each team gets'),
        tMould = S.said('and a mould'),
        tWins = S.said('The longest'),
        tTri = S.said('The mould for'),
        tB = S.said('It is twenty'),
        tH = S.said('and fifteen'),
        tPr = S.said('So their wall'),
        tYas = S.said('Yassir wants'),
        tV = S.said('We know the volume'),
        tL = S.said('We do not know'),
        tCan = S.said('Can we work');
      const { b, h, l } = Wl;
      const F = Beach.frame(110, 800, 16);
      let s = Beach.land(t, 420);
      // the wall to come, as a dashed ghost, then the mould in front
      const kg = Work.fadeIn(t, tPr, 0.6);
      if (kg > 0) s += Beach.wall(F, b, h, l, { op: kg * 0.55, fo: 0.6 });
      const km = K.pop(t, tMould, 0.5);
      if (km > 0)
        s += Beach.prism(F, Beach.tri(b, h), 0, 3, {
          front: '#7CC4F2',
          side: '#1C6FB7',
          op: Math.min(1, km),
        });
      s += Beach.seg(t, tB, F, [0, 0, 0], [b, 0, 0]);
      s += Beach.label(t, tB + 0.4, F, [b / 2, 0], 0, 50, `${b} cm`, 'plain', 54);
      s += Beach.seg(t, tH, F, [b / 2, 0, 0], [b / 2, h, 0], {
        col: Beach.OUT,
        dash: '22 16',
        sw: 9,
      });
      s += Beach.label(t, tH + 0.3, F, [b / 2, h * 0.36], 84, 0, `${h} cm`, 'plain', 50);
      s += Beach.seg(t, tL, F, [b, 0, 0], [b, 0, l], { col: '#C23B3B' });
      s += Beach.label(t, tL + 0.4, F, [b, 0, l / 2], 100, 58, 'length = ?', 'red', 54);
      const kb = Work.fadeIn(t, tNine, 0.4);
      s += `<g opacity="${kb.toFixed(3)}">${Beach.bucket(1180, 560, 170)}</g>`;
      s += Beach.pill(t, tNine + 0.3, 1440, 490, `${Wl.litres} litres`, 'dark', 60);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 230, a: 0.2 });
      s += kid('yassir', 1260, [
        [0, P('stand', 'happy', 20)],
        [tYas, P('think', 'thinking', -20)],
        [tCan, P('shrug', 'puzzled', 10)],
      ]);
      s += kid('hana', 1500, [
        [0, P('present', 'excited', -20)],
        [tWins, P('stand', 'happy', -25)],
        [tTri, P('stand', 'listening', -30)],
        [tV, P('present', 'explaining', -20)],
        [tCan, P('stand', 'thinking', -25)],
      ]);
      s += kid('mohamed', 1740, [
        [0, P('stand', 'happy', -25)],
        [tWins, P('celebrate', 'excited', -10)],
        [tTri, P('stand', 'listening', -30)],
        [tL, P('shrug', 'puzzled', -20)],
      ]);
      s += HUD.banner(t, 0.2, 'A missing length from a volume', {
        size: 66,
        y: 120,
        out: tWins - 0.2,
      });
      const top = (a, text, tone, out) =>
        HUD.timedPill(t, 960, 110, text, a, { size: 62, tone, out });
      s += top(tWins, 'The longest wall wins', 'dark', tV - 0.2);
      s += top(tV, 'Volume (the space inside): known', 'green', tL - 0.1);
      s += top(tL, 'Length: not known', 'red', tCan - 0.1);
      s += top(tCan, 'Work backwards?', 'dark');
      return s;
    },
  });
})();
