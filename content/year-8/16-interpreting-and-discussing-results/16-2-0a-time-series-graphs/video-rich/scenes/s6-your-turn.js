// Scene 6, your turn [3 marks]: cups of hot chocolate 12, 15, 30, 34, 14. (A) Tuesday 30 cups; (B) the
// biggest rise is Monday to Tuesday, 15; (C) the biggest change is Wednesday to Thursday, down 20.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const G = Graphs.cups;
  const pts = D.cups.map((v, i) => [i + 1, v]);
  const CH = D.steps(D.cups).map((v) => (v > 0 ? `+${v}` : `−${-v}`));
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tCup = S.said('The school shop'),
        tG = S.said('This graph'),
        q = [S.said('Part A'), S.said('Part B'), S.said('Part C')],
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready'),
        r = [S.said('Part A', tReady), S.said('Part B', tReady), S.said('Part C', tReady)],
        tFind = S.said('Find Tuesday', tReady),
        tGo = S.said('Go up to', tReady),
        t30 = S.said('Thirty cups', tReady),
        ch = [
          S.said('up three', tReady),
          S.said('up fifteen', tReady),
          S.said('up four', tReady),
          S.said('That is down', tReady),
        ],
        tB = S.said('So the answer', tReady),
        tForget = S.said('Do not forget', tReady),
        tMore = S.said('Twenty is more', tReady),
        tC = S.said('So it changed', tReady),
        tFall = S.said('A big fall', tReady);
      let s = Board.board(t);
      s += g(
        W.fadeIn(t, 0.6) * (1 - W.fadeIn(t, tG - 0.1)),
        Draw.cup(960, 860, 2, t) +
          HUD.timedPill(t, 960, 150, 'Your turn', 0.8, { tone: 'dark', size: 84 }) +
          HUD.timedPill(t, 1500, 420, 'the school shop', tCup, { tone: 'brass', size: 58 }),
      );
      let a = G.ys(1) + G.xs(1) + G.across(1) + G.up(1);
      a += HUD.T(G.x + G.w / 2, 90, 'Cups of hot chocolate sold', { size: 52 });
      const ua = W.fadeIn(t, tFind) * (1 - W.fadeIn(t, r[1] - 0.1));
      const up = K.ease.io(K.prog(t, tGo, 0.8)),
        ac = K.ease.io(K.prog(t, tGo + 0.9, 0.8));
      a += g(
        ua,
        `<circle cx="${G.X(3)}" cy="${G.y + 36}" r="46" fill="none" stroke="${W.BRASS}" stroke-width="8"/>` +
          (up > 0
            ? `<path d="M ${G.X(3)} ${G.y} V ${K.lerp(G.y, G.Y(30), up)}" stroke="${W.BRASS}" stroke-width="12" stroke-linecap="round"/>`
            : '') +
          (ac > 0
            ? `<path d="M ${G.X(3)} ${G.Y(30)} H ${K.lerp(G.X(3), G.x, ac)}" stroke="${W.BRASS}" stroke-width="12" stroke-linecap="round"/>`
            : ''),
      );
      for (let i = 0; i < 4; i++) {
        const hot = (t > tB && t < r[2] && i === 1) || (t > tForget && i === 3);
        a += G.seg(pts[i], pts[i + 1], 1, hot ? W.BRASS : W.SKY_D, hot ? 18 : 9);
        a += g(
          W.fadeIn(t, ch[i], 0.3),
          HUD.T(
            G.X(i + 1.5) + [0, -72, -10, 80][i],
            (G.Y(D.cups[i]) + G.Y(D.cups[i + 1])) / 2 - [40, 10, 44, 10][i],
            CH[i],
            { size: 64, fill: i === 3 ? W.RED_D : W.GREEN_D },
          ),
        );
      }
      pts.forEach((p) => {
        a += G.dot(p, 1);
      });
      s += g(W.fadeIn(t, tG), a);
      const TXT = [
        ['How many cups on', 'Tuesday?'],
        ['Between which two days', 'did it go up the most?'],
        ['Between which two days did', 'it change most, up or down?'],
      ];
      const ANS = ['30 cups', 'Monday to Tuesday', 'Wednesday to Thursday'];
      const AT = [t30, tB, tC];
      TXT.forEach((l, i) => {
        const y = 60 + i * 285,
          on = t > r[i] && t < (r[i + 1] ?? 99);
        s += g(
          W.fadeIn(t, q[i]),
          `<rect x="1180" y="${y}" width="670" height="262" rx="24" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS_D : W.LINE}" stroke-width="5"/>` +
            HUD.T(1228, y + 72, 'ABC'[i], { size: 62, fill: W.BRASS_D }) +
            HUD.T(1826, y + 62, '[1]', {
              size: 36,
              fam: 'Inter',
              weight: 500,
              fill: W.INK2,
              anchor: 'end',
            }) +
            l
              .map((x, j) =>
                HUD.T(1268, y + 68 + j * 50, x, {
                  size: 35,
                  fam: 'Inter',
                  weight: 500,
                  anchor: 'start',
                }),
              )
              .join('') +
            HUD.timedPill(t, 1515, y + 200, ANS[i], AT[i], { tone: 'green', size: 50 }),
        );
      });
      s += HUD.timedPill(t, 1515, 60 + 570 + 200, '20 is more than 15', tMore, {
        tone: 'brass',
        size: 48,
        out: tC - 0.1,
      });
      s += HUD.timedPill(t, 640, 800 - 90, 'a big fall is a big change too', tFall, {
        tone: 'brass',
        size: 50,
      });
      s += `<g transform="translate(800 655) scale(0.62)">${HUD.pauseCard(t, tPause + 0.5, tReady - tPause - 1.1, 0, 0)}</g>`;
      s += Board.kid(t, 'aya', by(t, [[0, P('wave', 'happy', 15)]]), {
        x: 420,
        a: 0.6,
        out: tG - 0.2,
        h: 420,
      });
      return s;
    },
  });
})();
