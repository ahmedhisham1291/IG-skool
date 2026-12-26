// Scene 6, two mistakes: turning the short way (62° anticlockwise written 062°), and two figures.
(() => {
  const { P, by } = St;
  const { boat, tower, wrong } = D.P;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tLeft = S.said('But he turns left'),
        t62 = S.said('Sixty-two degrees'),
        w62 = S.said('He writes'),
        tFollow = S.said('Let us follow'),
        tCw = S.said('Turn clockwise sixty-two'),
        tSplash = S.said('Splash'),
        tNever = S.said('A bearing never'),
        tAgain = S.said('Start again'),
        tGo = S.said('Go clockwise'),
        t298 = S.said('Two hundred and ninety-eight'),
        tNow = S.said('Now he faces'),
        tSecond = S.said('The second mistake'),
        tSev = S.said('Hana writes'),
        tRight = S.said('The angle is right'),
        tFix = S.said('Zero, seven, zero');
      if (t >= tSecond - 0.3) {
        const W = Work,
          J = (size, fill) => ({ fam: 'Jost', weight: 600, size, fill });
        let b = Board.board(t, { label: 'The second mistake' });
        const c = [420, 560];
        b += Mp.turn(c, 70, { r: 150, hand: 260 }) + Mp.north(c, 1, { h: 290 }) + Mp.size(c, 70, 1, '70°', { r: 225, size: 64 });
        b += St.ink(t, tSev, 1080, 380, '70°', { anchor: 'middle', ...J(170, t > tRight + 1.4 ? W.RED_D : W.INK) });
        b += St.ink(t, tRight, 1080, 470, 'right angle size, only two figures', { anchor: 'middle', size: 40, fill: W.INK2 });
        b += St.ink(t, tFix, 1080, 720, '070°', { anchor: 'middle', ...J(200, W.GREEN_D) });
        b += Board.kid(t, 'hana', by(t, [[0, P('write', 'happy', -30)], [tRight + 1.4, P('oops', 'oops', -20)], [tFix, P('thumbsUp', 'proud', -25)]]), { x: 1700, a: tSev });
        return b;
      }
      let s = Mp.land(t);
      const bad = t < tAgain;
      if (bad) {
        if (t > tLeft && t < tFollow) s += Mp.turn(boat, Mp.sweep(t, tLeft, t62, -62), { r: 110, hand: 200, col: '#B23434', fill: '#C23B3B' });
        if (t > tCw) s += Mp.turn(boat, Mp.sweep(t, tCw, tSplash - 0.2, 62), { r: 110, hand: 0, col: '#B23434', fill: '#C23B3B' });
        s += Mp.line(boat, wrong, Mp.fi(t, tSplash - 0.3, 0.6), { col: '#B23434' });
        s += Mp.size(boat, -62, t > t62 && t < tFollow ? 1 : 0, '62°', { b: -31, r: 170, col: '#B23434' });
        s += Mp.size(boat, 62, t > tSplash ? 1 : 0, D.three(62), { b: 31, r: 190, col: '#B23434' });
      } else {
        if (t > tGo) s += Mp.turn(boat, Mp.sweep(t, tGo, t298, 298), { r: 110, hand: t < t298 + 0.4 ? 180 : 0 });
        s += Mp.line(boat, tower, Mp.fi(t, tNow, 0.8), { col: '#0E7A5B' });
        s += Mp.size(boat, 298, Mp.fi(t, t298), D.three(298), { b: 70, r: 215 });
      }
      s += Mp.north(boat, Mp.fi(t, S.said('He faces north'), 0.7), { h: 200 });
      s += Mp.place('boat') + Mp.place('tower') + Mp.place('tent');
      s += Mp.kid(t, 'youssef', by(t, [
        [0, P('stand', 'happy', 20)],
        [tLeft, P('stand', 'smug', -40)],
        [tFollow, P('stand', 'determined', 40)],
        [tSplash, P('oops', 'surprised', 10)],
        [tAgain, P('think', 'determined', 0)],
        [tNow, P('celebrate', 'proud', -20)],
      ]), t > tSplash && bad ? [wrong[0], wrong[1] + 60] : [boat[0] + 170, boat[1] + 60], { h: 200 });
      if (t > tSplash && bad) s += `<g fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"><ellipse cx="${wrong[0]}" cy="${wrong[1] + 62}" rx="${(60 + 50 * Math.min(1, t - tSplash)).toFixed(1)}" ry="18"/></g>` + HUD.timedPill(t, wrong[0] + 210, wrong[1] - 100, 'Splash!', tSplash, { size: 60, tone: 'sky' });
      s += HUD.card(t, {
        x: 1280, y: 60, w: 590, a: 0.2, title: 'Tower from the boat',
        rows: [
          { a: w62, segs: [['062°', '#FF8585']], size: 84, strike: tNever },
          { a: tNever, segs: [['Never turn left']], size: 46 },
          { a: t298, segs: [[D.three(298), '#6EE7B7']], size: 96, rule: true, gap: 28 },
          { a: t298 + 0.8, segs: [['the long way round', '#B9C6D8']], size: 42 },
        ],
      });
      return s;
    },
  });
})();
