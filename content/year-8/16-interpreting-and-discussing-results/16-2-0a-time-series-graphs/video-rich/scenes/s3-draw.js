// Scene 3: draw it on paper. The axes, then six points one at a time (across to the week, up to the
// hours), then the straight lines with a ruler, the labels and the title.
(() => {
  const W = Work;
  const { H, P, by, g } = St;
  const G = Graphs.noha;
  const pts = D.hours.map((v, i) => [i + 1, v]);
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tBot = S.said('First the line'),
        tTime = S.said('Time always'),
        tW = S.said('Week one two'),
        tSame = S.said('The same space'),
        tUp = S.said('Next the line'),
        tNum = S.said('This is the number'),
        tBig = S.said('The biggest number'),
        tFive = S.said('so we go up'),
        tPl = S.said('Now the points'),
        tAc = S.said('Go across'),
        tGo = S.said('Go up to twenty-eight'),
        tJust = S.said('That is just'),
        tPut = S.said('Put a point'),
        at = [
          tPut,
          S.said('Week two twenty-five'),
          S.said('Week three twenty-six'),
          S.said('Week four twenty-one'),
          S.said('Week five eighteen'),
          S.said('And week six'),
        ],
        tEx = S.said('Exactly on'),
        tAb = S.said('Just above'),
        tJoin = S.said('Now join'),
        tRule = S.said('Use a ruler'),
        tLab = S.said('Last the labels'),
        tLx = S.said('Across it is'),
        tLy = S.said('Up it is'),
        tTi = S.said('And give it');
      let s = Board.board(t);
      let a = G.ys(W.fadeIn(t, tFive), W.fadeIn(t, tLy));
      a += G.across(K.ease.io(K.prog(t, tBot, 1.2))) + G.up(K.ease.io(K.prog(t, tUp, 1.1)));
      a += G.xs(W.fadeIn(t, tW), W.fadeIn(t, tLx));
      // equal spaces between the weeks
      const gap = W.fadeIn(t, tSame) * (1 - W.fadeIn(t, tUp - 0.2));
      for (let i = 1; i < 6; i++)
        a += g(
          gap,
          `<path d="M ${G.X(i) + 12} ${G.y - 34} H ${G.X(i + 1) - 12}" stroke="${W.BRASS}" stroke-width="10" stroke-linecap="round"/>`,
        );
      // the guide: across, then up
      const g1 = 1 - W.fadeIn(t, at[1] - 0.1);
      const u1 = K.ease.io(K.prog(t, tAc, 0.9)),
        u2 = K.ease.io(K.prog(t, tGo, 1));
      a += g(
        t > tAc ? g1 : 0,
        `<path d="M ${G.x} ${G.y} H ${K.lerp(G.x, G.X(1), u1)}" stroke="${W.BRASS}" stroke-width="13" stroke-linecap="round"/>` +
          (u2 > 0
            ? `<path d="M ${G.X(1)} ${G.y} V ${K.lerp(G.y, G.Y(28), u2)}" stroke="${W.BRASS}" stroke-width="13" stroke-linecap="round"/>`
            : ''),
      );
      pts.forEach((p, i) => {
        if (!i) return;
        const k = W.fadeIn(t, at[i]) * (1 - W.fadeIn(t, (at[i + 1] ?? tJoin) - 0.1));
        a += g(
          k,
          `<path d="M ${G.X(p[0])} ${G.y} V ${G.Y(p[1])} H ${G.x}" fill="none" stroke="${W.BRASS_D}" stroke-width="5" stroke-dasharray="14 10"/>`,
        );
      });
      const u = K.prog(t, tJoin + 0.4, tLab - tJoin - 1) * 5;
      for (let i = 0; i < 5; i++) a += G.seg(pts[i], pts[i + 1], K.clamp(u - i), W.SKY_D, 9);
      const j = Math.min(4, Math.floor(u));
      a += g(
        W.fadeIn(t, tJoin + 0.1) * (1 - W.fadeIn(t, tLab - 0.4)),
        Draw.ruler(G.X(j + 1), G.Y(D.hours[j]), G.X(j + 2), G.Y(D.hours[j + 1])),
      );
      pts.forEach((p, i) => {
        const k = K.pop(t, at[i] + (i ? 0.7 : 0.1), 0.4);
        a += G.dot(p, k);
        a += g(
          k * (1 - W.fadeIn(t, tJoin - 0.1)),
          HUD.T(G.X(p[0]) + (i ? 0 : 52), G.Y(p[1]) - (i ? 34 : 26), String(p[1]), {
            size: 48,
            fill: W.SKY_D,
          }),
        );
      });
      s += a;
      s += HUD.timedPill(t, 760, 82, 'Noha’s screen time', tTi, { tone: 'dark', size: 56 });
      const PX = 1610;
      const pill = (a_, out, y, txt, tone, size = 50) =>
        HUD.timedPill(t, PX, y, txt, a_, { tone, size, out });
      s += pill(tTime, tUp - 0.1, 200, 'time goes across', 'dark', 50);
      s += pill(tSame, tUp - 0.1, 320, 'equal spaces', 'brass', 50);
      s += pill(tNum, tPl - 0.1, 200, 'hours go up', 'dark', 54);
      s += pill(tBig, tPl - 0.1, 320, 'biggest: 28', 'sky', 52);
      s += pill(tFive, tPl - 0.1, 440, '0 to 30, in fives', 'brass', 50);
      s += pill(tPl, tJoin - 0.1, 200, 'Plot the points', 'dark', 54);
      s += pill(tJust, at[1] - 0.1, 320, '28: just under 30', 'sky', 46);
      s += pill(tEx, at[2] - 0.1, 320, '25: on the line', 'sky', 48);
      s += pill(tAb, at[3] - 0.1, 320, '26: just above 25', 'sky', 46);
      s += pill(tJoin, tLab - 0.1, 200, 'Join, in order', 'dark', 54);
      s += pill(tRule, tLab - 0.1, 320, 'use a ruler', 'brass', 52);
      s += pill(tLab, null, 200, 'Labels and title', 'dark', 52);
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('stand', 'happy', -15)],
          [tBot, H('pencil', 'determined', -20)],
          [tTi, P('cheer', 'happy', -15)],
        ]),
        { x: 1690, a: 0.4, h: 320 },
      );
      return s;
    },
  });
})();
