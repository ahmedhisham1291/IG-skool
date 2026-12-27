// Scene 4: between the points. Tea at 0, 5, 10, 15, 20 minutes: 90, 70, 58, 50, 46 degrees, falling by
// 20, 12, 8, 4. Half way between 5 and 10 minutes the line is at about 64 degrees.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const G = Graphs.tea,
    C = Graphs.COL;
  const T = D.tea.map((v, i) => [D.mins[i], v]);
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tHot = S.said('It is much too'),
        tMeas = S.said('So he measures'),
        at = ['Ninety degrees', 'Then seventy', 'Fifty-eight', 'Fifty Forty-six', 'Forty-six'].map(
          (p) => S.said(p),
        ),
        tLook = S.said('Look at the shape'),
        f = ['twenty then twelve', 'twelve then eight', 'eight then four', 'four So'].map((p) =>
          S.said(p),
        ),
        tTr = S.said('So this is the'),
        tBut = S.said('but by less'),
        tQ = S.said('How hot was'),
        tNob = S.said('Nobody measured'),
        tEst = S.said('But we can estimate'),
        tHalf = S.said('Seven and a half is'),
        tGo = S.said('Go up to the line'),
        tAc = S.said('Then go across'),
        t64 = S.said('About sixty-four'),
        tChk = S.said("Let's check"),
        tMid = S.said('Half way between seventy'),
        tAb = S.said('We say about'),
        tReal = S.said('because the real');
      let s = Board.board(t);
      const intro = 1 - W.fadeIn(t, tMeas - 0.1);
      s += g(
        intro,
        Draw.tea(960, 860, 2, t) +
          HUD.timedPill(t, 1380, 380, 'much too hot!', tHot, { tone: 'red', size: 66 }),
      );
      const k = W.fadeIn(t, tMeas);
      let a = Graphs.axes(G);
      // the dashed reading: up from 7.5, then across to 64
      const u1 = K.ease.io(K.prog(t, tGo, 0.9)),
        u2 = K.ease.io(K.prog(t, tAc, 0.9));
      if (u1 > 0)
        a += `<path d="M ${G.X(7.5)} ${G.y} V ${K.lerp(G.y, G.Y(64), u1).toFixed(1)}" stroke="${W.GREEN_D}" stroke-width="7" stroke-dasharray="16 11"/>`;
      if (u2 > 0)
        a += `<path d="M ${G.X(7.5)} ${G.Y(64)} H ${K.lerp(G.X(7.5), G.x, u2).toFixed(1)}" stroke="${W.GREEN_D}" stroke-width="7" stroke-dasharray="16 11"/>`;
      a += Graphs.series(t, G, T, { at, tj: tLook, d: 1, col: C.tea });
      const FALL = D.steps(D.tea);
      FALL.forEach((v, i) => {
        a += g(
          W.fadeIn(t, f[i], 0.3) * (1 - W.fadeIn(t, tQ - 0.1)),
          HUD.T(
            G.X((T[i][0] + T[i + 1][0]) / 2) + 44,
            (G.Y(T[i][1]) + G.Y(T[i + 1][1])) / 2 - 26,
            `−${-v}`,
            { size: 80 - i * 10, fill: W.RED_D },
          ),
        );
      });
      a += at
        .map((x, i) =>
          g(
            W.fadeIn(t, x + 0.1) * (i === 1 || i === 2 ? 1 : 1 - W.fadeIn(t, tQ - 0.1)),
            HUD.T(
              G.X(T[i][0]) + [46, 50, 0, 0, 0][i],
              G.Y(T[i][1]) + [-18, -18, 62, 62, 62][i],
              `${T[i][1]}°`,
              {
                size: 46,
                fill: C.tea,
              },
            ),
          ),
        )
        .join('');
      a += g(W.fadeIn(t, tQ), HUD.T(G.X(7.5), G.y + 54, '7.5', { size: 44, fill: W.GREEN_D }));
      a += `<circle cx="${G.X(7.5)}" cy="${G.Y(64)}" r="${(17 * K.pop(t, tGo + 0.8, 0.3)).toFixed(1)}" fill="#FFFFFF" stroke="${W.GREEN_D}" stroke-width="7"/>`;
      s += g(k, a);
      const pill = (a_, out, y, txt, tone, size = 50) =>
        HUD.timedPill(t, 1590, y, txt, a_, { tone, size, out });
      s += pill(tMeas, tLook - 0.1, 180, 'every 5 minutes', 'dark', 52);
      s += pill(tLook, tTr - 0.1, 180, 'cooler all the time', 'dark', 48);
      s += pill(tTr, tQ - 0.1, 180, 'the trend: down', 'dark', 54);
      s += pill(tBut, tQ - 0.1, 300, 'by less each time', 'brass', 52);
      s += pill(tQ, tChk - 0.1, 180, 'After 7.5 minutes?', 'dark', 50);
      s += pill(tNob, tEst - 0.1, 300, 'nobody measured it', 'red', 46);
      s += pill(tEst, tChk - 0.1, 300, 'estimate!', 'green', 56);
      s += pill(tHalf, tChk - 0.1, 420, 'half way: 5 to 10', 'sky', 48);
      s += pill(t64, tChk - 0.1, 540, 'about 64 °C', 'green', 58);
      s += pill(tChk, null, 180, 'Check', 'dark', 56);
      s += pill(tMid, null, 300, '(70 + 58) ÷ 2 = 64', 'sky', 48);
      s += pill(tAb, null, 420, 'say “about”', 'green', 56);
      s += pill(tReal, null, 540, 'real tea is a curve', 'brass', 46);
      s += Board.kid(
        t,
        'mahmoud',
        by(t, [
          [0, P('stand', 'surprised', -15)],
          [tMeas, P('point', 'happy', -20)],
          [tQ, P('think', 'thinking', -20)],
          [tEst, P('point', 'happy', -20)],
          [tAb, P('explain', 'happy', -15)],
        ]),
        { x: 1690, a: 0.4, h: 290 },
      );
      return s;
    },
  });
})();
