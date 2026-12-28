// Scene 1, hook: one picture, many sizes. A square with a blue circle inside; the corners are gold.
// Do we do the same work again and again, or is there a pattern?
(() => {
  const { P, by } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tSq = S.said('Every tile is'),
        tCirc = S.said('with a blue circle'),
        tTouch = S.said('The circle touches'),
        tGold = S.said('The four corners'),
        tTalia = S.said('Talia wants'),
        tBig = S.said('big tiles'),
        tVery = S.said('and very big'),
        tSame = S.said('The picture is'),
        tHow = S.said('How much gold'),
        tAhmed = S.said('Do we have to'),
        tNoha = S.said('Noha has'),
        tPat = S.said('Maybe there'),
        tOnce = S.said('we do the work');
      let s = Tile.garden(700);
      // the first tile grows step by step, then goes to its place in the row
      const go = K.ease.io(K.prog(t, tTalia, 1));
      const x = 960 + (330 - 960) * go,
        r = 190 + (85 - 190) * go,
        y = 450 + (600 - 450) * go;
      const kC = Circ.p(t, tCirc),
        kG = Circ.p(t, tGold);
      if (t > tSq) {
        s += Tile.tile(x, y, r, { gold: '#FFFFFF', blue: '#FFFFFF', op: Circ.p(t, tSq), sw: 4 });
        s += `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="#FFFFFF" stroke="${Tile.OUT}" stroke-width="5" opacity="${Circ.p(t, tSq).toFixed(3)}"/>`;
        s += `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="${Tile.GOLD}" stroke="${Tile.OUT}" stroke-width="5" opacity="${kG.toFixed(3)}"/>`;
        s += Circ.circle(x, y, r, { fill: Tile.BLUE, op: kC });
      }
      if (t > tTouch && t < tGold)
        for (const [dx, dy] of [
          [r, 0],
          [0, r],
          [-r, 0],
          [0, -r],
        ])
          s += `<circle cx="${x + dx}" cy="${y + dy}" r="15" fill="#C23B3B" stroke="#FFFFFF" stroke-width="4" opacity="${Circ.p(t, tTouch).toFixed(3)}"/>`;
      s +=
        Tile.tile(640, 545, 140, { op: Circ.p(t, tBig) }) +
        Tile.tile(1110, 465, 220, { op: Circ.p(t, tVery) });
      const top = (at, text, tone, out) =>
        HUD.timedPill(t, 960, 120, text, at, { size: 62, tone, out });
      s += HUD.banner(t, 0.2, 'Tiles for the garden', {
        x: 960,
        y: 120,
        size: 62,
        out: tGold - 0.2,
      });
      s += top(tGold, 'gold corners', 'brass', tTalia);
      s += top(tSame, 'the same picture, a new size', 'plain', tHow);
      s += top(tHow, 'How much gold?', 'dark', tAhmed);
      s += top(tAhmed, 'again and again?', 'red', tPat);
      s += top(tPat, 'Is there a pattern?', 'dark', tOnce);
      s += top(tOnce, 'do the work once!', 'green');
      const kid = (id, kx, list) =>
        Board.kid(t, id, by(t, list), { x: kx, y: 942, h: 270, a: 0.2 });
      s += kid('noha', 1440, [
        [0, P('stand', 'happy', -20)],
        [tHow, P('stand', 'thinking', -20)],
        [tNoha, P('pointUp', 'excited', -15)],
      ]);
      s += kid('ahmed', 1610, [
        [0, P('stand', 'happy', -20)],
        [tHow, P('think', 'thinking', -20)],
        [tAhmed, P('shrug', 'tired', -15)],
        [tPat, P('stand', 'listening', -25)],
      ]);
      s += kid('talia', 1780, [
        [0, P('stand', 'happy', -20)],
        [tTalia, P('present', 'excited', -25)],
        [tHow, P('stand', 'listening', -25)],
      ]);
      return s;
    },
  });
})();
