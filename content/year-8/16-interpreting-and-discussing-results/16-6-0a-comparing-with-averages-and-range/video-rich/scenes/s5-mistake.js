// Scene 5, the common mistake: Eslam compared totals (84 against 65) from different numbers of
// games (7 and 5). Compare means: 84 / 7 = 12 and 65 / 5 = 13, and the order flips.
(() => {
  const W = Work;
  const { P, by, ink, verdict } = St;
  const { hadeer: Hd, eslam: Es } = D;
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
      const poses = {
        hadeer: by(t, [
          [0, P('armsFolded', 'listening', 15)],
          [tFlip, P('handsOnHips', 'smug', 15)],
          [tSug, P('armsFolded', 'deadpan', 30)],
        ]),
        eslam: by(t, [
          [0, P('count', 'smug', 10)],
          [tBut, P('stand', 'listening', 10)],
          [tFlip, P('stand', 'oops', 10)],
          [tSug, P('present', 'determined', -55)],
        ]),
        aya: by(t, [
          [0, P('armsFolded', 'listening', -20)],
          [tSizes, P('present', 'explaining', 55)],
          [tReply, P('armsFolded', 'deadpan', -30)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.6, 1.45, -4.8], to: [-0.5, 1.4, -4.4] });
      s += W.sheet(1020, 40, 840, 880, W.fadeIn(t, 0.2, 0.5));
      s += W.head(1060, 96, 'Common mistake', 'Comparing totals', W.fadeIn(t, 0.3), { size: 38 });
      const L = ['Hadeer', 'Eslam'],
        col = (i) => Ch.COL[1 - i];
      // totals
      const o1 = {
        x: 1140,
        y: 640,
        w: 280,
        h: 360,
        max: 90,
        tick: 10,
        labels: L,
        ratio: 0.55,
        ts: 18,
        yTitle: 'Total points',
        yt: 50,
      };
      s += ink(t, tTot, 1280, 252, 'Totals', {
        anchor: 'middle',
        fam: 'Jost',
        weight: 600,
        size: 32,
        fill: W.RED_D,
      });
      s += Ch.axes(o1, W.fadeIn(t, tTot, 0.4));
      s += Ch.bars(
        o1,
        [Hd.total, Es.total],
        (i) => K.ease.io(K.prog(t, tTot + 0.3 + (1 - i) * 0.3, 0.7)),
        col,
      );
      s += ink(t, tTot + 1, 1210, Ch.yOf(o1, Hd.total) - 12, String(Hd.total), {
        anchor: 'middle',
        fam: 'Jost',
        weight: 600,
        size: 28,
      });
      s += ink(t, tTot + 0.7, 1350, Ch.yOf(o1, Es.total) - 12, String(Es.total), {
        anchor: 'middle',
        fam: 'Jost',
        weight: 600,
        size: 28,
      });
      s += ink(t, tBut, 1210, 720, `${Hd.n} games`, {
        anchor: 'middle',
        size: 24,
        fill: W.BRASS_D,
        weight: 600,
      });
      s += ink(t, tBut, 1350, 720, `${Es.n} games`, {
        anchor: 'middle',
        size: 24,
        fill: W.BRASS_D,
        weight: 600,
      });
      // means
      const o2 = {
        x: 1580,
        y: 640,
        w: 240,
        h: 360,
        max: 15,
        tick: 3,
        labels: L,
        ratio: 0.55,
        ts: 18,
      };
      const k2 = W.fadeIn(t, tE, 0.5);
      if (k2 > 0) {
        s += ink(t, tE, 1700, 252, 'Per game (means)', {
          anchor: 'middle',
          fam: 'Jost',
          weight: 600,
          size: 32,
          fill: W.GREEN_D,
        });
        s += Ch.axes(o2, k2);
        s += Ch.bars(
          o2,
          [Hd.mean, Es.mean],
          (i) => K.ease.io(K.prog(t, i ? tE + 0.4 : tH + 0.4, 0.7)),
          col,
        );
        s += ink(t, tE + 0.8, 1640, 790, `${Es.total} ÷ ${Es.n} = ${Es.mean}`, {
          anchor: 'start',
          fam: 'Jost',
          weight: 600,
          size: 26,
          fill: Ch.COL[0],
        });
        s += ink(t, tH + 0.8, 1640, 750, `${Hd.total} ÷ ${Hd.n} = ${Hd.mean}`, {
          anchor: 'start',
          fam: 'Jost',
          weight: 600,
          size: 26,
          fill: W.BRASS_D,
        });
      }
      s += HUD.timedPill(t, 1440, 196, 'Different sizes: compare means, not totals', tSizes, {
        tone: 'brass',
        size: 24,
        out: tSug,
      });
      s += verdict(t, tFlip, 1060, 870, true, 'Per game, the order flips: Hadeer is ahead.', {
        size: 30,
      });
      s += HUD.timedPill(t, 1440, 196, 'Missed games are not zeros.', tReply + 0.2, {
        tone: 'dark',
        size: 28,
      });
      return s;
    },
  });
})();
