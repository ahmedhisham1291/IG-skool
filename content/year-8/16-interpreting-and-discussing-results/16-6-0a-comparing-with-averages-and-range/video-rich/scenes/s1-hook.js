// Scene 1, hook: one place left in the Year 8 basketball final. Eslam: 84 points this season to
// Hadeer's 65. But Hadeer played 5 games and Eslam 7: totals from different numbers of games tell
// you very little. Compare with an average and the range.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const { hadeer: Hd, eslam: Es } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tTwo = S.said('Two players want it'),
        tAya = S.said('Aya is captain'),
        tCase = S.said('Eslam has already'),
        tPts = S.said('Eighty-four points'),
        tHad = S.said('Hadeer has sixty-five'),
        tDone = S.said('Done'),
        tNot = S.said('Aya is not done'),
        tFive = S.said('Hadeer played five'),
        tSeven = S.said('Eslam played seven'),
        tLittle = S.said('Comparing totals'),
        tFair = S.said('To compare two sets');
      const poses = {
        hadeer: by(t, [
          [0, P('stand', 'listening', 15)],
          [tCase, P('armsFolded', 'deadpan', 20)],
          [tFive, P('stand', 'listening', 15)],
        ]),
        eslam: by(t, [
          [0, P('stand', 'determined', 10)],
          [tCase, P('count', 'smug', 10)],
          [tDone, P('armsFolded', 'smug', 10)],
          [tNot, P('stand', 'puzzled', 10)],
        ]),
        aya: by(t, [
          [0, H('clipboard', 'listening', -20)],
          [tNot, P('present', 'determined', 55)],
          [tLittle, H('clipboard', 'thinking', -20)],
          [tFair, P('present', 'explaining', 55)],
        ]),
      };
      let s = St.room(t, S, poses);
      const kc = W.fadeIn(t, tTwo, 0.5);
      if (kc > 0) {
        let a = W.sheet(1080, 60, 780, 820, 1);
        a += W.head(1120, 116, 'Team sheet: Thursday final', 'One place left', 1, { size: 40 });
        a += ink(t, tTwo, 1120, 240, 'Hadeer', {
          fam: 'Jost',
          weight: 600,
          size: 44,
          fill: Ch.COL[1],
        });
        a += ink(t, tTwo + 0.5, 1500, 240, 'Eslam', {
          fam: 'Jost',
          weight: 600,
          size: 44,
          fill: Ch.COL[0],
        });
        a += ink(t, tAya, 1120, 296, 'Captain: Aya', { size: 26, fill: W.INK2 });
        a += ink(t, tHad, 1120, 400, `${Hd.total} points`, { fam: 'Jost', weight: 600, size: 52 });
        a += ink(t, tPts, 1500, 400, `${Es.total} points`, { fam: 'Jost', weight: 600, size: 52 });
        a += ink(t, tFive, 1120, 470, `in ${Hd.n} games`, {
          size: 32,
          fill: W.BRASS_D,
          weight: 600,
        });
        a += ink(t, tSeven, 1500, 470, `in ${Es.n} games`, {
          size: 32,
          fill: W.BRASS_D,
          weight: 600,
        });
        a += HUD.timedPill(t, 1470, 340, 'Done.', tDone, { tone: 'sky', size: 30, out: tNot });
        a += ink(t, tLittle, 1120, 580, 'Totals from different numbers of games', {
          size: 28,
          fill: W.RED_D,
        });
        a += ink(t, tLittle, 1120, 618, 'tell you very little.', { size: 28, fill: W.RED_D });
        a += ink(t, tFair + 0.4, 1120, 730, 'Compare fairly with', { size: 30, fill: W.INK2 });
        a += ink(t, S.said('an average', tFair), 1120, 800, 'an average', {
          fam: 'Jost',
          weight: 600,
          size: 44,
          fill: W.SKY_D,
        });
        a += ink(t, S.said('and the range', tFair), 1400, 800, '+  the range', {
          fam: 'Jost',
          weight: 600,
          size: 44,
          fill: W.BRASS_D,
        });
        s += `<g opacity="${kc.toFixed(3)}">${a}</g>`;
      }
      s += HUD.banner(t, 0.4, 'Comparing with averages and range', {
        size: 56,
        y: 110,
        x: 560,
        out: tTwo + 0.6,
      });
      return s;
    },
  });
})();
