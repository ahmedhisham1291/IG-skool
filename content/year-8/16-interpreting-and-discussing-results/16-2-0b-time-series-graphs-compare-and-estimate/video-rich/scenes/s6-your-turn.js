// Scene 6, your turn [3 marks]: two bean plants, sunny 2, 6, 12, 18, 26 cm and dark 4, 8, 11, 13, 14 cm.
// (A) taller for the first time in week 3; (B) half way between weeks 4 and 5 about 22 cm; (C) no.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const G = Graphs.beans,
    C = Graphs.COL;
  const A = D.sun.map((v, i) => [i + 1, v]),
    B = D.dark.map((v, i) => [i + 1, v]);
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tSun = S.said('One is at'),
        tDark = S.said('One is in'),
        tMeas = S.said('She measures'),
        q = [S.said('Part A'), S.said('Part B'), S.said('Part C')],
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready'),
        r = [S.said('Part A', tReady), S.said('Part B', tReady), S.said('Part C', tReady)],
        t2 = S.said('In week two', tReady),
        t3 = S.said('In week three', tReady),
        tA = S.said('So the answer', tReady),
        t18 = S.said('Week four is', tReady),
        t26 = S.said('Week five is', tReady),
        tH = S.said('Half way is', tReady),
        tB = S.said('About twenty-two', tReady),
        tNo = S.said('No Week', tReady),
        tFar = S.said('Week ten is', tReady),
        tSlow = S.said('The plant may', tReady),
        tCat = S.said('Or the cat', tReady);
      let s = Board.board(t);
      const intro = 1 - W.fadeIn(t, tMeas - 0.1);
      s += g(
        intro,
        HUD.timedPill(t, 960, 110, 'Your turn', 0.8, { tone: 'dark', size: 76 }) +
          g(
            W.fadeIn(t, tSun),
            Draw.win(330, 260, true) +
              Draw.plant(510, 890, 1.5, 230) +
              HUD.timedPill(t, 900, 560, 'sunny window', tSun, { tone: 'brass', size: 52 }),
          ) +
          g(
            W.fadeIn(t, tDark),
            Draw.win(1230, 260, false) +
              Draw.plant(1410, 890, 1.5, 110) +
              HUD.timedPill(t, 960, 700, 'dark corner', tDark, { tone: 'sky', size: 52 }),
          ),
      );
      let a = '';
      const mark = (k, x) =>
        g(
          k,
          `<rect x="${G.X(x) - 50}" y="${G.y - G.h}" width="100" height="${G.h + 70}" rx="20" fill="#FBF4E6" stroke="${W.BRASS}" stroke-width="5"/>`,
        );
      a += mark(W.fadeIn(t, t2) * (1 - W.fadeIn(t, t3 - 0.1)), 2);
      a += mark(W.fadeIn(t, t3) * (1 - W.fadeIn(t, r[1] - 0.1)), 3);
      a += Graphs.axes(G);
      const b = W.fadeIn(t, tH) * (1 - W.fadeIn(t, r[2] - 0.1));
      a += g(
        b,
        `<path d="M ${G.X(4.5)} ${G.y} V ${G.Y(22)} H ${G.x}" fill="none" stroke="${W.GREEN_D}" stroke-width="7" stroke-dasharray="16 11"/>`,
      );
      a += Graphs.series(t, G, B, { col: C.dark }) + Graphs.series(t, G, A, { col: C.sun });
      a += g(
        b,
        `<circle cx="${G.X(4.5)}" cy="${G.Y(22)}" r="17" fill="#FFFFFF" stroke="${W.GREEN_D}" stroke-width="7"/>`,
      );
      const num = (k, x, v, dx, dy, col) =>
        g(k, HUD.T(G.X(x) + dx, G.Y(v) + dy, String(v), { size: 52, fill: col }));
      const kA = 1 - W.fadeIn(t, r[1] - 0.1),
        kB = 1 - W.fadeIn(t, r[2] - 0.1);
      a += num(W.fadeIn(t, t2 + 0.8) * (1 - W.fadeIn(t, t3 - 0.1)), 2, 6, 0, 62, '#8A6A24');
      a += num(
        W.fadeIn(t, S.said('and the dark', tReady)) * (1 - W.fadeIn(t, t3 - 0.1)),
        2,
        8,
        0,
        -34,
        C.dark,
      );
      a +=
        num(W.fadeIn(t, t3 + 0.7) * kA, 3, 12, 0, -34, '#8A6A24') +
        num(W.fadeIn(t, S.said('and eleven', tReady)) * kA, 3, 11, 0, 62, C.dark);
      a +=
        num(W.fadeIn(t, t18) * kB, 4, 18, -48, -22, '#8A6A24') +
        num(W.fadeIn(t, t26) * kB, 5, 26, -48, -22, '#8A6A24');
      a +=
        Graphs.key(1, 240, 82, C.sun, 'Sunny window') +
        Graphs.key(1, 750, 82, C.dark, 'Dark corner');
      s += g(W.fadeIn(t, tMeas), a);
      const TXT = [
        ['In which week was the sunny', 'plant taller for the first time?'],
        ['Estimate the sunny plant half', 'way between weeks 4 and 5.'],
        ['In week 10 it will be exactly', '50 cm. Can Aya know that?'],
      ];
      const ANS = ['week 3', 'about 22 cm', 'no'],
        AT = [tA, tB, tNo];
      TXT.forEach((l, i) => {
        const y = 60 + i * 285,
          on = t > r[i] && t < (r[i + 1] ?? 99);
        s += g(
          W.fadeIn(t, q[i]),
          `<rect x="1180" y="${y}" width="670" height="262" rx="24" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS_D : W.LINE}" stroke-width="5"/>` +
            HUD.T(1228, y + 72, 'ABC'[i], { size: 62, fill: W.BRASS_D }) +
            HUD.T(1826, y + 62, '[1]', {
              size: 34,
              fam: 'Inter',
              weight: 500,
              fill: W.INK2,
              anchor: 'end',
            }) +
            l
              .map((x, j) =>
                HUD.T(1268, y + 68 + j * 50, x, {
                  size: 34,
                  fam: 'Inter',
                  weight: 500,
                  anchor: 'start',
                }),
              )
              .join('') +
            HUD.timedPill(t, i === 2 ? 1290 : 1515, y + 200, ANS[i], AT[i], {
              tone: i === 2 ? 'red' : 'green',
              size: 50,
            }),
        );
      });
      s += HUD.timedPill(t, 1600, 830, 'far after the last point', tFar, {
        tone: 'brass',
        size: 38,
        out: tSlow - 0.1,
      });
      s += HUD.timedPill(t, 1600, 830, 'it may grow more slowly', tSlow, {
        tone: 'brass',
        size: 38,
        out: tCat - 0.1,
      });
      s += HUD.timedPill(t, 1600, 830, 'or the cat may eat it', tCat, { tone: 'red', size: 42 });
      s += g(W.fadeIn(t, tCat), Draw.plant(890, 780, 0.9, 60) + Draw.cat(700, 780, 0.95, t));
      s += `<g transform="translate(900 700) scale(0.56)">${HUD.pauseCard(t, tPause + 0.5, tReady - tPause - 1.1, 0, 0)}</g>`;
      s += Board.kid(t, 'noha', by(t, [[0, P('wave', 'happy', 0)]]), {
        x: 960,
        a: 0.6,
        out: tSun - 0.2,
        h: 420,
      });
      return s;
    },
  });
})();
