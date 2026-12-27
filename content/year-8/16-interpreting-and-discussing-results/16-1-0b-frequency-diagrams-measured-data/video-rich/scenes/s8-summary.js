// Scene 8, summary: counted data has gaps, measured data has bars that touch; the classes meet; the
// line under the sign; no exact values. Next time: a number that changes week after week.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, ink, g } = St;
  // A small diagram without numbers: w is the bar's width, step the distance from bar to bar.
  const mini = (x, y, w, step, k) =>
    g(
      k,
      D.freq
        .map(
          (n, i) =>
            `<rect x="${x + 16 + i * step}" y="${y - n * 44}" width="${w}" height="${n * 44}" fill="${BL.COL}" stroke="${W.INK}" stroke-width="4"/>`,
        )
        .join('') +
        `<path d="M ${x} ${y - 250} V ${y} H ${x + 460}" fill="none" stroke="${W.INK}" stroke-width="6"/>`,
    );
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tC = S.said('If you count'),
        tG = S.said('leave gaps'),
        tM = S.said('If you measure'),
        tT = S.said('the bars touch'),
        tE = S.said('Each class ends'),
        tW = S.said('On the wall'),
        tL = S.said('A line under'),
        tF = S.said('And a frequency'),
        tV = S.said('never the exact'),
        tN = S.said('Next time'),
        tD = S.said('That needs'),
        tEs = S.said('And Eslam'),
        tB = S.said('He is still');
      let s = Board.board(t, { label: t < tN ? 'Let’s sum up' : t < tEs ? 'Next time' : '' });
      let a = mini(180, 420, 78, 110, W.fadeIn(t, tC)) + mini(1080, 420, 110, 110, W.fadeIn(t, tM));
      a += ink(t, tC, 700, 270, 'Count it:', { j: 1, size: 60 });
      a += ink(t, tG, 700, 350, 'leave gaps', { j: 1, size: 60, fill: W.SKY_D });
      a += ink(t, tM, 1590, 270, 'Measure it:', { j: 1, size: 52 });
      a += ink(t, tT, 1590, 350, 'bars touch', { j: 1, size: 52, fill: W.SKY_D });
      const row = (at, y, txt, fill = W.INK) => ink(t, at, 180, y, txt, { j: 1, size: 58, fill });
      a += row(tE, 560, 'Each class ends exactly where the next one begins.');
      a += row(tW, 660, 'On the wall, read the signs:', W.BRASS_D);
      a += ink(t, tL, 920, 660, '≤ means the number is allowed in.', {
        j: 1,
        size: 58,
        fill: W.BRASS_D,
      });
      a += row(tF, 760, 'It shows how many are in each class.');
      a += ink(t, tV, 180, 855, 'It never shows the exact values.', {
        j: 1,
        size: 58,
        fill: W.RED_D,
      });
      s += g(1 - W.fadeIn(t, tN - 0.2, 0.4), a);
      // next time: one number, week after week
      s += g(
        W.fadeIn(t, tN) * (1 - W.fadeIn(t, tEs - 0.2, 0.4)),
        HUD.T(960, 170, 'One number, week after week', { size: 76 }) +
          [0, 1, 2, 3, 4, 5]
            .map((i) =>
              g(
                W.fadeIn(t, tN + 0.8 + i * 0.3),
                `<rect x="${330 + i * 215}" y="330" width="185" height="200" rx="20" fill="#FFFFFF" stroke="${W.INK}" stroke-width="5"/><rect x="${330 + i * 215}" y="330" width="185" height="56" rx="20" fill="${W.SKY_D}"/>` +
                  HUD.T(422 + i * 215, 372, 'Week', { size: 36, fill: '#FFFFFF' }) +
                  HUD.T(422 + i * 215, 490, String(i + 1), { size: 88 }),
              ),
            )
            .join('') +
          HUD.timedPill(t, 960, 700, 'A different graph', tD, { tone: 'brass', size: 72 }),
      );
      s += g(
        W.fadeIn(t, tEs),
        Draw.bed(760, 850, 1.35, t) +
          Draw.alarm(1560, 480, 1.25, t, t > tB ? 1 : 0) +
          HUD.bubble(t, tB, 'Zzz...', 420, 380, 440, 510, { size: 64 }),
      );
      s += Board.kid(t, 'youssef', P('point', 'happy', 0), {
        x: 1760,
        a: 0.6,
        out: tN - 0.4,
        h: 190,
      });
      return s;
    },
  });
})();
