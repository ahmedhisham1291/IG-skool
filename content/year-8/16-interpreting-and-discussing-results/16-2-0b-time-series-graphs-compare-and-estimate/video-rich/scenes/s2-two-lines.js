// Scene 2: juice 50, 46, 40, 30, 24, 16 and hot chocolate 10, 14, 20, 30, 38, 44 on one graph, with a
// key. In week 4 the lines meet: both are 30.
(() => {
  const W = Work;
  const { P, H, by, g } = St;
  const G = Graphs.drinks,
    C = Graphs.COL;
  const J = D.juice.map((v, i) => [i + 1, v]),
    H2 = D.choc.map((v, i) => [i + 1, v]);
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const aj = [
          'fifty cups',
          'Then forty-six',
          'Forty Thirty',
          'Thirty Twenty-four',
          'Twenty-four',
          'And sixteen',
        ].map((p) => S.said(p)),
        tj = S.said('Join the points'),
        tNow = S.said('Now the hot'),
        ac = [
          'Ten cups',
          'Fourteen',
          'Twenty Thirty',
          'Thirty Thirty-eight',
          'Thirty-eight',
          'Forty-four',
        ].map((p) => S.said(p, tNow)),
        tjc = S.said('Join these'),
        tWhich = S.said('But which'),
        tKey = S.said('We need a key'),
        tBlue = S.said('blue is juice'),
        tBrown = S.said('brown is hot'),
        tCmp = S.said('Now compare'),
        t1 = S.said('In week one'),
        t6 = S.said('In week six'),
        t4 = S.said('And in week four'),
        t30 = S.said('Both are thirty'),
        tSame = S.said('So in week four'),
        tCold = S.said('When it gets cold'),
        tDn = S.said('juice goes down'),
        tUp = S.said('and hot chocolate goes');
      let s = Board.board(t);
      let a = '';
      const mark = (k, x) =>
        g(
          k,
          `<rect x="${G.X(x) - 52}" y="${G.y - G.h - 10}" width="104" height="${G.h + 80}" rx="20" fill="#FBF4E6" stroke="${W.BRASS}" stroke-width="5"/>`,
        );
      a += mark(W.fadeIn(t, t1) * (1 - W.fadeIn(t, t6 - 0.1)), 1);
      a += mark(W.fadeIn(t, t6) * (1 - W.fadeIn(t, t4 - 0.1)), 6);
      a += Graphs.axes(G);
      a += Graphs.series(t, G, J, { at: aj, tj, col: C.juice });
      a += Graphs.series(t, G, H2, { at: ac, tj: tjc, col: C.choc });
      const num = (list, pts, col, dy, end) =>
        list
          .map((at, i) =>
            g(
              W.fadeIn(t, at + 0.1) * (1 - W.fadeIn(t, end)),
              HUD.T(G.X(pts[i][0]) + 6, G.Y(pts[i][1]) + dy, String(pts[i][1]), {
                size: 44,
                fill: col,
              }),
            ),
          )
          .join('');
      a += num(aj, J, C.juice, -32, tNow - 0.1);
      a += num(ac, H2, C.choc, 58, tWhich - 0.1);
      const meet = W.fadeIn(t, t4 + 0.4) * (1 - W.fadeIn(t, tCold - 0.1));
      a += g(
        meet,
        `<circle cx="${G.X(4)}" cy="${G.Y(30)}" r="44" fill="none" stroke="${W.GREEN_D}" stroke-width="9"/>` +
          g(
            W.fadeIn(t, t30),
            `<path d="M ${G.x} ${G.Y(30)} H ${G.X(4) - 44} M ${G.X(4)} ${G.Y(30) + 44} V ${G.y}" stroke="${W.GREEN_D}" stroke-width="6" stroke-dasharray="14 10"/>`,
          ),
      );
      a += Graphs.arrow(
        K.ease.io(K.prog(t, tDn, 0.9)),
        G.X(4.2),
        G.Y(23),
        G.X(5.8),
        G.Y(10),
        C.juice,
      );
      a += Graphs.arrow(
        K.ease.io(K.prog(t, tUp, 0.9)),
        G.X(4.5),
        G.Y(34) - 78,
        G.X(6) - 10,
        G.Y(44) - 66,
        C.choc,
      );
      s += a;
      const PX = 1610;
      const pill = (a_, out, y, txt, tone, size = 50) =>
        HUD.timedPill(t, PX, y, txt, a_, { tone, size, out });
      s += pill(aj[0] - 0.8, tNow - 0.1, 200, 'Juice', 'sky', 60);
      s += pill(tj, tNow - 0.1, 320, 'join the points', 'brass', 50);
      s += pill(tNow, tWhich - 0.1, 200, 'Hot chocolate', 'brass', 56);
      s += pill(ac[0] - 0.4, tWhich - 0.1, 320, 'on the same graph', 'sky', 46);
      s += pill(tWhich, tKey - 0.1, 200, 'Which is which?', 'red', 52);
      s += g(
        W.fadeIn(t, tKey),
        `<rect x="1380" y="120" width="460" height="190" rx="22" fill="#FFFFFF" stroke="${W.INK}" stroke-width="4"/>`,
      );
      s += Graphs.key(W.fadeIn(t, tBlue), 1410, 180, C.juice, 'Juice');
      s += Graphs.key(W.fadeIn(t, tBrown), 1410, 255, C.choc, 'Hot chocolate');
      s += pill(tCmp, tCold - 0.1, 385, 'Compare', 'dark', 54);
      s += pill(t1, t6 - 0.1, 495, 'week 1: more juice', 'sky', 46);
      s += pill(t6, t4 - 0.1, 495, 'week 6: more chocolate', 'brass', 40);
      s += pill(t4, tCold - 0.1, 495, 'week 4: they meet', 'green', 46);
      s += pill(t30, tCold - 0.1, 595, 'both 30: the same', 'green', 46);
      s += pill(tCold, null, 400, 'it gets cold:', 'dark', 50);
      s += pill(tDn, null, 510, 'juice goes down', 'sky', 50);
      s += pill(tUp, null, 615, 'chocolate goes up', 'brass', 48);
      s += Board.kid(
        t,
        'aya',
        by(t, [
          [0, H('pencil', 'determined', -20)],
          [tWhich, P('shrug', 'puzzled', -15)],
          [tKey, P('point', 'happy', -20)],
          [tCold, P('stand', 'happy', -15)],
        ]),
        { x: 1700, a: 0.4, h: 260 },
      );
      return s;
    },
  });
})();
