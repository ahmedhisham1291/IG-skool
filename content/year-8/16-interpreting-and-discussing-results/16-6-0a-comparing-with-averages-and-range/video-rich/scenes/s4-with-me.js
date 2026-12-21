// Scene 4, with me: Eslam's median. Order first: 4, 5, 6, 9, 18, 20, 22; seven values, so the 4th:
// 9. Hadeer's median 12 agrees with the means. Why Eslam's mean (12) sits above his median (9):
// his three big games pull the mean up; the median only takes the middle value.
(() => {
  const W = Work;
  const { H, ink } = St;
  const { hadeer: Hd, eslam: Es } = D;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const CW = 200,
    CG = 40,
    CX = 170; // the chips: width, gap and the first one's left edge
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tFind = S.said("Find Eslam's median"),
        tStep = S.said('Step one'),
        tOrder = S.said('put the scores in order'),
        tSeven = S.said('Seven values'),
        tCount = S.said('Count in from'),
        tNine = S.said('The median is nine'),
        tHad = S.said("Hadeer's median was twelve"),
        tWhy = S.said("Why is Eslam's mean"),
        tPull = S.said('His three big games'),
        tJust = S.said('The median just takes');
      let s = Board.board(t, { label: "Your go, with me: Eslam's median" });
      s += HUD.banner(t, 0.3, 'Your go, with me', { size: 64, y: 480, x: 960, out: tFind + 0.6 });
      const k = W.fadeIn(t, tFind, 0.5);
      if (k <= 0) return s;
      let a = ink(t, tStep, 88, 170, 'Step 1: put the scores in order', J(60, W.BRASS_D));
      // the chips slide into order, then the middle one lights up
      a += SD.chips(t, Es.values, CX, 340, {
        show: () => tFind,
        w: CW,
        gap: CG,
        h: 120,
        size: 80,
        orderAt: tOrder + 0.3,
        hl: (i, r) => (t > tNine - 0.4 && r === 3 ? W.BRASS : null),
      });
      // counting in from both ends: 1, 2, 3 from each side
      if (t > tCount)
        for (let j = 0; j < 3; j++) {
          const kk = W.fadeIn(t, tCount + 0.3 + j * 0.45, 0.3);
          [j, 6 - j].forEach(
            (r) =>
              (a += `<g opacity="${kk.toFixed(3)}">${HUD.T(CX + r * (CW + CG) + CW / 2, 450, String(j + 1), { size: 48, fill: W.INK2 })}</g>`),
          );
        }
      if (t > tNine - 0.4)
        a += `<g opacity="${W.fadeIn(t, tNine - 0.4).toFixed(3)}">${HUD.T(CX + 3 * (CW + CG) + CW / 2, 460, 'the 4th', { size: 48, fill: W.BRASS_D })}</g>`;
      a += ink(t, tSeven, 88, 560, `${Es.n} values, so the middle one is the 4th.`, { size: 46 });
      a += ink(t, tNine, 88, 650, `Median = ${Es.median}`, J(72, W.BRASS_D));
      a += ink(t, tHad, 88, 740, `Hadeer's median: ${Hd.median}.`, J(48));
      a += ink(t, tHad + 1.4, 88, 810, 'It agrees with the means:', { size: 42 });
      a += ink(t, tHad + 2.4, 88, 870, 'on average, Hadeer scores more.', J(46, W.GREEN_D));
      // mean and median on Eslam's dot plot
      const Y0 = 800;
      const dp = SD.dotplot(t, Es.values, 1010, Y0, 820, 0, 25, {
        a: tWhy,
        col: Ch.COL[0],
        tick: 5,
        z: 1.6,
        marks: [
          [Es.median, tWhy + 0.6, `median ${Es.median}`, W.BRASS_D],
          [Es.mean, tWhy + 1.4, `mean ${Es.mean}`, W.SKY_D, 34],
        ],
      });
      a += dp.svg;
      a += ink(
        t,
        tWhy,
        1420,
        560,
        `Why is the mean (${Es.mean}) above the median (${Es.median})?`,
        {
          anchor: 'middle',
          size: 38,
        },
      );
      if (t > tPull) {
        const kk = W.fadeIn(t, tPull, 0.5),
          x0 = dp.X(18) - 26,
          x1 = dp.X(22) + 26;
        a += `<g opacity="${kk.toFixed(3)}"><rect x="${x0}" y="${Y0 - 56}" width="${x1 - x0}" height="64" rx="28" fill="none" stroke="${W.RED_D}" stroke-width="5"/>${HUD.T((x0 + x1) / 2, Y0 - 76, 'three big games', { size: 40, fill: W.RED_D })}</g>`;
      }
      a += HUD.timedPill(t, 1420, 905, 'Big values pull the mean, not the median', tJust + 0.6, {
        tone: 'brass',
        size: 36,
      });
      s += `<g opacity="${k.toFixed(3)}">${a}</g>`;
      s += Board.kid(t, 'eslam', H('marker', 'determined', -25), {
        x: 1810,
        a: tStep,
        out: tSeven,
      });
      return s;
    },
  });
})();
