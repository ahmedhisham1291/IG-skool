// Scene 5, the light year: seconds in a year, times the speed of light, 9.5 x 10^15 m; four of them.
(() => {
  const W = Work;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const a0 = S.said('the light year.'),
        a1 = S.said('A light year is'),
        a2 = S.said('It is how far'),
        b0 = S.said('Light travels about'),
        b1 = S.said('There are sixty'),
        b2 = S.said('sixty minutes'),
        b3 = S.said('twenty-four hours'),
        b4 = S.said('and about three'),
        b5 = S.said('Multiply them'),
        b6 = S.said('That is about'),
        c0 = S.said('Now multiply by'),
        c1 = S.said('One light year is'),
        c2 = S.said('So a star'),
        c3 = S.said('is about three point eight');
      let s = Board.board(t, { label: 'The light year' });
      // a ray of light that crosses the sky for one year
      s += `<rect x="80" y="110" width="1760" height="170" rx="22" fill="#17324F"/>${Un.stars([
        [140, 150, 4],
        [520, 250, 4],
        [900, 140, 5],
        [1300, 250, 4],
        [1620, 140, 4],
      ])}${Un.earth(180, 195, 50)}`;
      const u = K.ease.io(K.prog(t, a2, 2.6));
      if (u > 0)
        s += `<path d="M 250 195 H ${(250 + 1370 * u).toFixed(1)}" stroke="#FCE7B0" stroke-width="12" stroke-linecap="round"/><circle cx="${(250 + 1370 * u).toFixed(1)}" cy="195" r="18" fill="#FFF6DD"/>`;
      s += Circ.math(t, a2 + 2.4, 935, 170, '1 year of light', 44, '#FCE7B0', { anchor: 'middle' });
      s += Circ.pill(t, a0, 960, 350, '1 light year (ly)', 'dark', 56, a1);
      s += Circ.pill(t, a1, 960, 350, 'a distance, not a time', 'brass', 56, b0);
      s += Circ.math(t, b0, 110, 380, 'speed: 300 000 000 m in 1 second', 60, W.SKY_D);
      const chain = [
        [b1, '60'],
        [b2, ' × 60'],
        [b3, ' × 24'],
        [b4, ' × 365'],
      ];
      let x = 110;
      for (const [at, text] of chain) {
        s += Un.m(t, at, x, 500, text, 72);
        x += HUD.tw(text.replace(/ /g, '\u00a0'), 72);
      }
      const names = ['s', 'min', 'hours', 'days'];
      let nx = 110;
      chain.forEach(([at, text], i) => {
        const w = HUD.tw(text.replace(/ /g, '\u00a0'), 72);
        const lead = i ? HUD.tw('\u00a0×\u00a0', 72) : 0;
        s += St.ink(t, at, nx + (w + lead) / 2, 548, names[i], {
          size: 34,
          fill: W.INK2,
          anchor: 'middle',
        });
        nx += w;
      });
      s += Circ.math(t, b5, x + 30, 500, `= ${D.year.s}`, 72);
      s += Circ.math(t, b6, x + 30, 580, '≈ 31.5 million s', 56, W.BRASS_D);
      s += Un.m(t, c0, 110, 690, '31.5 million × 300 000 000', 62);
      s += Un.m(t, c1, 110, 800, `1 ly ≈ ${D.year.m} × 10^{15} m`, 80, W.GREEN_D);
      s += Un.m(t, c2, 1060, 690, '4 ly: multiply by 4', 62);
      s += Un.m(t, c3, 1060, 800, `4 ly ≈ ${D.year.four} × 10^{16} m`, 80, W.GREEN_D);
      return s;
    },
  });
})();
