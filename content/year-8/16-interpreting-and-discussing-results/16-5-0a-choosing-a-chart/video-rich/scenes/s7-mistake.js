// Scene 7, the common mistake: a line that joins names. Halfway between chess and drama there is
// nothing. A line is for change over time; the question needs a bar chart.
(() => {
  const W = Work;
  const C = Charts;
  const { P, H, by, ink, g } = St;
  const O = {
    x: 190,
    y: 800,
    w: 1080,
    h: 560,
    max: 20,
    step: 5,
    a: D.a,
    b: D.b,
    names: D.clubs,
    up: 'Votes',
  };
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tDot = S.said('He puts a dot'),
        tJoin = S.said('and joins'),
        tCl = S.said('It looks clever'),
        tPoint = S.said('Then Rehab'),
        tWhat = S.said('What is halfway'),
        tHalf = S.said('Half a chess'),
        tNob = S.said('Nobody knows'),
        tNoth = S.said('There is nothing'),
        tLine = S.said('A line is'),
        tTime = S.said('changes over time'),
        tOrder = S.said('Clubs are not'),
        tSo = S.said('So the line'),
        tFork = S.said('It is the fork'),
        tQ = S.said('The question was'),
        tTool = S.said('The tool is'),
        tOne = S.said('One bar for'),
        tMuch = S.said('Much better');
      let s = Board.board(t, { label: t < tQ ? 'Hussein’s chart' : 'Put it right' });
      const pts = D.total.map((v, i) => {
        const p = C.spot(O, i);
        return [p.cx, p.y(v)];
      });
      const bars = W.fadeIn(t, tTool);
      let a = C.frame(O) + C.axes(O);
      a += D.clubs.map((c, i) => HUD.T(C.spot(O, i).cx, O.y + 54, c, { size: 46 })).join('');
      a += g(
        bars,
        C.bars({ ...O, names: null }, { grow: (i) => K.ease.io(K.prog(t, tTool + i * 0.25, 0.8)) }),
      );
      const line = 1 - W.fadeIn(t, tTool - 0.2, 0.4);
      const u = K.prog(t, tJoin + 0.1, 1.5) * 3;
      let d = `M ${pts[0].map((v) => v.toFixed(1)).join(' ')}`;
      for (let i = 0; i < 3; i++) {
        const k = K.clamp(u - i);
        if (k > 0)
          d += ` L ${K.lerp(pts[i][0], pts[i + 1][0], k).toFixed(1)} ${K.lerp(pts[i][1], pts[i + 1][1], k).toFixed(1)}`;
      }
      a += g(
        line,
        `<path d="${d}" fill="none" stroke="${W.RED_D}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>` +
          pts
            .map(([x, y], i) =>
              g(
                W.fadeIn(t, tDot + 0.3 + i * 0.3),
                `<circle cx="${x}" cy="${y}" r="17" fill="${W.INK}"/>`,
              ),
            )
            .join(''),
      );
      const [mx, my] = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2];
      a += g(
        W.fadeIn(t, tPoint) * line,
        `<circle cx="${mx}" cy="${my}" r="44" fill="none" stroke="${W.RED_D}" stroke-width="9"/>` +
          `<path d="M ${mx} ${my + 50} V ${O.y}" stroke="${W.RED_D}" stroke-width="5" stroke-dasharray="14 10"/>` +
          HUD.T(mx, my - 68, '?', { size: 100, fill: W.RED_D }),
      );
      s += a;
      const PX = 1575;
      const pill = (at, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at, { tone, size, out });
      s += pill(tCl, tWhat - 0.1, 260, 'It looks clever', 'sky', 58);
      s += pill(tWhat, tLine - 0.1, 240, 'Between chess and drama?', 'dark', 41);
      s += pill(tHalf, tLine - 0.1, 350, 'half a chess club?', 'red', 54);
      s += pill(tNoth, tLine - 0.1, 460, 'There is nothing there', 'red', 50);
      s += pill(tLine, tFork - 0.1, 240, 'A line', 'dark', 64);
      s += pill(tTime, tFork - 0.1, 350, 'change over time', 'green', 56);
      s += pill(tOrder, tFork - 0.1, 460, 'clubs: no time order', 'red', 52);
      s += g(
        W.fadeIn(t, tFork) * (1 - W.fadeIn(t, tQ - 0.1, 0.4)),
        Draw.soup(PX, 520, 0.85, t) + Draw.fork(PX + 50, 260, 0.62, 160),
      );
      s += pill(tQ, null, 240, 'Which got the most votes?', 'dark', 41);
      s += pill(tTool, null, 350, 'a bar chart', 'green', 66);
      s += pill(tOne, null, 460, '1 bar each, with gaps', 'brass', 50);
      s += g(
        W.fadeIn(t, tMuch) * bars,
        pts
          .map(([x, y], i) => HUD.T(x, y - 22, String(D.total[i]), { size: 62, fill: W.SKY_D }))
          .join(''),
      );
      s += Board.kid(
        t,
        'hussein',
        by(t, [
          [0, H('pencil', 'proud', -15)],
          [tNob, P('shrug', 'oops', -15)],
          [tQ, P('thumbsUp', 'happy', -15)],
        ]),
        { x: 1470, a: 0.4, h: 250 },
      );
      s += Board.kid(
        t,
        'rehab',
        by(t, [
          [0, P('point', 'thinking', -20)],
          [tQ, P('point', 'happy', -20)],
        ]),
        {
          x: 1730,
          a: tPoint,
          h: 250,
        },
      );
      return s;
    },
  });
})();
