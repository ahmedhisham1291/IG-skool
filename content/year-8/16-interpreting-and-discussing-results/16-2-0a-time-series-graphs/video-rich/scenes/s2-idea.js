// Scene 2, the idea: one hour is one block. Six towers of blocks in the order of the weeks, a ball on
// each tower, a string through the balls; the towers go away and a time series graph is left.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const X = (i) => 250 + i * 225,
    BASE = 850,
    BH = 22,
    BW = 130;
  const top = (v) => BASE - v * BH;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tOne = S.said('One hour is'),
        t1 = S.said('In week one'),
        tB = S.said('So we build'),
        at = [
          tB,
          S.said('Week two'),
          S.said('Week three'),
          S.said('Then twenty-one'),
          S.said('Then eighteen'),
          S.said('Then sixteen'),
        ],
        tOrd = S.said('The towers stand'),
        tCan = S.said('You cannot'),
        tBall = S.said('Now put a ball'),
        tStr = S.said('Tie a string'),
        tAway = S.said('And take the towers'),
        tBalls = S.said('The balls show'),
        tShow = S.said('The string shows'),
        tName = S.said('This picture'),
        tOver = S.said('It shows how something');
      let s = Board.board(t);
      // one block, large
      s += g(
        W.fadeIn(t, tOne) * (1 - W.fadeIn(t, tB - 0.2)),
        `<rect x="700" y="330" width="520" height="150" rx="14" fill="#BBD9F0" stroke="${W.INK}" stroke-width="6"/>` +
          HUD.T(960, 430, '1 hour', { size: 88 }) +
          HUD.timedPill(t, 960, 620, 'week 1: 28 hours', t1, { tone: 'sky', size: 64 }),
      );
      s += g(
        W.fadeIn(t, tB),
        `<path d="M 130 ${BASE} H 1500" stroke="${W.INK}" stroke-width="5"/>`,
      );
      const away = 1 - K.ease.io(K.prog(t, tAway + 0.3, 1.3));
      const swap = K.prog(t, tCan, 0.7) * (1 - K.prog(t, tBall - 0.7, 0.5));
      D.hours.forEach((v, i) => {
        const n = Math.round(v * K.ease.io(K.prog(t, at[i] + 0.1, i ? 1 : 2)));
        const wrong = i === 4 ? swap * Math.sin(t * 9) * 5 : 0;
        s += g(away, Draw.tower(X(i) + wrong, BASE, n, BW, BH));
        s += g(
          W.fadeIn(t, at[i] + 0.2),
          HUD.T(X(i), BASE + 58, `week ${i + 1}`, {
            size: 42,
            fam: 'Inter',
            weight: 500,
            fill: i === 4 && swap > 0.1 ? W.RED_D : W.INK,
          }),
        );
        s += g(
          W.fadeIn(t, at[i] + (i ? 0.8 : 1.8)),
          HUD.T(X(i), top(v) - 44, String(v), { size: 58, fill: W.SKY_D }),
        );
      });
      for (let i = 0; i < 5; i++) {
        const u = K.clamp(K.prog(t, tStr + 0.1, 1.8) * 5 - i);
        if (u > 0)
          s += `<path d="M ${X(i)} ${top(D.hours[i]) - 16} L ${K.lerp(X(i), X(i + 1), u).toFixed(1)} ${(K.lerp(top(D.hours[i]), top(D.hours[i + 1]), u) - 16).toFixed(1)}" stroke="${t > tShow && t < tName ? W.BRASS : W.SKY_D}" stroke-width="${t > tShow && t < tName ? 14 : 9}" stroke-linecap="round"/>`;
      }
      D.hours.forEach((v, i) => {
        const a = tBall + 0.3 + i * 0.3,
          k = K.prog(t, a, 0.45);
        if (k > 0) {
          const big = t > tBalls && t < tShow ? 24 : 18;
          s += `<circle cx="${X(i)}" cy="${(top(v) - 16 - 200 * (1 - K.ease.in(k))).toFixed(1)}" r="${big}" fill="#C8504F" stroke="${W.INK}" stroke-width="4"/>`;
        }
      });
      const pill = (a, out, y, txt, tone, size = 48) =>
        HUD.timedPill(t, 1645, y, txt, a, { tone, size, out });
      s += pill(tB, tOrd - 0.1, 200, '1 block = 1 hour', 'sky', 44);
      s += pill(tOrd, tBall - 0.1, 200, 'weeks in order', 'brass', 50);
      s += pill(tCan, tBall - 0.1, 320, 'not 5 before 2!', 'red', 46);
      s += pill(tBalls, tName - 0.1, 200, 'ball: how many', 'red', 48);
      s += pill(tShow, tName - 0.1, 320, 'string: the change', 'brass', 44);
      s += HUD.timedPill(t, 1310, 90, 'Time series graph', tName, { tone: 'dark', size: 72 });
      s += HUD.timedPill(t, 1330, 208, 'how something changes over time', tOver, {
        tone: 'brass',
        size: 52,
      });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('stand', 'happy', -15)],
          [tOne, P('point', 'happy', -20)],
          [tOrd, P('stand', 'thinking', -20)],
          [tBall, P('point', 'happy', -20)],
          [tName, P('cheer', 'happy', -15)],
        ]),
        { x: 1690, a: 0.4, h: 320 },
      );
      return s;
    },
  });
})();
