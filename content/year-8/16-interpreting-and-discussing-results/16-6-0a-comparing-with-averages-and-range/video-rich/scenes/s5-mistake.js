// Scene 5, the common mistake: Eslam compared totals (84 against 65) from different numbers of
// games (7 and 5). Compare means: 84 / 7 = 12 and 65 / 5 = 13, and the order flips. The totals
// chart and the means chart side by side, large.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { hadeer: Hd, eslam: Es } = D;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const L = ['Hadeer', 'Eslam'],
    col = (i) => Ch.COL[1 - i];
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tTot = S.said('He compared totals'),
        tBut = S.said('But he played seven'),
        tSizes = S.said('When the groups are different'),
        tE = S.said('Eighty-four divided by seven'),
        tH = S.said('Sixty-five divided by five'),
        tFlip = S.said('Per game, the order flips'),
        tSug = S.said('Eslam suggests'),
        tReply = S.said('Aya does not reply');
      let s = Board.board(t, { label: 'The common mistake' });
      s += ink(t, 0.2, 88, 160, 'Comparing totals from groups of different sizes', J(56));
      // totals
      const o1 = { ...Ch.BIG, x: 260, y: 740, w: 560, h: 420, max: 90, tick: 10 };
      o1.labels = L;
      o1.ratio = 0.55;
      o1.yTitle = 'Total points';
      s += ink(t, tTot, 540, 270, 'Totals', { anchor: 'middle', ...J(52, W.RED_D) });
      s += Ch.axes(o1, W.fadeIn(t, tTot, 0.4));
      s += Ch.bars(
        o1,
        [Hd.total, Es.total],
        (i) => K.ease.io(K.prog(t, tTot + 0.3 + (1 - i) * 0.3, 0.7)),
        col,
      );
      [Hd, Es].forEach((P0, i) => {
        const x = o1.x + (o1.w / 2) * (i + 0.5);
        s += ink(t, tTot + 1 - i * 0.3, x, Ch.yOf(o1, P0.total) - 18, String(P0.total), {
          anchor: 'middle',
          ...J(56),
        });
        s += ink(t, tBut + i * 0.6, x, 880, `${P0.n} games`, {
          anchor: 'middle',
          ...J(44, W.BRASS_D),
        });
      });
      // means
      const o2 = { ...Ch.BIG, x: 1200, y: 740, w: 560, h: 420, max: 15, tick: 3 };
      o2.labels = L;
      o2.ratio = 0.55;
      o2.yTitle = 'Points per game';
      const k2 = W.fadeIn(t, tE, 0.5);
      if (k2 > 0) {
        s += ink(t, tE, 1480, 270, 'Per game (means)', { anchor: 'middle', ...J(52, W.GREEN_D) });
        s += Ch.axes(o2, k2);
        s += Ch.bars(
          o2,
          [Hd.mean, Es.mean],
          (i) => K.ease.io(K.prog(t, i ? tE + 0.4 : tH + 0.4, 0.7)),
          col,
        );
        [
          [Hd, tH],
          [Es, tE],
        ].forEach(([P0, at], i) => {
          const x = o2.x + (o2.w / 2) * (i + 0.5);
          s += ink(t, at + 0.8, x, Ch.yOf(o2, P0.mean) - 18, `${P0.total} ÷ ${P0.n} = ${P0.mean}`, {
            anchor: 'middle',
            ...J(44, i ? Ch.COL[0] : W.BRASS_D),
          });
        });
      }
      s += HUD.timedPill(t, 1300, 500, 'Different sizes: compare means, not totals', tSizes, {
        tone: 'brass',
        size: 36,
        out: tE - 0.2,
      });
      s += HUD.timedPill(t, 1480, 880, 'Per game, Hadeer is ahead.', tFlip, {
        tone: 'green',
        size: 40,
      });
      s += HUD.timedPill(t, 960, 270, 'Missed games are not zeros.', tReply + 0.2, {
        tone: 'dark',
        size: 40,
      });
      // one small kid at a time
      s += Board.kid(t, 'eslam', P('count', 'smug', -25), { x: 1830, h: 200, a: tTot, out: tBut });
      s += Board.kid(t, 'eslam', P('shrug', 'smug', -25), {
        x: 1830,
        h: 200,
        a: tSug,
        out: tReply - 0.2,
      });
      s += Board.kid(t, 'aya', P('armsFolded', 'deadpan', -25), { x: 1830, h: 200, a: tReply });
      return s;
    },
  });
})();
