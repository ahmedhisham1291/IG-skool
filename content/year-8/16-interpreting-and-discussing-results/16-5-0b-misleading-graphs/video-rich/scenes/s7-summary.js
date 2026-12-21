// Scene 7, summary: read the numbers, not the shapes; three points (a bar chart's axis starts at
// zero; equal steps, a title, labels and units; a picture twice as tall and twice as wide looks
// four times as big). Payoff: the poster redrawn from zero, "8B: 8 more cups".
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const ST = D.stalls;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tRead = S.said('so read the numbers'),
        tFirst = S.said('First, on a bar chart'),
        tSecond = S.said('Second, check'),
        tThird = S.said('Third, a picture'),
        tTue = S.said('Tuesday'),
        tSays = S.said('It now says'),
        tWin = S.said('Yassin says'),
        tTech = S.said('Technically');
      const poses = {
        layla: by(t, [
          [0, P('stand', 'listening', 15)],
          [tTue, P('present', 'proud', 55)],
          [tWin, P('armsFolded', 'deadpan', 40)],
        ]),
        yassin: by(t, [
          [0, P('armsFolded', 'listening', 10)],
          [tTue, P('stand', 'listening', 10)],
          [tWin, P('handsOnHips', 'smug', -20)],
        ]),
        youssef: by(t, [
          [0, P('stand', 'listening', -20)],
          [tTech, P('shrug', 'deadpan', -20)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.5, 1.45, -5.2], to: [-0.6, 1.5, -5.8] });
      s += W.sheet(1020, 40, 840, 880, W.fadeIn(t, 0.2, 0.5));
      const kp = 1 - W.fadeIn(t, tTue - 0.2, 0.5);
      if (kp > 0) {
        let a = W.head(1060, 96, 'Summary', 'Misleading graphs', 1, { size: 40 });
        a += ink(t, tRead, 1060, 200, 'Read the numbers, not the size of the bars.', {
          fam: 'Jost',
          weight: 600,
          size: 34,
          fill: W.BRASS_D,
        });
        const pt = (n, at, y, l1, l2) =>
          ink(t, at, 1060, y, n, { fam: 'Jost', weight: 600, size: 44, fill: W.BRASS_D }) +
          ink(t, at, 1116, y, l1, { fam: 'Jost', weight: 600, size: 34 }) +
          ink(t, at + 0.6, 1116, y + 44, l2, { size: 26, fill: W.INK2 });
        a += pt(
          '1',
          tFirst,
          320,
          'On a bar chart, the axis starts at 0.',
          'A cut axis makes small differences look big.',
        );
        a += pt(
          '2',
          tSecond,
          470,
          'Check the scale and the labels.',
          'Equal gaps for equal steps; a title; units.',
        );
        a += pt(
          '3',
          tThird,
          620,
          'Pictures: 2 × taller and 2 × wider',
          `looks ${D.picture.area} times as big, not twice.`,
        );
        s += `<g opacity="${kp.toFixed(3)}">${a}</g>`;
      }
      const kf = W.fadeIn(t, tTue, 0.5);
      if (kf > 0) {
        const o = {
          x: 1260,
          y: 760,
          w: 460,
          h: 480,
          max: 80,
          tick: 10,
          yTitle: 'Cups sold',
          labels: ['8A', '8B'],
          ratio: 0.55,
        };
        let a = HUD.T(1060, 120, 'Juice sales at the charity fair', {
          anchor: 'start',
          size: 36,
          fill: W.INK,
        });
        a += Ch.axes(o, 1);
        a += Ch.bars(
          o,
          [ST.a, ST.b],
          (i) => K.ease.io(K.prog(t, tTue + 0.5 + i * 0.4, 0.8)),
          (i) => Ch.COL[i],
        );
        a += ink(t, tSays, 1490, 872, `8B: ${ST.more} more cups`, {
          anchor: 'middle',
          fam: 'Jost',
          weight: 600,
          size: 40,
          fill: W.GREEN_D,
        });
        a += HUD.timedPill(t, 1490, 200, 'Still a win. Technically.', tTech, {
          tone: 'dark',
          size: 30,
        });
        s += `<g opacity="${kf.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
