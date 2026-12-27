// Scene 9, your turn [3 marks]: name the best chart and justify it. (A) change over time: time series
// graph; (B) measured data in classes: frequency diagram; (C) two numbers each: scatter graph.
(() => {
  const W = Work;
  const { g } = St;
  const X = [70, 670, 1270],
    WD = 580;
  const L = `<path d="M 30 10 V 230 H 530" fill="none" stroke="${W.INK}" stroke-width="5"/>`;
  const art = [
    (k) =>
      `<path d="${D.turn.bus
        .map((v, i) => `${i ? 'L' : 'M'} ${60 + i * 49} ${230 - v * 16 * k}`)
        .join(' ')}" fill="none" stroke="${W.SKY_D}" stroke-width="8" stroke-linejoin="round"/>` +
      D.turn.bus
        .map(
          (v, i) => `<circle cx="${60 + i * 49}" cy="${230 - v * 16 * k}" r="10" fill="${W.INK}"/>`,
        )
        .join(''),
    (k) =>
      D.turn.melons
        .map(
          (v, i) =>
            `<rect x="${50 + i * 112}" y="${230 - v * 14 * k}" width="112" height="${v * 14 * k}" fill="#BBD9F0" stroke="${W.INK}" stroke-width="4"/>`,
        )
        .join(''),
    (k) =>
      D.turn.bikes
        .map(
          ([a, b]) =>
            `<circle cx="${50 + a * 50}" cy="${230 - b * 22}" r="${11 * k}" fill="#C8504F" stroke="${W.INK}" stroke-width="3"/>`,
        )
        .join(''),
  ];
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const tPick = S.said('Pick the best'),
        q = [S.said('Part A'), S.said('Part B'), S.said('Part C')],
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready'),
        r = [S.said('Part A', tReady), S.said('Part B', tReady), S.said('Part C', tReady)],
        why = ['Change over time', 'Measured data', 'Two numbers for'].map((p) =>
          S.said(p, tReady),
        ),
        name = ['A time series', 'A frequency diagram', 'A scatter graph'].map((p) =>
          S.said(p, tReady),
        ),
        tJ = S.said('And justify');
      let s = Board.board(t);
      s += HUD.timedPill(t, 960, 110, 'Your turn: pick the best chart, and say why', tPick, {
        tone: 'dark',
        size: 56,
        out: tJ - 0.1,
      });
      s += HUD.timedPill(t, 960, 110, 'Justify: give the reason too', tJ, {
        tone: 'brass',
        size: 62,
      });
      const T3 = [
        ['The price of a bus ticket', 'every year, for 10 years:', 'how did it change?'],
        ['The masses of 40', 'watermelons, in equal', 'classes: the spread?'],
        ['The age and the price of', '15 used bicycles:', 'do older ones cost less?'],
      ];
      const WHY = ['change over time', 'measured, in classes', '2 numbers each'];
      const NAME = ['Time series graph', 'Frequency diagram', 'Scatter graph'];
      const AX = ['year', 'mass (kg)', 'age (years)'];
      X.forEach((x, i) => {
        const on = t > r[i] && t < (r[i + 1] ?? tJ);
        s += g(
          W.fadeIn(t, q[i]),
          `<rect x="${x}" y="190" width="${WD}" height="720" rx="28" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS_D : W.LINE}" stroke-width="5"/>` +
            HUD.T(x + 60, 268, 'ABC'[i], { size: 76, fill: W.BRASS_D }) +
            HUD.T(x + WD - 40, 262, '[1]', {
              size: 42,
              fam: 'Inter',
              weight: 500,
              fill: W.INK2,
              anchor: 'end',
            }) +
            T3[i]
              .map((l, j) =>
                HUD.T(x + WD / 2, 336 + j * 54, l, { size: 42, fam: 'Inter', weight: 500 }),
              )
              .join('') +
            `<g transform="translate(${x + 24} 480)">${g(
              W.fadeIn(t, name[i]),
              art[i](K.ease.io(K.prog(t, name[i], 0.9))) + L + HUD.T(280, 270, AX[i], { size: 34 }),
            )}</g>` +
            HUD.timedPill(t, x + WD / 2, 800, WHY[i], why[i], { tone: 'brass', size: 44 }) +
            HUD.timedPill(t, x + WD / 2, 872, NAME[i], name[i], { tone: 'dark', size: 46 }),
        );
      });
      s += HUD.pauseCard(t, tPause + 0.5, tReady - tPause - 1.1, 960, 680);
      return s;
    },
  });
})();
