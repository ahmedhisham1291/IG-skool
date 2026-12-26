// Scene 1, hook: Layla has 18 chocolates and 24 toffees to pack into party bags that are all the
// same, with nothing left over. How many bags, and what goes in each one?
(() => {
  const { P, by } = Party;
  const { party } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tMake = S.said('she is making'),
        tCh = S.said('She has eighteen'),
        tTo = S.said('and twenty-four'),
        tRule = S.said('She has one rule'),
        tSame = S.said('Every bag'),
        tTears = S.said('or there will'),
        tLeft = S.said('And no sweet'),
        tMany = S.said('Layla wants'),
        tHow = S.said('How many bags'),
        tWhat = S.said('And what goes'),
        tToday = S.said('Today we find');
      let s = Party.room(t);
      // Layla stands behind the table, so she is drawn first.
      const pose = by(t, [
        [0, P('stand', 'happy', 10)],
        [tMake, P('present', 'happy', -10)],
        [tRule, P('pointUp', 'determined', 0)],
        [tTears, P('stand', 'worried', 10)],
        [tMany, P('think', 'thinking', 10)],
        [tHow, P('shrug', 'puzzled', 0)],
        [tToday, P('cheer', 'excited', 0)],
      ]);
      s += Board.kid(t, 'layla', pose, { x: 1420, y: 860, h: 560, a: 0 });
      s += Party.table(640, 420) + Party.cake(1690, 640);
      const spread = (kind, n, x0, cols, a) => {
        let g = '';
        for (let i = 0; i < n; i++) {
          const k = K.pop(t, a + i * 0.05, 0.3);
          if (k > 0)
            g += Party.thing(kind, x0 + (i % cols) * 62, 718 + Math.floor(i / cols) * 62, 25 * k);
        }
        return g;
      };
      s += spread('chocolates', party.n[0], 180, 6, tCh);
      s += spread('toffees', party.n[1], 720, 8, tTo);
      s += HUD.timedPill(t, 335, 600, `${party.n[0]} chocolates`, tCh + 0.4, { size: 48 });
      s += HUD.timedPill(t, 935, 600, `${party.n[1]} toffees`, tTo + 0.4, { size: 48 });
      const kb = Work.fadeIn(t, tMake, 0.5);
      if (kb > 0) {
        s += Party.bag(1420, 712, 190, 190, { op: kb });
        s += Party.ink(t, tWhat, 1420, 836, '?', { anchor: 'middle', size: 120, fill: Work.RED_D });
      }
      s += HUD.banner(t, 0.2, 'Simplifying ratios', { size: 72, y: 190, x: 640, out: tRule - 0.3 });
      const rule = (a, y, text) => HUD.timedPill(t, 620, y, text, a, { size: 54, tone: 'dark' });
      s += rule(tSame, 200, '1. Every bag is the same');
      s += rule(tLeft, 310, '2. Nothing is left over');
      s += rule(tMany + 0.6, 420, '3. As many bags as possible');
      s += HUD.timedPill(t, 700, 908, 'How many bags? What goes in each one?', tHow, {
        size: 46,
        tone: 'brass',
      });
      return s;
    },
  });
})();
