// Scene 9, summary: areas with pi, factorise, look for the pattern, the rule with r. Then one rule
// for one hundred tiles, and Noha gives Ahmed the brush.
(() => {
  const W = Work;
  const { P, by } = St;
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const a0 = S.said('Work out each'),
        a1 = S.said('and leave pi'),
        a2 = S.said('Then factorise'),
        a3 = S.said('Do it for'),
        a4 = S.said('and look for'),
        a5 = S.said('Then write'),
        e0 = S.said('Now they know'),
        e1 = S.said('One rule'),
        e2 = S.said('and one hundred'),
        e3 = S.said('Ahmed is so'),
        e4 = S.said('No more work'),
        e5 = S.said('Then Noha');
      const SW = e0 - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        s += Tile.tile(1560, 400, 210, { op: W.fadeIn(t, a0, 0.4) });
        s += Circ.rows(
          t,
          110,
          220,
          [
            [a0, '1.  work out each area', 68],
            [a1, '2.  leave π in the answer', 68],
            [a2, '3.  factorise', 68, W.SKY_D],
            [a3, '4.  try some sizes', 68],
            [a4, '5.  look for the pattern', 68, W.BRASS_D],
          ],
          130,
        );
        s += Circ.math(t, a5, 1330, 800, 'r²(4 − π)', 110, W.GREEN_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Tile.garden(740);
      // one hundred tiles come up on the wall, row by row; only the first ones have their gold yet
      const n = Math.floor(100 * K.ease.io(K.prog(t, e2, 1.6)));
      for (let i = 0; i < Math.max(1, n); i++)
        g += Tile.tile(530 + (i % 20) * 60, 300 + Math.floor(i / 20) * 60, 27, {
          gold: i < 3 ? Tile.GOLD : '#FFFFFF',
          sw: 2.5,
        });
      g += Circ.pill(t, e0 + 0.2, 960, 120, 'r²(4 − π)', 'dark', 68);
      void e1;
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 300, a: SW });
      const brush = (x, y) =>
        `<g transform="translate(${x},${y}) rotate(-24)"><rect x="-8" y="-20" width="16" height="96" rx="7" fill="#8A5F3C" stroke="#0A1A30" stroke-width="4"/><rect x="-24" y="-46" width="48" height="28" fill="#C9D3DF" stroke="#0A1A30" stroke-width="4"/><path d="M -24 -46 q 6 -44 24 -52 q 18 8 24 52 Z" fill="${Tile.GOLD}" stroke="#0A1A30" stroke-width="4"/></g>`;
      g += kid('ahmed', 960, [
        [0, P('stand', 'happy', 10)],
        [e3, P('celebrate', 'excited', 0)],
        [e5, P('stand', 'surprised', -20)],
      ]);
      g += kid('noha', 700, [
        [0, P('stand', 'happy', 25)],
        [e4, P('stand', 'smug', 25)],
        [e5, P('present', 'laughing', 40)],
      ]);
      g += kid('talia', 1220, [
        [0, P('stand', 'happy', -25)],
        [e5, P('stand', 'laughing', -25)],
      ]);
      if (t > e5) g += `<g opacity="${Circ.p(t, e5).toFixed(3)}">${brush(835, 770)}</g>`;
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
