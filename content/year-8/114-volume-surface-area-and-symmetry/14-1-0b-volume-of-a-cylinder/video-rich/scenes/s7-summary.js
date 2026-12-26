// Scene 7, summary: the same circle all the way up, V = pi r squared h, halve the diameter, one unit;
// then the kitchen again: Noha opens the tin, and only crumbs are left.
(() => {
  const W = Work;
  const { P, by } = St;
  const { tin: Q } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tC = S.said('A cylinder is'),
        tA = S.said('Find the area'),
        tH = S.said('Then multiply'),
        tD = S.said('If you have'),
        tU = S.said('Put every'),
        tR = S.said('Remember'),
        tN = S.said('Noha opens'),
        tE = S.said('But now'),
        tL = S.said('Next time');
      const SW = tN - 0.2;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' }) + Tin.split;
        const u = 52,
          x = 460,
          y = 850;
        const n = t > tR + 1.6 ? Math.floor((t - tR - 1.6) / 0.14) : t > tR ? 0 : -1;
        const sweep = t > tC && t < tA ? Math.floor((t - tC) / 0.35) : -1;
        s += Tin.stack(x, y, Q.r * u, u, Q.h, {
          lit: (i) => i <= n || i === sweep || (t > tA && t < tD && i === Q.h - 1),
        });
        const L = Tin.lines(t, 950);
        s += L(tC, 170, 'the same circle, all the way up', 58);
        s += Tin.formula(t, tA, 950, 220, 860, 'V = πr²h', 118);
        s += L(tA + 0.6, 500, 'πr²: one biscuit', 66, W.BRASS_D);
        s += L(tH, 590, 'h: how many biscuits', 66, W.SKY_D);
        s += L(tD, 710, '✓  diameter? halve it first', 58, W.GREEN_D);
        s += L(tU, 795, '✓  one unit for every length', 58, W.GREEN_D);
        s += L(tU + 1.8, 880, '✓  round at the end', 58, W.GREEN_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      const x = 960,
        y = 830,
        u = 46;
      let g = Tin.kitchen(740);
      const T = Tin.tin(x, y, Q.r * u, Q.h * u);
      g +=
        `<ellipse cx="${x}" cy="${y + 34}" rx="250" ry="52" fill="#0A1A30" opacity="0.2"/>` +
        T.back;
      const r = W3.rng(9);
      for (let i = 0; i < 16; i++)
        g += `<circle cx="${x - 130 + r() * 260}" cy="${y + 4 + r() * 30}" r="${4 + r() * 6}" fill="#C98F4E" stroke="#7A4A1E" stroke-width="2"/>`;
      g += T.front;
      g += Tin.pill(t, tN + 1.2, x, 120, `✓  ${Q.volume} cm³`, 'green', 72, tE);
      g += Tin.pill(t, tE + 0.8, x, 120, `now: 0 cm³`, 'red', 72, tL);
      g += Tin.pill(t, tL, x, 120, 'Next time: wrap the tin', 'dark', 72);
      const kid = (id, kx, list) => Board.kid(t, id, by(t, list), { x: kx, y: 942, h: 400, a: SW });
      g += kid('noha', 1560, [
        [0, P('point', 'explaining', -35)],
        [tE, P('handsOnHips', 'surprised', -35)],
        [tL, P('stand', 'happy', -10)],
      ]);
      g += kid('ahmed', 340, [
        [0, P('stand', 'happy', 25)],
        [tE, P('oops', 'oops', 20)],
        [tL, P('stand', 'laughing', 15)],
      ]);
      // crumbs round Ahmed's feet
      for (let i = 0; i < 9; i++)
        g += `<circle cx="${430 + r() * 150}" cy="${900 + r() * 34}" r="${4 + r() * 5}" fill="#EBC07F" stroke="#7A4A1E" stroke-width="2"/>`;
      return s + Tin.grp(k, g);
    },
  });
})();
