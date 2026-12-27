// Scene 3: use the trend to decide. 25 juices are left and the trend is down (16 last week): probably
// enough. 40 packets of hot chocolate are left and the trend is up (44): probably not enough.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const G = Graphs.next,
    C = Graphs.COL;
  const J = D.juice.map((v, i) => [i + 1, v]),
    H2 = D.choc.map((v, i) => [i + 1, v]);
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const t25 = S.said('There are twenty-five'),
        tE1 = S.said('Is that enough'),
        tDown = S.said('The juice line'),
        t16 = S.said('he sold only'),
        tLess = S.said('Next week will'),
        tYes = S.said('So yes'),
        t40 = S.said('There are forty'),
        tE2 = S.said('Is that enough', t40),
        tUp = S.said('The trend is going'),
        t44 = S.said('he sold forty-four'),
        tMore = S.said('Next week will', t40),
        tNo = S.said('So no'),
        tBuy = S.said('Buy more'),
        tProb = S.said('Did you hear'),
        tHelp = S.said('A trend helps'),
        tNot = S.said('But it is not a'),
        tHot = S.said('One very hot');
      let s = Board.board(t);
      let a = Graphs.axes(G);
      const p1 = t < t40,
        end = tProb - 0.1;
      // week 7: nobody knows yet, so it is a dashed region, not a point
      const zone = (k, y0, y1, col) =>
        g(
          k,
          `<rect x="${G.X(6.7)}" y="${G.Y(y1)}" width="${G.X(7.3) - G.X(6.7)}" height="${G.Y(y0) - G.Y(y1)}" rx="14" fill="${col}" fill-opacity="0.16" stroke="${col}" stroke-width="5" stroke-dasharray="12 9"/>` +
            HUD.T(G.X(7), (G.Y(y0) + G.Y(y1)) / 2 + 20, '?', { size: 60, fill: col }),
        );
      a += zone(W.fadeIn(t, tLess) * (1 - W.fadeIn(t, tNot)), 3, 16, C.juice);
      a += zone(W.fadeIn(t, tMore) * (1 - W.fadeIn(t, tNot)), 44, 58, C.choc);
      a += g(p1 || t > tProb ? 1 : 0.3, Graphs.series(t, G, J, { col: C.juice }));
      a += g(!p1 || t < t25 ? 1 : 0.3, Graphs.series(t, G, H2, { col: C.choc }));
      a += g(
        W.fadeIn(t, t16) * (1 - W.fadeIn(t, t40 - 0.1)),
        `<circle cx="${G.X(6)}" cy="${G.Y(16)}" r="36" fill="none" stroke="${C.juice}" stroke-width="8"/>` +
          HUD.T(G.X(6), G.Y(16) + 84, '16', { size: 56, fill: C.juice }),
      );
      a += g(
        W.fadeIn(t, t44) * (1 - W.fadeIn(t, end)),
        `<circle cx="${G.X(6)}" cy="${G.Y(44)}" r="36" fill="none" stroke="${C.choc}" stroke-width="8"/>` +
          HUD.T(G.X(6), G.Y(44) - 54, '44', { size: 56, fill: C.choc }),
      );
      a += g(
        1 - W.fadeIn(t, t40 - 0.1),
        Graphs.arrow(K.ease.io(K.prog(t, tDown, 1)), G.X(1.4), G.Y(56), G.X(5.4), G.Y(32), C.juice),
      );
      a += g(
        1 - W.fadeIn(t, end),
        Graphs.arrow(K.ease.io(K.prog(t, tUp, 1)), G.X(1.2), G.Y(20), G.X(4.6), G.Y(47), C.choc),
      );
      s += a;
      s +=
        Graphs.key(1, 330, 82, C.juice, 'Juice') + Graphs.key(1, 640, 82, C.choc, 'Hot chocolate');
      // the shelf
      const k1 = W.fadeIn(t, t25) * (1 - W.fadeIn(t, t40 - 0.1)),
        k2 = W.fadeIn(t, t40) * (1 - W.fadeIn(t, end));
      let sh = '';
      for (let i = 0; i < D.left.juice; i++)
        sh += Draw.juice(1400 + (i % 9) * 50, 300 + Math.floor(i / 9) * 96, 0.5);
      s += g(k1, sh);
      sh = '';
      for (let i = 0; i < D.left.choc; i++)
        sh += Draw.packet(1400 + (i % 10) * 46, 262 + Math.floor(i / 10) * 72, 0.46);
      s += g(k2, sh);
      const pill = (a_, out, y, txt, tone, size = 50) =>
        HUD.timedPill(t, 1610, y, txt, a_, { tone, size, out });
      const o1 = t40 - 0.1;
      s += pill(t25, o1, 130, '25 juices left', 'sky', 56);
      s += pill(tE1, tLess - 0.1, 590, 'enough for week 7?', 'dark', 48);
      s += pill(tLess, tYes - 0.1, 590, 'probably less than 16', 'sky', 44);
      s += pill(tYes, o1, 590, 'yes, probably enough', 'green', 46);
      s += pill(t40, end, 130, '40 packets left', 'brass', 56);
      s += pill(tE2, tMore - 0.1, 590, 'enough for week 7?', 'dark', 48);
      s += pill(tMore, tNo - 0.1, 590, 'probably more than 44', 'brass', 44);
      s += pill(tNo, tBuy - 0.1, 590, 'no, probably not', 'red', 50);
      s += pill(tBuy, end, 590, 'Buy more!', 'red', 60);
      s += pill(tProb, null, 170, 'probably', 'dark', 78);
      s += pill(tHelp, null, 320, 'a trend helps you decide', 'green', 40);
      s += pill(tNot, null, 440, 'it is not a promise', 'red', 48);
      s += g(
        W.fadeIn(t, tHot),
        `<circle cx="1420" cy="590" r="52" fill="#F2C94C" stroke="#0A1A30" stroke-width="5"/>${[
          0, 1, 2, 3, 4, 5, 6, 7,
        ]
          .map((i) => {
            const m = (i * Math.PI) / 4 + t * 0.3;
            return `<path d="M ${(1420 + 68 * Math.cos(m)).toFixed(1)} ${(590 + 68 * Math.sin(m)).toFixed(1)} L ${(1420 + 90 * Math.cos(m)).toFixed(1)} ${(590 + 90 * Math.sin(m)).toFixed(1)}" stroke="#E8B33F" stroke-width="12" stroke-linecap="round"/>`;
          })
          .join('')}` + Draw.juice(1560, 660, 1),
      );
      s += Board.kid(
        t,
        t < t40 ? 'mahmoud' : 'noha',
        by(t, [
          [0, P('think', 'thinking', -20)],
          [tYes, P('stand', 'happy', -15)],
          [t40, P('think', 'thinking', -20)],
          [tBuy, P('point', 'happy', -20)],
          [tProb, P('stand', 'happy', -15)],
          [tHot, P('shrug', 'happy', -15)],
        ]),
        { x: 1740, a: 0.4, h: 260 },
      );
      return s;
    },
  });
})();
