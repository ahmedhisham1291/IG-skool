// Scene 6, your turn [5 marks]: bus A is 2, 3, 4, 3, 3 minutes late, bus B 0, 9, 1, 0, 8, 0. Both means are 3;
// the ranges are 2 and 9, so bus A is more consistent.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tBus = S.said('Aya can take'),
        tWr = S.said('She writes'),
        q = ['Part A', 'Part B', 'Part C'].map((p) => S.said(p)),
        tPause = S.said('Pause the video'),
        tR = S.said('Ready'),
        r = ['Part A', 'Part B', 'Part C'].map((p) => S.said(p, tR)),
        s15 = S.said('All the minutes', tR),
        m1 = S.said('is three minutes', tR),
        bB = S.said('Bus B', tR),
        s18 = S.said('The total is', tR),
        t6 = S.said('But there are', tR),
        m2 = S.said('is three minutes', bB),
        same = S.said('The same mean', tR),
        zero = S.said('And the zeros', tR),
        ra = S.said('Four take', tR),
        ra2 = S.said('is two', ra),
        rb = S.said('Nine take', tR),
        rb2 = S.said('is nine', rb),
        cS = S.said('The means are', tR),
        cA = S.said('Bus A has', tR),
        cC = S.said('It is more', tR),
        cT = S.said('So take', tR);
      let s = Board.board(t);
      s += HUD.timedPill(t, 960, 190, 'Your turn', 0.6, { tone: 'dark', size: 90, out: tWr - 0.2 });
      const small = W.fadeIn(t, tWr - 0.1);
      s += g(
        (1 - small) * W.fadeIn(t, tBus),
        Draw.bus(560, 800, 1.5, 'bus A', '#F2B84B') + Draw.bus(1360, 800, 1.5, 'bus B', '#8EC5EE'),
      );
      // each bus: its minutes on number cards
      const row = (y, name, col, list, hot) => {
        let z = Draw.bus(150, y + 92, 0.5, name, col);
        list.forEach((v, i) => {
          const c = hot(v, i);
          z += `<rect x="${280 + i * 124}" y="${y - 22}" width="108" height="112" rx="16" fill="${c || '#FFFDF5'}" stroke="#0A1A30" stroke-width="5"/>${HUD.T(334 + i * 124, y + 58, String(v), { size: 72 })}`;
        });
        return z;
      };
      const M = '#BFE8D8',
        R = '#F6B8B0';
      s += g(
        small,
        HUD.T(530, 110, 'minutes late', { size: 58 }) +
          row(220, 'A', '#F2B84B', D.busA, (v) =>
            t > ra && t < rb ? (v === 4 || v === 2 ? R : null) : t > s15 && t < bB ? M : null,
          ) +
          row(560, 'B', '#8EC5EE', D.busB, (v) =>
            t > rb && t < cS
              ? v === 9 || v === 0
                ? R
                : null
              : t > zero && t < r[1]
                ? v === 0
                  ? '#F6DC98'
                  : null
                : t > s18 && t < same
                  ? M
                  : null,
          ),
      );
      const Q = [
          'Find the mean for each bus.',
          'Find the range for each bus.',
          'Which bus is better? Give a reason.',
        ],
        MK = ['[2]', '[2]', '[1]'];
      Q.forEach((x, i) => {
        const y = 50 + i * 298,
          on = t > r[i] && t < (r[i + 1] ?? 999);
        s += g(
          W.fadeIn(t, q[i]),
          `<rect x="1080" y="${y}" width="770" height="280" rx="24" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS_D : W.LINE}" stroke-width="5"/>` +
            HUD.T(1132, y + 74, 'ABC'[i], { size: 62, fill: W.BRASS_D }) +
            HUD.T(1180, y + 68, x, { size: 37, fam: 'Inter', weight: 500, anchor: 'start' }) +
            HUD.T(1826, y + 256, MK[i], {
              size: 34,
              fam: 'Inter',
              weight: 500,
              fill: W.INK2,
              anchor: 'end',
            }),
        );
      });
      const p = (x, y, a, out, txt, tone, size = 46) =>
        HUD.timedPill(t, x, y, txt, a, { tone, size, out });
      s +=
        p(1280, 180, s15, m1 - 0.1, 'A: 15 ÷ 5', 'sky') +
        p(1280, 180, m1, null, 'A: 15 ÷ 5 = 3', 'green', 44);
      s +=
        p(1645, 180, t6, m2 - 0.1, 'B: 18 ÷ 6', 'sky') +
        p(1645, 180, m2, null, 'B: 18 ÷ 6 = 3', 'green', 44);
      s += p(1440, 278, same, null, 'the same mean!', 'brass', 42);
      s += p(540, 790, zero, r[1] - 0.1, 'zeros count: they are days too', 'brass', 48);
      s +=
        p(1280, 490, ra, ra2 - 0.1, 'A: 4 − 2', 'sky') +
        p(1280, 490, ra2, null, 'A: 4 − 2 = 2', 'green', 46);
      s +=
        p(1645, 490, rb, rb2 - 0.1, 'B: 9 − 0', 'sky') +
        p(1645, 490, rb2, null, 'B: 9 − 0 = 9', 'green', 46);
      s += p(1450, 775, cS, cA - 0.1, 'look at the ranges', 'sky');
      s += p(1450, 775, cA, cT - 0.1, 'A: the smaller range', 'sky');
      s += p(1450, 775, cT, null, 'bus A', 'green', 60);
      s += p(1420, 870, cC, null, 'it is more consistent', 'green', 42);
      s += `<g transform="translate(560 790) scale(0.75)">${HUD.pauseCard(t, tPause + 0.5, tR - tPause - 1.1, 0, 0)}</g>`;
      s += Board.kid(t, 'aya', by(t, [[0, P('wave', 'happy', 0)]]), {
        x: 960,
        a: 0.4,
        out: tWr - 0.2,
        h: 400,
      });
      return s;
    },
  });
})();
