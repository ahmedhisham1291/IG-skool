// Scene 5, do it with me: a new start needs its own north arrow. The kiosk from the well is 160°.
// Then the other task: draw the bearing 110° from the well.
(() => {
  const { P, by } = St;
  const { tent, well, kiosk, drawn } = D.P;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tQ = S.said('What is the bearing'),
        tWell = S.said('The well.'),
        tArrow = S.said('So where does'),
        tAt = S.said('At the well.', tArrow),
        tNot = S.said('Not at the tent'),
        tJoin = S.said('Now join'),
        tWay = S.said('Which way'),
        tClock = S.said('Clockwise'),
        t160 = S.said('one hundred and sixty degrees'),
        b160 = S.said('is one, six, zero'),
        tSame = S.said('We can also say'),
        tRound = S.said('Sometimes it is'),
        tDraw = S.said('Draw the bearing'),
        tN2 = S.said('North arrow first'),
        tM2 = S.said('Measure one hundred and ten'),
        tL2 = S.said('Then draw the line');
      const two = t >= tRound;
      let s = Mp.land(t);
      if (!two) {
        s += Mp.line(well, kiosk, Mp.fi(t, tJoin, 0.9));
        if (t > tClock) s += Mp.turn(well, Mp.sweep(t, tClock, t160, 160), { r: 100, hand: t < t160 + 0.4 ? 160 : 0 });
        s += Mp.north(tent, 1, { h: 190, op: t > tAt ? 0.3 : 1 });
        s += Mp.north(well, Mp.fi(t, tAt, 0.8), { h: 190 });
        s += Mp.place('kiosk') + Mp.size(well, 160, Mp.fi(t, t160), '160°', { b: 62, r: 215 });
      } else {
        const gone = Mp.fi(t, tL2, 1.1);
        if (t > tM2) s += Mp.turn(well, Mp.sweep(t, tM2, S.end('clockwise from the arrow'), 110), { r: 100, hand: t < tL2 ? 160 : 0 });
        s += Mp.line(well, drawn, gone);
        s += Mp.north(well, Mp.fi(t, tN2, 0.8), { h: 190 });
        s += Mp.size(well, 110, Mp.fi(t, tM2 + 0.8), '110°', { b: 50, r: 200 });
      }
      s += Mp.place('tent') + Mp.place('well');
      s += Mp.kid(t, 'hana', by(t, [
        [0, P('stand', 'happy', 25)],
        [tQ, P('think', 'thinking', 15)],
        [tAt, P('pointUp', 'happy', 15)],
        [tNot, P('stand', 'listening', 15)],
      ]), [well[0] - 130, well[1] + 210], { out: tJoin, h: 190 });
      s += HUD.card(t, {
        x: 60, y: 40, w: 640, a: tQ, title: two ? 'Draw a bearing' : 'Kiosk from the well',
        rows: two
          ? [
              { a: tDraw, segs: [['Draw ', '#B9C6D8'], [D.three(110)], [' from the well', '#B9C6D8']], size: 48 },
              { a: tN2, segs: [['1  North arrow']], size: 44 },
              { a: tM2, segs: [['2  Measure clockwise']], size: 44 },
              { a: tL2, segs: [['3  Draw the line']], size: 44 },
            ]
          : [
              { a: tWell, segs: [['Start: the well']], size: 44 },
              { a: tAt, segs: [['North arrow: at the well']], size: 44 },
              { a: tClock, segs: [['Turn: clockwise']], size: 44 },
              { a: b160, segs: [['kiosk from well  ', '#B9C6D8'], [D.three(160), '#6EE7B7']], size: 56, rule: true, gap: 28 },
              { a: tSame, segs: [['from well to kiosk  ', '#B9C6D8'], [D.three(160), '#6EE7B7']], size: 50 },
            ],
      });
      if (t > tWay && t < tClock) s += HUD.timedPill(t, 1560, 120, 'Left or right?', tWay, { size: 50 });
      return s;
    },
  });
})();
