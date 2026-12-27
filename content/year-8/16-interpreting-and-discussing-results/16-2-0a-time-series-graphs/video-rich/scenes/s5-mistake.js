// Scene 5, the common mistake: the highest point is not the biggest rise. The cat's page went 20, 60,
// 130, 150, 160: up 40, 70, 20, 10. The last month has the most followers and the smallest rise.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const G = Graphs.cat;
  const pts = D.cat.map((v, i) => [i + 1, v]);
  const UP = D.steps(D.cat);
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tCat = S.said('The school cat'),
        tCount = S.said('Aya counts'),
        at = [
          S.said('Twenty Sixty'),
          S.said('Sixty One'),
          S.said('One hundred and thirty'),
          S.said('One hundred and fifty'),
          S.said('One hundred and sixty'),
        ],
        tQ = S.said('In which month'),
        tM = S.said('Mahmoud points'),
        tLast = S.said('The last month'),
        tR = S.said('Is he right'),
        tCh = S.said("Let's check"),
        up = [
          S.said('is up forty'),
          S.said('is up seventy'),
          S.said('Then up twenty'),
          S.said('Then up only'),
        ],
        tBig = S.said('The biggest rise'),
        tFrom = S.said('from month two'),
        tHas = S.said('The last month has'),
        tBut = S.said('But it has'),
        tHi = S.said('So the highest'),
        tSt = S.said('The steepest line'),
        tC = S.said('The cat does');
      let s = Board.board(t, { label: t < tCat ? 'A common mistake' : '' });
      s += g(
        W.fadeIn(t, tCat) * (1 - W.fadeIn(t, tCount - 0.1)),
        Draw.cat(720, 840, 1.9, t) +
          Draw.phone(
            1240,
            500,
            1.6,
            Draw.cat(0, 50, 0.42, t) +
              HUD.T(0, -112, 'School cat', { size: 32 }) +
              HUD.T(0, 112, 'followers', { size: 30, fam: 'Inter', weight: 500 }),
          ),
      );
      const k = W.fadeIn(t, tCount) * (1 - W.fadeIn(t, tC - 0.2));
      let a = G.ys(1) + G.xs(1) + G.across(1) + G.up(1);
      for (let i = 0; i < 4; i++) {
        const u = K.ease.io(K.prog(t, at[i + 1] + 0.3, 0.5));
        const hot = (t > tBig && t < tHas && i === 1) || (t > tSt && i === 1),
          low = t > tBut && t < tHi && i === 3;
        a += G.seg(
          pts[i],
          pts[i + 1],
          u,
          hot ? W.BRASS : low ? W.RED_D : W.SKY_D,
          hot || low ? 18 : 9,
        );
        a += g(
          W.fadeIn(t, up[i], 0.3),
          HUD.T(
            G.X(i + 1.5) - (i < 2 ? (hot ? 104 : 66) : 0),
            (G.Y(D.cat[i]) + G.Y(D.cat[i + 1])) / 2 - (i < 2 ? 14 : 44),
            `+${UP[i]}`,
            { size: hot ? 84 : 58, fill: hot ? W.BRASS_D : low ? W.RED_D : W.INK2 },
          ),
        );
      }
      pts.forEach((p, i) => {
        a += G.dot(p, K.pop(t, at[i] + 0.2, 0.4), i === 4 && t > tM ? '#C8504F' : W.SKY_D);
        a += g(
          W.fadeIn(t, at[i] + 0.2),
          HUD.T(
            G.X(p[0]) + [14, 40, 66, 40, 14][i],
            G.Y(p[1]) + [62, 54, 40, 58, 88][i],
            String(p[1]),
            { size: 46, fill: W.SKY_D },
          ),
        );
      });
      const ring =
        W.fadeIn(t, tM + 0.6) * (1 - W.fadeIn(t, tCh)) + W.fadeIn(t, tHas) * (1 - W.fadeIn(t, tSt));
      a += g(
        Math.min(1, ring),
        `<circle cx="${G.X(5)}" cy="${G.Y(160)}" r="38" fill="none" stroke="${W.RED_D}" stroke-width="8"/>`,
      );
      s += g(k, a);
      const pill = (a_, out, y, txt, tone, size = 50) =>
        HUD.timedPill(t, 1600, y, txt, a_, { tone, size, out });
      s += pill(tQ, tCh - 0.1, 160, 'Grew the most?', 'dark', 56);
      s += HUD.bubble(t, tLast, 'The last month!', 1590, 330, 1720, 590, {
        size: 52,
        out: tCh - 0.1,
      });
      s += pill(tCh, tBig - 0.1, 160, 'Check every step', 'dark', 54);
      s += pill(tBig, tHas - 0.1, 160, 'biggest rise: 70', 'brass', 56);
      s += pill(tFrom, tHas - 0.1, 285, 'month 2 to month 3', 'sky', 48);
      s += pill(tHas, tHi - 0.1, 160, 'last: the most, 160', 'sky', 50);
      s += pill(tBut, tHi - 0.1, 285, 'but the smallest rise', 'red', 46);
      s += pill(tHi, tC - 0.2, 160, 'highest: the most', 'red', 52);
      s += pill(tSt, tC - 0.2, 285, 'steepest:', 'brass', 52);
      s += pill(tSt + 0.5, tC - 0.2, 390, 'the biggest change', 'brass', 48);
      s += g(W.fadeIn(t, tC), Draw.cat(960, 850, 2.2, t));
      s += Board.kid(
        t,
        'aya',
        by(t, [
          [0, P('stand', 'happy', -15)],
          [tCh, P('point', 'happy', -20)],
          [tHas, P('explain', 'happy', -15)],
        ]),
        { x: 1500, a: tCat, h: 300, out: tC - 0.2 },
      );
      s += Board.kid(
        t,
        'mahmoud',
        by(t, [
          [0, P('point', 'proud', -20)],
          [tR, P('think', 'thinking', -20)],
          [tHas, P('stand', 'surprised', -20)],
          [tHi, P('stand', 'happy', -15)],
        ]),
        { x: 1740, a: tM, h: 300, out: tC - 0.2 },
      );
      return s;
    },
  });
})();
