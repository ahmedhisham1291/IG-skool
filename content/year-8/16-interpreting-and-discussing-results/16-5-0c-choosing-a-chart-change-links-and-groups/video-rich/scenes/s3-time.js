// Scene 3, slide one: when did the bean plant grow the fastest? Time along the bottom, the points
// joined; the steepest piece is from week 3 to week 4, 5 cm. A time series graph shows change.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const G = Plot({
    x: 230,
    y: 770,
    w: 1010,
    h: 600,
    x0: 0,
    x1: 5.4,
    y0: 0,
    y1: 18,
    xt: [1, 2, 3, 4, 5],
    yt: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18],
    across: 'Week',
    up: 'Height (cm)',
  });
  const pts = D.bean.map((v, i) => [i + 1, v]);
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tQ = S.said('When did it grow'),
        tOrd = S.said('The weeks come'),
        tBot = S.said('So put time'),
        tUp = S.said('The height goes'),
        tPl = S.said('Now plot'),
        at = [
          'one two centimetres',
          'two five Week',
          'three nine Week',
          'four fourteen',
          'five sixteen',
        ].map((p) => S.said(p, tPl)),
        tJoin = S.said('Join the points'),
        tBec = S.said('because the plant'),
        tLook = S.said('Now look at'),
        tWhich = S.said('Which one is'),
        tFrom = S.said('From week three'),
        t5 = S.said('It grew five'),
        tFast = S.said('That is the fastest'),
        tThis = S.said('This is a time'),
        tJob = S.said('Its job is'),
        tHere = S.said('And here a line'),
        tHalf = S.said('Halfway between');
      let s = Board.board(t);
      s += HUD.timedPill(t, 730, 90, '1. When did it grow the fastest?', tQ, {
        tone: 'dark',
        size: 56,
      });
      let a = G.ys(W.fadeIn(t, tUp)) + G.across(K.ease.io(K.prog(t, tBot, 1)));
      a += G.xs(W.fadeIn(t, tBot + 0.7)) + G.up(K.ease.io(K.prog(t, tUp, 0.9)));
      pts.forEach((p, i) => {
        const k = W.fadeIn(t, at[i]) * (1 - W.fadeIn(t, at[i + 1] ?? tJoin));
        a += g(
          k,
          `<path d="M ${G.X(p[0])} 770 V ${G.Y(p[1])} H 230" fill="none" stroke="${W.BRASS_D}" stroke-width="5" stroke-dasharray="14 10"/>`,
        );
      });
      const steep = t > tFrom;
      for (let i = 0; i < 4; i++) {
        const u = K.clamp(K.prog(t, tJoin + 0.1, 2) * 4 - i);
        const hot = steep && i === 2;
        a += G.seg(pts[i], pts[i + 1], u, hot ? W.BRASS : W.SKY_D, hot ? 16 : 8);
        a += g(
          W.fadeIn(t, tLook + 0.4 + i * 0.3) * (1 - W.fadeIn(t, tThis)),
          HUD.T(
            (G.X(i + 1) + G.X(i + 2)) / 2 - 44,
            (G.Y(D.bean[i]) + G.Y(D.bean[i + 1])) / 2 - 22,
            `+${D.grew[i]}`,
            { size: hot ? 72 : 50, fill: hot ? W.BRASS_D : W.INK2 },
          ),
        );
      }
      pts.forEach((p, i) => {
        a += G.dot(p, K.pop(t, at[i] + 0.5, 0.4));
      });
      const half = W.fadeIn(t, tHalf);
      a += g(
        half,
        `<path d="M ${G.X(2.5)} 770 V ${G.Y(7)}" stroke="${W.GREEN_D}" stroke-width="6" stroke-dasharray="14 10"/>` +
          HUD.T(G.X(2.5) - 40, G.Y(9), 'a real day', { size: 48, fill: W.GREEN_D, anchor: 'end' }),
      );
      s += a;
      const PX = 1570;
      const pill = (at_, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at_, { tone, size, out });
      const note = (at_, out, y, txt) =>
        ink(t, at_, PX, y, txt, { size: 46, anchor: 'middle', fill: W.INK2, out });
      s += pill(tOrd, tPl - 0.1, 240, 'the weeks have an order', 'sky', 46);
      s += pill(tBot, tPl - 0.1, 360, 'time: along the bottom', 'brass', 48);
      s += pill(tUp, tPl - 0.1, 480, 'height: up the side', 'brass', 50);
      s += pill(tPl, tJoin - 0.1, 240, 'Plot the points', 'dark', 60);
      s += D.bean
        .map((v, i) =>
          ink(t, at[i], PX, 360 + i * 62, `week ${i + 1}: ${v} cm`, {
            j: 1,
            size: 48,
            anchor: 'middle',
            out: tJoin - 0.1,
          }),
        )
        .join('');
      s += pill(tJoin, tLook - 0.1, 240, 'Join the points', 'dark', 60);
      s += note(tBec, tLook - 0.1, 360, 'it kept on growing');
      s += note(tBec + 0.4, tLook - 0.1, 420, 'in between');
      s += pill(tWhich, tFrom - 0.1, 240, 'the steepest line?', 'dark', 54);
      s += pill(tFrom, tThis - 0.1, 240, 'week 3 to week 4', 'brass', 58);
      s += pill(t5, tThis - 0.1, 370, '14 − 9 = 5 cm', 'sky', 60);
      s += pill(tFast, tThis - 0.1, 500, 'the fastest!', 'green', 60);
      s += pill(tThis, null, 240, 'Time series graph', 'dark', 60);
      s += pill(tJob, null, 370, 'change over time', 'brass', 58);
      s += pill(tHere, null, 490, 'here, a line is right', 'green', 50);
      s += Board.kid(
        t,
        'rehab',
        by(t, [
          [0, P('think', 'thinking', -20)],
          [tPl, H('pencil', 'determined', -20)],
          [tFast, P('cheer', 'happy', -20)],
          [tThis, P('point', 'happy', -20)],
        ]),
        { x: 1760, a: 0.6, h: 250 },
      );
      return s;
    },
  });
})();
