// Scene 2, the idea: stand at the tent, face north, turn clockwise until you face the well.
(() => {
  const { P, by } = St;
  const { tent, well } = D.P;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tDesc = S.said('A bearing describes'),
        tStand = S.said('Hana stands'),
        tNorth = S.said('she faces north'),
        tTurn = S.said('Now she turns clockwise'),
        tStop = S.said('She stops'),
        tHow = S.said('How far'),
        t70 = S.said('Seventy degrees'),
        tAngle = S.said('So a bearing is an angle'),
        tFrom = S.said('We measure it'),
        tOne = S.said('So one number');
      let s = Mp.land(t);
      const a = Mp.sweep(t, tTurn, S.end('She stops'), 70);
      s += Mp.line(tent, well, Mp.fi(t, tStop, 0.9), { dash: '4 18' });
      if (t > tTurn) s += Mp.turn(tent, a, { r: 130, hand: 210 });
      s += Mp.north(tent, Mp.fi(t, tNorth, 0.8), { h: 230 });
      s += Mp.place('tent') + Mp.place('well');
      s += Mp.kid(t, 'hana', by(t, [
        [0, P('stand', 'listening', 10)],
        [tNorth, P('stand', 'determined', 180)],
        [tTurn, { ...Cast.pose('stand'), face: 'determined', turn: 180 - (a / 70) * 90 }],
        [tStop, P('stand', 'happy', 90)],
        [t70, P('thumbsUp', 'proud', 30)],
      ]), [tent[0] + 10, tent[1] + 150], { a: tStand, h: 200 });
      s += Mp.size(tent, 70, Mp.fi(t, t70), '70°', { r: 190 });
      s += HUD.timedPill(t, 480, 110, 'bearing', 0.3, { tone: 'dark', size: 64 });
      s += HUD.timedPill(t, 1230, 110, 'the direction of one object from another', tDesc, { size: 46, out: tNorth - 0.2 });
      const row = (at, y, txt) => HUD.timedPill(t, 1480, y, txt, at, { size: 46, tone: 'brass' });
      s += row(tNorth, 640, '1  Face north');
      s += row(tTurn, 740, '2  Turn clockwise');
      s += row(tStop, 840, '3  Stop at the well');
      s += HUD.timedPill(t, 1230, 110, 'an angle, from north, clockwise', tAngle, { size: 48, out: tOne - 0.2 });
      if (t > tFrom) s += Mp.halo(tent[0], tent[1] - 300, 'north', { size: 44, fill: Work.INK });
      s += HUD.timedPill(t, 1230, 110, 'one number, one direction', tOne, { size: 52, tone: 'green' });
      if (t > tHow && t < t70) s += Mp.size(tent, 70, 1, '?', { r: 190, size: 72 });
      return s;
    },
  });
})();
