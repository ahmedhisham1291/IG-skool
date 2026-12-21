// Scene 4, with me: Eslam's median. Order first: 4, 5, 6, 9, 18, 20, 22; seven values, so the 4th:
// 9. Hadeer's median 12 agrees with the means. Why Eslam's mean (12) sits above his median (9):
// his three big games pull the mean up; the median only takes the middle value.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const { hadeer: Hd, eslam: Es } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tStep = S.said('Step one'),
        tOrder = S.said('put the scores in order'),
        tList = S.said('Four, five, six'),
        tSeven = S.said('Seven values'),
        tCount = S.said('Count in from'),
        tNine = S.said('The median is nine'),
        tHad = S.said("Hadeer's median was twelve"),
        tWhy = S.said("Why is Eslam's mean"),
        tPull = S.said('His three big games'),
        tJust = S.said('The median just takes');
      const poses = {
        hadeer: by(t, [
          [0, P('stand', 'listening', 15)],
          [tHad, P('handsOnHips', 'smug', 15)],
          [tWhy, P('think', 'thinking', 15)],
        ]),
        eslam: by(t, [
          [0, H('marker', 'determined', 50)],
          [tSeven, P('count', 'explaining', 10)],
          [tHad, P('armsFolded', 'deadpan', 10)],
          [tPull, P('shrug', 'smug', 10)],
        ]),
        aya: by(t, [
          [0, P('armsFolded', 'listening', -20)],
          [tWhy, P('present', 'explaining', 55)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.6, 1.4, -4.6], to: [-0.4, 1.45, -5.0] });
      s += W.sheet(1020, 40, 840, 880, W.fadeIn(t, 0.2, 0.5));
      s += HUD.banner(t, 0.3, 'Your go, with me', { size: 54, y: 120, x: 540, out: tStep });
      s += W.head(1060, 96, "Eslam's median", 'Order first', W.fadeIn(t, 0.4), { size: 38 });
      // the chips slide into order, then the middle one lights up
      s += SD.chips(t, Es.values, 1070, 250, {
        show: () => 0.5,
        w: 92,
        gap: 14,
        orderAt: tOrder + 0.3,
        hl: (i, r) => (t > tNine - 0.4 && r === 3 ? W.BRASS : null),
      });
      // counting in from both ends
      if (t > tCount) {
        const step = 106;
        for (let j = 0; j < 3; j++) {
          const kk = W.fadeIn(t, tCount + 0.3 + j * 0.35, 0.3);
          [j, 6 - j].forEach(
            (r) =>
              (s += `<g opacity="${kk.toFixed(3)}">${HUD.T(1070 + r * step + 46, 300, '✓', { fam: 'Inter', size: 26, fill: W.INK2 })}</g>`),
          );
        }
      }
      s += ink(t, tSeven, 1080, 370, `${Es.n} values: the middle one is the 4th`, { size: 30 });
      s += ink(t, tNine, 1080, 430, `Median = ${Es.median}`, {
        fam: 'Jost',
        weight: 600,
        size: 40,
        fill: W.BRASS_D,
      });
      s += ink(t, tHad, 1080, 500, `Hadeer's median: ${Hd.median}. Means and medians agree:`, {
        size: 28,
      });
      s += ink(t, tHad + 1.2, 1080, 538, 'on average, Hadeer scores more.', {
        size: 28,
        fill: W.GREEN_D,
        weight: 600,
      });
      // mean and median on Eslam's dot plot
      const dp = SD.dotplot(t, Es.values, 1200, 800, 600, 0, 25, {
        a: tWhy,
        label: 'Eslam',
        col: Ch.COL[0],
        marks: [
          [Es.median, tWhy + 0.6, `median ${Es.median}`, W.BRASS_D],
          [Es.mean, tWhy + 1.4, `mean ${Es.mean}`, W.SKY_D, 34],
        ],
      });
      s += dp.svg;
      if (t > tPull) {
        const kk = W.fadeIn(t, tPull, 0.5),
          x0 = dp.X(18) - 18,
          x1 = dp.X(22) + 18;
        s += `<g opacity="${kk.toFixed(3)}"><rect x="${x0}" y="${800 - 34}" width="${x1 - x0}" height="40" rx="18" fill="none" stroke="${W.RED_D}" stroke-width="3"/>${HUD.T((x0 + x1) / 2, 800 - 46, 'three big games', { fam: 'Inter', weight: 600, size: 22, fill: W.RED_D })}</g>`;
      }
      s += HUD.timedPill(
        t,
        1440,
        885,
        'Big values at one end pull the mean, not the median',
        tJust + 0.6,
        { tone: 'brass', size: 24 },
      );
      return s;
    },
  });
})();
