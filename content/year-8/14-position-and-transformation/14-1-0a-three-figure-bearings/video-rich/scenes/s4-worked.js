// Scene 4, worked: the flag from the tent is 140°, the boat from the tent is 230°.
(() => {
  const { P } = St;
  const { tent, flag, boat } = D.P;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tFlag = S.said('We want the bearing of the flag'),
        tFrom = S.said('Look at the word from'),
        t1 = S.said('Draw a north arrow'),
        t2 = S.said('Draw a line from'),
        t3 = S.said('Measure from the north'),
        t140 = S.said('One hundred and forty degrees'),
        b140 = S.said('is one, four, zero'),
        tBoat = S.said('Now the boat'),
        tL2 = S.said('Draw the line to the boat'),
        tT2 = S.said('Turn clockwise'),
        t230 = S.said('Two hundred and thirty degrees'),
        b230 = S.said('two, three, zero'),
        tMore = S.said('A turn can be more');
      const second = t >= tBoat;
      let s = Mp.land(t);
      s += Mp.line(tent, flag, Mp.fi(t, t2, 0.9), { op: second ? 0.35 : 1 });
      s += Mp.line(tent, boat, Mp.fi(t, tL2, 0.9));
      if (!second) s += Mp.turn(tent, Mp.sweep(t, t3, t140, 140), { r: 110, hand: t < t140 + 0.4 ? 170 : 0 });
      else if (t > tT2) s += Mp.turn(tent, Mp.sweep(t, tT2, t230, 230), { r: 110, hand: t < t230 + 0.4 ? 170 : 0 });
      s += Mp.north(tent, Mp.fi(t, t1, 0.8), { h: 210 });
      s += Mp.place('tent') + Mp.place('flag') + Mp.place('boat', Mp.fi(t, 0.2));
      if (!second) s += Mp.size(tent, 140, Mp.fi(t, t140), '140°', { b: 75, r: 200 });
      s += Mp.size(tent, 230, Mp.fi(t, t230), '230°', { b: 75, r: 200 });
      if (t > tFrom && t < tBoat) s += `<circle cx="${tent[0].toFixed(1)}" cy="${tent[1].toFixed(1)}" r="26" fill="none" stroke="#C9A35B" stroke-width="7"/>`;
      s += HUD.card(t, {
        x: 1330, y: 40, w: 550, a: tFlag, title: 'From the tent',
        rows: [
          { a: t1 - 0.6, segs: [['1  North arrow']], size: 44 },
          { a: t2 - 0.6, segs: [['2  Draw the line']], size: 44 },
          { a: t3 - 0.6, segs: [['3  Measure clockwise']], size: 44 },
          { a: b140, segs: [['flag  ', '#B9C6D8'], [D.three(140), '#6EE7B7']], size: 68, rule: true, gap: 30 },
          { a: b230, segs: [['boat  ', '#B9C6D8'], [D.three(230), '#6EE7B7']], size: 68 },
        ],
      });
      s += HUD.timedPill(t, 1560, 870, 'more than half a circle: keep going', tMore, { size: 38, tone: 'brass' });
      s += Mp.kid(t, 'hana', P('point', 'explaining', -30), [tent[0] + 120, tent[1] + 330], { a: tFrom, out: t1, h: 200 });
      return s;
    },
  });
})();
