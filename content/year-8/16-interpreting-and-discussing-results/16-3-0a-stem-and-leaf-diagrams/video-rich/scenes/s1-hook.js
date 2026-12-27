// Scene 1, hook: football trials. Ahmed promises fifty kicks and does seven. Talia writes twelve cards,
// and the wind blows them over the grass.
(() => {
  const W = Work;
  const { P, H, by, g } = St;
  // Where each card lands: x, y and how it is turned.
  const SPOT = [
    [230, 700, -18],
    [520, 820, 12],
    [760, 690, -8],
    [1010, 850, 22],
    [1230, 720, -25],
    [1480, 830, 9],
    [1720, 700, -14],
    [380, 560, 26],
    [900, 550, 16],
    [1340, 560, -20],
    [1600, 560, 30],
    [160, 860, 8],
  ];
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tTest = S.said('There is one'),
        tHow = S.said('How many times'),
        tSays = S.said('Ahmed says'),
        tFifty = S.said('I will do'),
        tSeven = S.said('He does'),
        tTalia = S.said('Talia writes'),
        tTw = S.said('Twelve players'),
        tWind = S.said('Then the wind'),
        tAll = S.said('The cards are'),
        tBest = S.said('Who was best'),
        tMid = S.said('Who was in'),
        t7 = S.said('And where does'),
        tNeed = S.said('We need the'),
        tToday = S.said('Today we tidy');
      let s = Board.board(t);
      s += `<rect x="42" y="26" width="1836" height="520" fill="#E8F2FA"/>` + Draw.pitch(520);
      const early = 1 - W.fadeIn(t, tTalia - 0.1);
      s += HUD.timedPill(t, 960, 110, 'Football trials', 0.8, {
        tone: 'dark',
        size: 72,
        out: tHow - 0.1,
      });
      s += HUD.timedPill(t, 820, 110, 'How many kicks in the air?', tHow, {
        tone: 'dark',
        size: 60,
        out: tSeven - 0.1,
      });
      // the ball in the air, over Ahmed's foot
      const kicking = t > tSeven && t < tSeven + 1.7;
      const n = kicking
        ? Math.min(7, 1 + Math.floor((t - tSeven) / 0.23))
        : t >= tSeven + 1.7
          ? 7
          : 0;
      const ph = kicking ? ((t - tSeven) % 0.23) / 0.23 : 0;
      s += g(
        early,
        Draw.ball(
          760,
          kicking ? 800 - 190 * 4 * ph * (1 - ph) : 850,
          1,
          t * 160 * (kicking ? 1 : 0),
        ),
      );
      s += g(
        early * (n ? 1 : 0),
        HUD.T(960, 300, String(n), { size: 230, fill: n === 7 ? W.RED_D : W.INK }),
      );
      s += HUD.bubble(t, tFifty, 'Easy! 50!', 860, 330, 660, 480, { size: 66, out: tSeven - 0.1 });
      // the twelve cards: a tidy row, then the wind
      D.kicks.forEach((v, i) => {
        const a = tTalia + 0.3 + i * 0.17,
          k = K.pop(t, a, 0.3);
        if (k <= 0) return;
        const u = K.ease.io(K.prog(t, tWind + 0.1 + (i % 5) * 0.12, 1.6));
        const x0 = 190 + (i % 6) * 190,
          y0 = 190 + Math.floor(i / 6) * 160,
          [x1, y1, r] = SPOT[i];
        s += Draw.card(
          K.lerp(x0, x1, u),
          K.lerp(y0, y1, u) - 160 * Math.sin(Math.PI * u),
          0.95 * k,
          v,
          r * u + 360 * Math.sin(Math.PI * u) * (i % 2 ? 0.5 : -0.5),
        );
      });
      const w = W.fadeIn(t, tWind) * (1 - W.fadeIn(t, tAll + 0.6));
      s += g(
        w,
        [0, 1, 2]
          .map(
            (i) =>
              `<path d="M ${-400 + (((t - tWind) * 900 + i * 420) % 2000)} ${210 + i * 130} q 120 -60 240 0 t 240 0 q 90 -40 60 -80 q -40 -30 -60 10" fill="none" stroke="#8FB4D3" stroke-width="12" stroke-linecap="round"/>`,
          )
          .join(''),
      );
      const pill = (a, out, x, y, txt, tone, size = 58) =>
        HUD.timedPill(t, x, y, txt, a, { tone, size, out });
      s += pill(tTw, tWind - 0.1, 1590, 130, '12 players, 12 cards', 'brass', 54);
      s += pill(tBest, tNeed - 0.1, 480, 130, 'Who was best?', 'dark');
      s += pill(tMid, tNeed - 0.1, 960, 240, 'Who is in the middle?', 'dark');
      s += pill(t7, tNeed - 0.1, 1450, 130, 'Where does 7 come?', 'red', 54);
      s += pill(tNeed, tToday - 0.1, 960, 130, 'in order, and none lost', 'brass', 64);
      s += pill(tToday, null, 960, 130, 'Today: tidy them up, on a wall', 'green', 64);
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('stand', 'happy', 10)],
          [tSays, P('stand', 'proud', 15)],
          [tSeven, P('stand', 'determined', 20)],
          [tSeven + 1.7, P('shrug', 'puzzled', 0)],
        ]),
        { x: 600, a: tTest - 0.6, out: tTalia - 0.1, h: 430, y: 900 },
      );
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, H('clipboard', 'determined', -15)],
          [tWind, P('stand', 'surprised', -15)],
        ]),
        { x: 1560, a: tTalia, out: tAll, h: 420, y: 900 },
      );
      return s;
    },
  });
})();
