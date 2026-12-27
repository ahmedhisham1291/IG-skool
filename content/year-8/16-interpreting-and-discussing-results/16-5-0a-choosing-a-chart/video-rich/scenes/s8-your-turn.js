// Scene 8, your turn [3 marks]: name the best chart and justify it. (A) two sets side by side: dual
// bar chart; (B) parts of one whole: pie chart; (C) each part and the total: compound bar chart.
(() => {
  const W = Work;
  const C = Charts;
  const { P, by, ink, g } = St;
  const X = [70, 670, 1270],
    WD = 580;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tPick = S.said('Pick the best'),
        q = [S.said('Part A'), S.said('Part B'), S.said('Part C')],
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready'),
        r = [S.said('Part A', tReady), S.said('Part B', tReady), S.said('Part C', tReady)],
        // after "Ready?": the question of part C has the same words
        why = ['Two sets of data', 'Parts of one', 'Each part and'].map((p) => S.said(p, tReady)),
        name = ['A dual bar', 'A pie chart', 'A compound bar'].map((p) => S.said(p, tReady)),
        tJ = S.said('Always justify'),
        tM = S.said('Justify means');
      let s = Board.board(t);
      s += HUD.timedPill(t, 960, 110, 'Your turn: pick the best chart, and say why', tPick, {
        tone: 'dark',
        size: 56,
        out: tJ - 0.1,
      });
      s += HUD.timedPill(t, 960, 110, 'Always justify your choice', tJ, {
        tone: 'dark',
        size: 60,
        out: tM - 0.1,
      });
      s += HUD.timedPill(t, 960, 110, 'Justify = give a reason', tM, { tone: 'brass', size: 68 });
      const T3 = [
        ['Boys and girls in', 'Years 7, 8 and 9:', 'compare, year by year'],
        ['Pocket money: what', 'share for snacks, games', 'and savings?'],
        ['Hot and cold drinks:', 'each part and the total,', 'for every day'],
      ];
      const art = [
        // two sets, side by side
        (k) =>
          D.turn.years
            .map((y, i) => {
              const x = 60 + i * 160,
                h = (v) => v * 11 * k;
              return (
                C.rect(x, 230 - h(D.turn.boys[i]), 56, h(D.turn.boys[i]), C.CA) +
                C.rect(x + 56, 230 - h(D.turn.girls[i]), 56, h(D.turn.girls[i]), C.CB) +
                HUD.T(x + 56, 272, y, { size: 34 })
              );
            })
            .join('') +
          C.rect(170, 4, 30, 30, C.CA, 3) +
          HUD.T(210, 30, 'boys', { size: 34, anchor: 'start' }) +
          C.rect(320, 4, 30, 30, C.CB, 3) +
          HUD.T(360, 30, 'girls', { size: 34, anchor: 'start' }) +
          `<path d="M 30 20 V 230 H 530" fill="none" stroke="${W.INK}" stroke-width="5"/>`,
        (k) =>
          C.pie(265, 135, 128, D.turn.money, { k: () => k }) +
          g(
            k,
            [
              ['snacks', 90],
              ['games', 234],
              ['savings', 324],
            ]
              .map(([w, d]) => {
                const [x, y] = C.pt(265, 135, 80, d);
                return HUD.T(x, y + 9, w, { size: 26 });
              })
              .join(''),
          ),
        (k) =>
          D.turn.days
            .map((y, i) => {
              const x = 48 + i * 96,
                a = D.turn.hot[i] * 12 * k,
                b = D.turn.cold[i] * 12 * k;
              return (
                C.rect(x, 230 - a, 66, a, '#F2B8A0') +
                C.rect(x, 230 - a - b, 66, b, C.CA) +
                HUD.T(x + 33, 272, y, { size: 34 }) +
                (i
                  ? ''
                  : HUD.T(x + 33, 204, 'hot', { size: 28 }) +
                    HUD.T(x + 33, 114, 'cold', { size: 28 }))
              );
            })
            .join('') +
          `<path d="M 30 20 V 230 H 530" fill="none" stroke="${W.INK}" stroke-width="5"/>`,
      ];
      const WHY = ['2 sets, side by side', 'parts of one whole', 'each part + the total'];
      const NAME = ['Dual bar chart', 'Pie chart', 'Compound bar chart'];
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
            `<g transform="translate(${x + 24} 480)">${g(W.fadeIn(t, name[i]), art[i](K.ease.io(K.prog(t, name[i], 0.9))))}</g>` +
            HUD.timedPill(t, x + WD / 2, 800, WHY[i], why[i], { tone: 'brass', size: 44 }) +
            HUD.timedPill(t, x + WD / 2, 872, NAME[i], name[i], { tone: 'dark', size: 46 }),
        );
      });
      s += HUD.pauseCard(t, tPause + 0.5, tReady - tPause - 1.1, 960, 680);
      return s;
    },
  });
})();
