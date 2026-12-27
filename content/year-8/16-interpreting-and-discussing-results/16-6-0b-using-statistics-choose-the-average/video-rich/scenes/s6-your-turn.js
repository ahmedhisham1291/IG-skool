// Scene 6, your turn [4 marks]: walking times 6, 9, 6, 7, 12. (A) median 7; (B) mean 40 / 5 = 8; (C) with 62
// in place of 12 the median is still 7, but the mean is 90 / 5 = 18.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tIt = S.said('It takes them'),
        q = ['Part A', 'Part B', 'Part C'].map((p) => S.said(p)),
        tCat = S.said('stops to play'),
        t62 = S.said('sixty-two minutes'),
        tWhich = S.said('Which average'),
        tPause = S.said('Pause the video'),
        tR = S.said('Ready'),
        r = ['Part A', 'Part B', 'Part C'].map((p) => S.said(p, tR)),
        tOrd = S.said('First put', tR),
        a1 = S.said('The middle one', tR),
        s40 = S.said('They add', tR),
        a2 = S.said('Forty divided', tR),
        c1 = S.said('The middle is', tR),
        c2 = S.said('so the median does', tR),
        c3 = S.said('But now', tR),
        c4 = S.said('and the mean is', tR),
        tFour = S.said('Four of', tR),
        a3 = S.said('So the median is', tR),
        tLast = S.said('One slow', tR);
      let s = Board.board(t);
      s += HUD.timedPill(t, 960, 190, 'Your turn', 0.6, { tone: 'dark', size: 90, out: tIt - 0.4 });
      // five cards; in Part A they slide into order
      const big = (t > t62 && t < r[0]) || t > r[2];
      const list = D.walk;
      const order = list.map((v, i) =>
        list
          .map((w, j) => [w, j])
          .sort((a, b) => a[0] - b[0] || a[1] - b[1])
          .findIndex((x) => x[1] === i),
      );
      const u = K.ease.io(K.prog(t, tOrd + 0.3, 1.2));
      list.forEach((v, i) => {
        const x = 150 + K.lerp(i, order[i], u) * 188;
        const val = i === 4 && big ? 62 : v;
        const mid = order[i] === 2 && t > a1 && (t < r[1] || (t > c1 && t < c3) || t > a3);
        const fast = t > tFour && t < a3 && i !== 4;
        s += g(
          W.fadeIn(t, tIt + i * 0.5),
          `<rect x="${(x - 80).toFixed(1)}" y="${240 - 60 * Math.sin(Math.PI * u) * (i % 2)}" width="160" height="170" rx="22" fill="${mid ? '#BFE8D8' : i === 4 && big ? '#F6B8B0' : fast ? '#DCEBF7' : '#FFFDF5'}" stroke="#0A1A30" stroke-width="6"/>` +
            HUD.T(x, 358 - 60 * Math.sin(Math.PI * u) * (i % 2), String(val), { size: 96 }),
        );
      });
      s += g(
        W.fadeIn(t, tIt),
        HUD.T(526, 180, 'minutes to school', { size: 54, fam: 'Inter', weight: 500, fill: W.INK2 }),
      );
      s += g(
        W.fadeIn(t, tCat - 0.3) * (t < tPause || t > r[2] ? 1 : 0.35),
        Draw.cat(870, 880, 0.95, { look: -4 }),
      );
      const Q = [
          ['Find the median.'],
          ['Find the mean.'],
          ['12 is now 62. Which average', 'changes? Which is better?'],
        ],
        MK = ['[1]', '[1]', '[2]'],
        Y = [50, 270, 490],
        HH = [204, 204, 430];
      Q.forEach((x, i) => {
        const on = t > r[i] && t < (r[i + 1] ?? 999);
        s += g(
          W.fadeIn(t, q[i]),
          `<rect x="1080" y="${Y[i]}" width="770" height="${HH[i]}" rx="24" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS_D : W.LINE}" stroke-width="5"/>` +
            HUD.T(1132, Y[i] + 74, 'ABC'[i], { size: 62, fill: W.BRASS_D }) +
            x
              .map((l, k) =>
                g(
                  i < 2 || t > (k ? tWhich : q[2]) ? 1 : 0,
                  HUD.T(1180, Y[i] + 68 + k * 50, l, {
                    size: 38,
                    fam: 'Inter',
                    weight: 500,
                    anchor: 'start',
                  }),
                ),
              )
              .join('') +
            HUD.T(1826, Y[i] + HH[i] - 24, MK[i], {
              size: 34,
              fam: 'Inter',
              weight: 500,
              fill: W.INK2,
              anchor: 'end',
            }),
        );
      });
      const p = (y, a, out, txt, tone, size = 54, x = 1450) =>
        HUD.timedPill(t, x, y, txt, a, { tone, size, out });
      s +=
        p(188, tOrd, a1 - 0.1, 'in order first', 'sky', 50) +
        p(188, a1, null, 'median: 7 minutes', 'green');
      s +=
        p(408, s40, a2 - 0.1, 'total: 40', 'sky') + p(408, a2, null, '40 ÷ 5 = 8 minutes', 'green');
      s += p(680, c1, null, 'median: still 7', 'green', 52);
      s +=
        p(775, c3, c4 - 0.1, 'total: 90', 'sky', 52) +
        p(775, c4, null, 'mean: 90 ÷ 5 = 18', 'red', 52);
      s += p(866, a3, null, 'the median is better', 'green', 46, 1420);
      s += p(520, tFour, null, '4 of 5 are much faster than 18', 'sky', 46, 420);
      s += p(640, tLast, null, 'one very nice cat …', 'brass', 50, 420);
      s += `<g transform="translate(420 680) scale(0.9)">${HUD.pauseCard(t, tPause + 0.5, tR - tPause - 1.1, 0, 0)}</g>`;
      s += Board.kid(t, 'eslam', by(t, [[0, P('wave', 'happy', 0)]]), {
        x: 960,
        a: 0.4,
        out: tIt - 0.4,
        h: 480,
      });
      return s;
    },
  });
})();
