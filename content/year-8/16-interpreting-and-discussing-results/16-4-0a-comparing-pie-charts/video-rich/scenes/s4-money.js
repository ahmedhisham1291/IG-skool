// Scene 4: what changed? Mohamed's money, last year 240 pounds, this year 360. Saves: 60 to 120 degrees
// (doubled), 40 to 120 pounds (tripled). Food: a smaller sector, the same 120 pounds.
(() => {
  const W = Work;
  const { P, by, g, frac, ink } = St;
  const NAMES = ['saves', 'food', 'games'];
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tL = S.said('Last year he'),
        tT = S.said('This year he'),
        tTwo = S.said('The two pie'),
        tSv = S.said('First the money'),
        a60 = S.said('Last year sixty'),
        a120 = S.said('This year one'),
        dbl = S.said('The proportion'),
        tBut = S.said('But what'),
        x6 = S.said('Sixty degrees'),
        o6 = S.said('One sixth of'),
        r40 = S.said('is forty'),
        x3 = S.said('One hundred and twenty degrees is'),
        o3 = S.said('One third of', x3),
        r120 = S.said('is one hundred and twenty pounds'),
        tri = S.said('So the money'),
        tFo = S.said('Now food'),
        h1 = S.said('Last year half'),
        h3 = S.said('This year only'),
        sm = S.said('The sector is'),
        less = S.said('So does he'),
        o2 = S.said('Half of two'),
        r2 = S.said('is one hundred and twenty', o2),
        o33 = S.said('One third of', o2),
        r33 = S.said('is one hundred and twenty', o33),
        same = S.said('It is exactly'),
        aSm = S.said('A smaller sector'),
        eat = S.said('So he still');
      let s = Board.board(t);
      const food = t >= tFo;
      const hot = food ? 1 : 0;
      const showHot = t > tSv;
      const row = (cy, c, title, total, a, aDeg) =>
        g(
          W.fadeIn(t, a),
          HUD.T(520, cy - 135, title, { size: 52, anchor: 'start' }) +
            HUD.T(820, cy - 135, total, { size: 52, anchor: 'start', fill: W.BRASS_D }) +
            g(
              W.fadeIn(t, tTwo),
              Pie.chart({
                cx: 260,
                cy,
                r: 190,
                angles: c.angles,
                draw: K.ease.io(K.prog(t, tTwo, 1)),
                text: (i) =>
                  showHot && i === hot && t > aDeg ? [NAMES[i], `${c.angles[i]}°`] : NAMES[i],
                pull: (i) => (showHot && i === hot ? 22 : 0),
                dim: (i) => showHot && i !== hot,
                size: 38,
              }),
            ),
        );
      s += row(250, D.last, 'Last year', '240 pounds', tL, food ? h1 : a60);
      s += row(700, D.now, 'This year', '360 pounds', tT, food ? h3 : a120);
      s += g(W.fadeIn(t, tT), `<path d="M 90 475 H 1240" stroke="${W.LINE}" stroke-width="5"/>`);
      const work = (y, n, d, of, res, a1, a2, a3, out) =>
        frac(t, a1, 560, y, n, d, { size: 72, out }) +
        ink(t, a2, 616, y + 2, `of ${of}`, { j: 1, size: 66, out }) +
        ink(t, a3, 864, y + 2, `= ${res} pounds`, { j: 1, size: 66, fill: W.GREEN_D, out });
      const off = tFo - 0.2;
      s += work(280, 1, 6, 240, 40, x6 + 0.8, o6, r40, off);
      s += work(730, 1, 3, 360, 120, x3 + 1.2, o3, r120, off);
      s += work(280, 1, 2, 240, 120, h1 + 0.4, o2, r2, null);
      s += work(730, 1, 3, 360, 120, h3 + 0.9, o33, r33, null);
      const pill = (a, out, y, txt, tone, size = 52) =>
        HUD.timedPill(t, 1560, y, txt, a, { tone, size, out });
      s += pill(tSv, off, 110, 'the money he saves', 'dark', 52);
      s += pill(dbl, off, 250, 'proportion: × 2', 'brass', 60);
      s += pill(tBut, tri - 0.1, 390, 'and the money?', 'plain', 52);
      s += pill(tri, off, 390, 'money: × 3', 'green', 66);
      s += pill(tFo, null, 110, 'food', 'dark', 60);
      s += pill(sm, null, 250, 'the sector is smaller', 'brass', 52);
      s += pill(less, same - 0.1, 390, 'less money?', 'plain', 52);
      s += pill(same, null, 390, 'the same: 120 pounds', 'green', 48);
      s += pill(aSm, eat - 0.1, 520, 'smaller sector, same money', 'sky', 44);
      s += g(W.fadeIn(t, eat), Draw.pizza(1400, 640, 90, { cut: 1 }));
      s += Board.kid(
        t,
        'mohamed',
        by(t, [
          [0, P('stand', 'happy', -10)],
          [tri, P('cheer', 'happy', -10)],
          [tFo, P('think', 'thinking', -10)],
          [same, P('shrug', 'surprised', 0)],
          [eat, P('stand', 'smug', -10)],
        ]),
        { x: 1620, a: 0.4, h: 330 },
      );
      return s;
    },
  });
})();
