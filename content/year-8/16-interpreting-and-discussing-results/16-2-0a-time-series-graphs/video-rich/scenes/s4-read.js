// Scene 4: read it. The changes are -3, +1, -5, -3, -2 hours; the steepest piece is week 3 to week 4.
// Over all six weeks the line goes down: that is the trend, and the phone stays.
(() => {
  const W = Work;
  const { P, H, by, g } = St;
  const G = Graphs.noha;
  const pts = D.hours.map((v, i) => [i + 1, v]);
  const CH = D.steps(D.hours).map((v) => (v > 0 ? `+${v}` : `−${-v}`));
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tWhich = S.said('Which week'),
        tEach = S.said('Look at each'),
        at = [
          S.said('down three'),
          S.said('Then up one'),
          S.said('Then down five'),
          S.said('Then down three'),
          S.said('Then down two'),
        ],
        tMost = S.said('The biggest change'),
        tFrom = S.said('from week three'),
        tSt = S.said('It is the steepest'),
        tMean = S.said('Steep means'),
        tBack = S.said('Now stand back'),
        tUp = S.said('There is one'),
        tBut = S.said('But over all'),
        tTr = S.said('This is called'),
        tIs = S.said('The trend is how'),
        tD = S.said("Noha's trend"),
        tSo = S.said('So her screen'),
        tStay = S.said('The phone stays');
      let s = Board.board(t);
      let a = G.ys(1) + G.xs(1) + G.across(1) + G.up(1);
      a += HUD.pill(760, 82, 'Noha’s screen time', 1, { ...HUD.tones.dark, size: 56 });
      const dim = 1 - 0.55 * W.fadeIn(t, tBut);
      for (let i = 0; i < 5; i++) {
        const hot = (t > tMost && t < tBack && i === 2) || (t > tUp && t < tBut && i === 1);
        a += g(dim, G.seg(pts[i], pts[i + 1], 1, hot ? W.BRASS : W.SKY_D, hot ? 18 : 9));
        a += g(
          W.fadeIn(t, at[i], 0.3) * (1 - W.fadeIn(t, tBack - 0.1)),
          HUD.T(G.X(i + 1.5) + 34, (G.Y(D.hours[i]) + G.Y(D.hours[i + 1])) / 2 - 34, CH[i], {
            size: t > tMost && i === 2 ? 84 : 60,
            fill: i === 1 ? W.RED_D : t > tMost && i === 2 ? W.BRASS_D : W.GREEN_D,
          }),
        );
      }
      pts.forEach((p) => {
        a += g(dim, G.dot(p, 1));
      });
      // the wide arrow of the whole journey
      const u = K.ease.io(K.prog(t, tBut + 0.3, 2));
      if (u > 0) {
        const x0 = G.X(1),
          y0 = G.Y(23.6),
          x1 = G.X(6) + 40,
          y1 = G.Y(11.6);
        const x = K.lerp(x0, x1, u),
          y = K.lerp(y0, y1, u),
          r = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
        a += `<path d="M ${x0} ${y0} L ${x.toFixed(1)} ${y.toFixed(1)}" stroke="${W.GREEN_D}" stroke-width="26" stroke-linecap="round" opacity="0.9"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})"><path d="M -10 -44 L 62 0 L -10 44 Z" fill="${W.GREEN_D}"/></g>`;
      }
      s += a;
      const pill = (a_, out, y, txt, tone, size = 50) =>
        HUD.timedPill(t, 1610, y, txt, a_, { tone, size, out });
      s += pill(tWhich, tMost - 0.1, 190, 'Which changed most?', 'dark', 44);
      s += pill(tEach, tMost - 0.1, 310, 'each piece', 'brass', 50);
      s += pill(tMost, tBack - 0.1, 190, 'biggest: down 5', 'dark', 54);
      s += pill(tFrom, tBack - 0.1, 310, 'week 3 to week 4', 'brass', 50);
      s += pill(tSt, tBack - 0.1, 430, 'the steepest piece', 'sky', 48);
      s += pill(tMean, tBack - 0.1, 550, 'steep = big change', 'sky', 46);
      s += pill(tBack, tTr - 0.1, 190, 'the whole line', 'dark', 54);
      s += pill(tUp, tBut - 0.1, 310, 'one small step up', 'red', 48);
      s += pill(tBut, tTr - 0.1, 310, 'it goes down', 'green', 54);
      s += pill(tTr, null, 190, 'The trend', 'dark', 66);
      s += pill(tIs, tD - 0.1, 320, 'the whole time', 'brass', 52);
      s += pill(tD, null, 320, 'down', 'green', 66);
      s += pill(tStay, null, 440, 'The phone stays!', 'green', 52);
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('stand', 'happy', -15)],
          [tWhich, P('think', 'thinking', -20)],
          [tMost, P('point', 'happy', -20)],
          [tBack, P('think', 'thinking', -20)],
          [tD, P('stand', 'happy', -10)],
          [tStay, H('phone', 'happy', -10)],
        ]),
        { x: 1690, a: 0.4, h: 300 },
      );
      return s;
    },
  });
})();
