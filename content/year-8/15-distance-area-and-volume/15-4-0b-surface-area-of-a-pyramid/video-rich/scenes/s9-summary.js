// Scene 9, summary: open it, letters, the height on the face, the same faces, the base. Then the museum
// is open, and the stick comes out: 20 cm, and nobody needed it.
(() => {
  const W = Work;
  const { P, by } = St;
  const { gold: G } = D;
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const a0 = S.said('Open the pyramid'),
        a1 = S.said('Give every'),
        a2 = S.said('For a triangle'),
        a3 = S.said('See which'),
        a4 = S.said('and do not forget'),
        a5 = S.said('Remember'),
        e0 = S.said('The museum is open'),
        e1 = S.said('Someone asks'),
        e2 = S.said('A stick'),
        e3 = S.said('Twenty centimetres'),
        e4 = S.said('and we did not');
      const SW = e0 - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        const F = Wrap.frame(130, 800, 17),
          N = { x: 460, y: 490, u: 9.6 };
        const k = K.ease.io(K.prog(t, a0, 1.6));
        const on = (n) => (n === 'A' ? Pyr.p(t, a4, e0) : Pyr.p(t, a3, a4));
        s += Pyr.draw(F, G, N, k, { on });
        const Q = Pyr.faces(F, G, N, 1);
        s += ['A', 'B', 'C', 'D', 'E']
          .map((n, i) =>
            Wrap.letter(t, a1 + i * 0.2, Q, n, n, {
              r: 36,
              dx: n === 'B' ? -44 : 0,
              dy: n === 'B' ? -30 : 0,
            }),
          )
          .join('');
        const c = [N.x, N.y + (G.b / 2) * N.u];
        s += Pyr.dash(t, a2, c, [c[0], c[1] + G.f * N.u]);
        s += Pyr.rows(
          t,
          930,
          170,
          [
            [a0, '1.  open it: sketch the net', 62],
            [a1, '2.  a letter for every face', 62],
            [a2, '3.  the height on the face', 62, W.SKY_D],
            [a3, '4.  which faces are the same?', 62],
            [a4, '5.  add, with the base', 62],
          ],
          112,
        );
        s += St.ink(t, a5, 930, 800, 'On the face, not inside.', Wrap.J(80, W.RED_D));
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Pyr.museum(560) + Wrap.table(560);
      const F = Wrap.frame(560, 850, 18);
      // a rope in front, the shine on the gold, and the stick that rises from the point
      const [px, py] = F.P(G.b / 2, G.up, G.b / 2);
      const up = K.ease.io(K.prog(t, e2, 0.8));
      if (up > 0)
        g += `<rect x="${px - 9}" y="${py - 200 * up}" width="18" height="${220 * up}" rx="6" fill="#8A5F3C" stroke="${Wrap.OUT}" stroke-width="4"/>`;
      g += Pyr.solid(F, G);
      for (const [x, y, z] of [
        [985, 500, 0],
        [830, 700, 0.8],
        [1130, 640, 1.6],
      ]) {
        const r = 16 + 14 * Math.abs(Math.sin(t * 1.6 + z));
        g += `<path d="M ${x} ${(y - r).toFixed(1)} L ${x + 5} ${y - 5} L ${(x + r).toFixed(1)} ${y} L ${x + 5} ${y + 5} L ${x} ${(y + r).toFixed(1)} L ${x - 5} ${y + 5} L ${(x - r).toFixed(1)} ${y} L ${x - 5} ${y - 5} Z" fill="#FFFFFF"/>`;
      }
      g += HUD.timedPill(t, 960, 130, 'The museum is open', e0 + 0.2, {
        size: 62,
        tone: 'dark',
        out: e1 - 0.5,
      });
      g += HUD.timedPill(t, 960, 130, 'What is inside?', e1, {
        size: 62,
        tone: 'plain',
        out: e2 - 0.5,
      });
      g += Wrap.pill(t, e3, px + 170, py - 100, `${G.up} cm`, 'plain', 56);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 250, a: SW });
      g += kid('mahmoud', 260, [
        [0, P('present', 'proud', 25)],
        [e1, P('think', 'thinking', 20)],
        [e4, P('stand', 'laughing', 25)],
      ]);
      g += kid('aya', 460, [
        [0, P('stand', 'happy', 25)],
        [e2, P('stand', 'surprised', 25)],
        [e4, P('shrug', 'laughing', 20)],
      ]);
      g += kid('noha', 1620, [
        [0, P('stand', 'happy', -25)],
        [e2, P('point', 'smug', -40)],
        [e4, P('stand', 'laughing', -25)],
      ]);
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
