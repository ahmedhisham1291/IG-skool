// Scene 8, your turn: the boat from the lighthouse is 124°; 304° is the lighthouse from the boat.
(() => {
  const { P, by } = St;
  const { lighthouse: L, ship: B } = D.P;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tTwo = S.said('Two angles are marked'),
        t124 = S.said('At the lighthouse'),
        t304 = S.said('At the boat'),
        tQ = S.said('What is the bearing'),
        tPause = S.end('and choose') + 0.3,
        tReady = S.said('Ready'),
        tFind = S.said('Find the word from'),
        tStand = S.said('So we stand'),
        tAns = S.said('The bearing is one, two, four'),
        tOther = S.said('The other number');
      let s = `<rect width="1920" height="1080" fill="#A9D6EE"/><path d="M 0 0 H 700 C 660 160 720 330 560 470 C 420 590 200 560 0 640 Z" fill="#F0E3C4"/>`;
      const won = t > tAns;
      s += Mp.line(L, B, 1);
      s += Mp.turn(L, Mp.sweep(t, t124, t124 + 1.4, 124), { r: 110, col: won ? '#0E7A5B' : undefined });
      s += `<g opacity="${won && t < tOther ? 0.35 : 1}">${Mp.turn(B, Mp.sweep(t, t304, t304 + 1.6, 304), { r: 100 })}${Mp.size(B, 304, Mp.fi(t, t304 + 1), '304°', { b: 60, r: 205 })}</g>`;
      s += Mp.north(L, Mp.fi(t, tTwo), { h: 200 }) + Mp.north(B, Mp.fi(t, tTwo), { h: 190 });
      s += Mp.size(L, 124, Mp.fi(t, t124 + 0.9), '124°', { b: 62, r: 210, col: won ? '#0E7A5B' : undefined });
      s += Mp.place('lighthouse') + Mp.place('ship');
      if (t > tStand) s += `<circle cx="${L[0]}" cy="${L[1]}" r="28" fill="none" stroke="#C9A35B" stroke-width="7"/>`;
      s += HUD.card(t, {
        x: 1220, y: 50, w: 650, a: tQ, title: 'Your turn',
        rows: [
          { a: tQ, segs: [['Boat ', '#FFFFFF'], ['from', t > tFind ? '#C9A35B' : '#FFFFFF'], [' the lighthouse?', '#FFFFFF']], size: 50 },
          { a: tAns, segs: [[D.three(124), '#6EE7B7']], size: 110, rule: true, gap: 28 },
          { a: tOther + 1.5, segs: [['304°: lighthouse from the boat', '#B9C6D8']], size: 38 },
        ],
      });
      s += HUD.pauseCard(t, tPause, 5, 430, 780);
      s += Mp.kid(t, 'youssef', by(t, [[0, P('think', 'thinking', 25)], [tAns, P('celebrate', 'proud', 20)]]), [250, 920], { a: tReady, h: 220 });
      return s;
    },
  });
})();
