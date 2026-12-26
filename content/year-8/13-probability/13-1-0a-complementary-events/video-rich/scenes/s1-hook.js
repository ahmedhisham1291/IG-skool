// Scene 1, hook, scene mode: the Eid fair full screen. Talia, the prize wheel (only gold has a
// number), the giant camel, and her question: the probability that she does not win.
(() => {
  const { P, by } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tEid = S.said('It is Eid'),
        tWheel = S.said('In front of her'),
        tGold = S.said('If the arrow stops'),
        tCamel = S.said('she wins the giant'),
        tThin = S.said('But gold is only'),
        tSign = S.said('The sign says'),
        tNum = S.said('zero point one five'),
        tQ = S.said('What is the probability'),
        tFive = S.said('The wheel has five'),
        tNone = S.said('and most of them'),
        tAll = S.said('Does she need'),
        tNo = S.said('No!'),
        tWhy = S.said('Today we find');
      const X = 1060,
        Y = 470,
        R = 300;
      const names = D.fair.slices.map((c) => c.n);
      let s = Fair.scene();
      s += Fair.camel(1640, 930, 430 + 40 * K.pop(t, tCamel, 0.5) * (1 - K.fade(t, tCamel + 1.4)));
      s += Fair.stand(X, Y, R);
      const gold = t > tGold && t < tQ;
      s += Wheel.draw({
        x: X,
        y: Y,
        r: R,
        w: D.fair,
        size: 42,
        ring: (n) => (n === 'gold' && gold ? '#B23434' : null),
        text: (n) => {
          if (n === 'gold') return t > tNum ? ['gold', D.dec(D.fair.of('gold'))] : ['gold'];
          return t > tNone + 0.25 * names.indexOf(n) ? [n, '?'] : t > tFive ? [n] : null;
        },
        turn: 181 + 2 * Math.sin(t * 1.3),
        hub: ['', ''],
      });
      s += HUD.banner(t, 0.2, 'Complementary events', { size: 64, y: 150, out: tWheel });
      s += HUD.timedPill(t, 1640, 400, 'Gold wins!', tCamel, { tone: 'brass', size: 48, out: tQ });
      s += HUD.timedPill(t, 1500, 250, `gold: ${D.dec(D.fair.of('gold'))}`, tSign, {
        tone: 'dark',
        size: 60,
        out: tFive,
      });
      s += HUD.timedPill(t, 1600, 240, 'One number is enough', tNo, { tone: 'green', size: 46 });
      s += HUD.bubble(t, tQ, 'What if I do not win?', 480, 215, 330, 400, { size: 52, out: tAll });
      s += HUD.bubble(t, tAll, 'Do I need all five?', 480, 215, 330, 400, { size: 52, out: tWhy });
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, P('wave', 'happy', 20)],
          [tEid + 1, P('stand', 'excited', 25)],
          [tGold, P('point', 'excited', 25)],
          [tThin, P('stand', 'worried', 25)],
          [tQ, P('think', 'thinking', 20)],
          [tNo, P('stand', 'surprised', 15)],
          [tWhy, P('cheer', 'happy', 15)],
        ]),
        { x: 330, y: 935, h: 520, a: -1 },
      );
      return s;
    },
  });
})();
