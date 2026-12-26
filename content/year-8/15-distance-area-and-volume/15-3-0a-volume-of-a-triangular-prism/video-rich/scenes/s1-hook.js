// Scene 1, hook: Ahmed's tent, 3 m wide, 2 m high, 4 m long; each person needs 3 cubic metres. He
// multiplies 3 x 2 x 4 = 24 and invites seven friends; Noha sees that the top is a point.
(() => {
  const { P, by } = St;
  const { tent: Tn } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tW = S.said('It is three metres'),
        tH = S.said('two metres high'),
        tL = S.said('four metres long'),
        tRule = S.said('The camp has'),
        tEach = S.said('Each person'),
        tMul = S.said('Ahmed multiplies'),
        t24 = S.said('Three times two times'),
        t8 = S.said('That is space'),
        tInv = S.said('So he invites'),
        tNoha = S.said('Noha looks'),
        tTop = S.said('The top is'),
        tWhere = S.said('Where would'),
        tHow = S.said('So how much');
      const { b, h, l } = Tn;
      const F = Camp.frame(150, 800, 172);
      let s = Camp.land(t, 500);
      s += Camp.tent(F, Tn, { door: t < tW });
      s += Camp.seg(t, tW, F, [0, 0, 0], [b, 0, 0]);
      s += Camp.label(t, tW + 0.4, F, [b / 2, 0], 0, 48, `${b} m`);
      s += Camp.seg(t, tH, F, [b / 2, 0, 0], [b / 2, h, 0], { dash: '26 18' });
      s += Camp.label(t, tH + 0.3, F, [b / 2, h * 0.42], 78, 0, `${h} m`);
      s += Camp.seg(t, tL, F, [b, 0, 0], [b, 0, l]);
      s += Camp.label(t, tL + 0.3, F, [b, 0, l / 2], 70, 48, `${l} m`);
      if (t > tTop) {
        const [x, y] = F.P(b / 2, h);
        s += `<circle cx="${x}" cy="${y}" r="${(58 + 5 * Math.sin(t * 5)).toFixed(1)}" fill="none" stroke="#C23B3B" stroke-width="10" opacity="${Work.fadeIn(t, tTop).toFixed(3)}"/>`;
      }
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 940, h: 300, a: 0.2 });
      s += kid('ahmed', 1240, [
        [0, P('present', 'excited', -20)],
        [tRule, P('stand', 'listening', 20)],
        [tMul, P('think', 'thinking', -20)],
        [t24, P('present', 'excited', 15)],
        [tInv, P('handsOnHips', 'smug', 10)],
        [tTop, P('stand', 'surprised', -30)],
        [tHow, P('shrug', 'puzzled', 10)],
      ]);
      s += kid('noha', 1480, [
        [0, P('stand', 'happy', -25)],
        [tMul, P('stand', 'listening', -25)],
        [tNoha, P('think', 'thinking', -30)],
        [tTop, P('point', 'explaining', -40)],
        [tHow, P('stand', 'thinking', -25)],
      ]);
      s += kid('talia', 1720, [
        [0, P('stand', 'happy', -25)],
        [tRule, P('present', 'explaining', -20)],
        [tMul, P('stand', 'listening', -30)],
        [tInv, P('stand', 'happy', -25)],
        [tWhere, P('shrug', 'puzzled', -20)],
      ]);
      const top = (a, y, text, tone, size, out) =>
        HUD.timedPill(t, 1440, y, text, a, { size, tone, out });
      s += HUD.banner(t, 0.2, 'Volume of a triangular prism', {
        size: 68,
        y: 120,
        out: tRule - 0.2,
      });
      s += top(tEach, 100, `1 person: ${Tn.each} m³`, 'dark', 60);
      s += top(t24, 220, `${b} × ${h} × ${l} = ${Tn.box} m³?`, 'plain', 60);
      s += top(t8, 330, `${Tn.wrongPeople} people?`, 'brass', 54, tHow - 0.2);
      s += Camp.people(t, tInv, Tn.wrongPeople, 1174, 490, { gap: 76 });
      s += top(tHow, 330, 'How much space, really?', 'red', 54);
      return s;
    },
  });
})();
