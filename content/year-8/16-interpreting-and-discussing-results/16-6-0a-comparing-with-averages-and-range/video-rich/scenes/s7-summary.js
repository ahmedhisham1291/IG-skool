// Scene 7, summary: compare with an average and the range; the mean is total / how many (compare
// means, not totals, for groups of different sizes); order first for the median; the range is
// largest - smallest, smaller is more consistent. Payoff: Aya picks Hadeer for Thursday's final.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { hadeer: Hd, eslam: Es } = D;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tUse = S.said('use an average and the range'),
        tFirst = S.said('First, the mean'),
        tSecond = S.said('Second, for the median'),
        tThird = S.said('Third, the range'),
        tThu = S.said('Thursday'),
        tPick = S.said('Aya picks Hadeer'),
        tDue = S.said('Eslam says he is due'),
        tNot = S.said('Aya says that');
      let s = Board.board(t, { label: t < tThu ? 'Summary' : 'Team sheet: Thursday final' });
      const kp = 1 - W.fadeIn(t, tThu - 0.2, 0.5);
      if (kp > 0) {
        let a = ink(
          t,
          Math.min(tUse, 0.4),
          960,
          170,
          'To compare two sets: an average and the range.',
          {
            anchor: 'middle',
            ...J(56, W.BRASS_D),
          },
        );
        const tiles = [
          [
            tFirst,
            'Mean',
            ['total ÷ how many'],
            ['Different sizes:', 'compare means,', 'not totals.'],
          ],
          [
            tSecond,
            'Median',
            ['put the values', 'in order first'],
            ['then take the', 'middle one.'],
          ],
          [
            tThird,
            'Range',
            ['largest − smallest'],
            ['The smaller range', 'is the more', 'consistent set.'],
          ],
        ];
        tiles.forEach(([at, name, big, small], i) => {
          const k = W.fadeIn(t, at, 0.5);
          if (k <= 0) return;
          const x = 90 + i * 590;
          let c = `<rect x="${x}" y="240" width="560" height="670" rx="28" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="3"/>`;
          c += HUD.T(x + 40, 340, `${i + 1}  ${name}`, {
            anchor: 'start',
            size: 72,
            fill: i === 2 ? W.BRASS_D : W.SKY_D,
          });
          big.forEach(
            (l, j) =>
              (c += HUD.T(x + 40, 440 + j * 58, l, { anchor: 'start', size: 48, fill: W.INK })),
          );
          small.forEach(
            (l, j) => (c += ink(t, at + 0.8, x + 40, 640 + j * 56, l, { size: 42, fill: W.INK2 })),
          );
          a += `<g opacity="${k.toFixed(3)}">${c}</g>`;
        });
        s += `<g opacity="${kp.toFixed(3)}">${a}</g>`;
      }
      // the payoff: the team sheet for Thursday
      const kf = W.fadeIn(t, tThu, 0.5);
      if (kf > 0) {
        let a = HUD.T(960, 170, 'Thursday final: the last place', { size: 60, fill: W.INK });
        a += ink(t, tPick, 640, 330, 'Picked:', { anchor: 'end', size: 52, fill: W.INK2 });
        a += ink(t, tPick, 680, 340, 'Hadeer', J(110, Ch.COL[1]));
        a += ink(
          t,
          tPick + 0.8,
          300,
          480,
          `mean ${Hd.mean} against ${Es.mean}:  higher average`,
          J(56, W.SKY_D),
        );
        a += ink(
          t,
          tPick + 1.6,
          300,
          570,
          `range ${Hd.range} against ${Es.range}:  more consistent`,
          J(56, W.BRASS_D),
        );
        a += HUD.bubble(t, tDue + 0.2, "I'm due a 22 in the final!", 900, 720, 1500, 800, {
          size: 48,
          out: tNot - 0.1,
        });
        a += HUD.timedPill(t, 900, 760, 'That is not how averages work.', tNot + 0.3, {
          tone: 'dark',
          size: 48,
        });
        s += `<g opacity="${kf.toFixed(3)}">${a}</g>`;
      }
      // one small kid at a time
      s += Board.kid(t, 'aya', P('present', 'determined', 25), {
        x: 150,
        a: tPick,
        out: tDue - 0.2,
      });
      s += Board.kid(t, 'eslam', P('shrug', 'smug', -25), { x: 1600, a: tDue, out: tNot - 0.2 });
      s += Board.kid(t, 'aya', P('armsFolded', 'deadpan', 25), { x: 150, a: tNot });
      return s;
    },
  });
})();
