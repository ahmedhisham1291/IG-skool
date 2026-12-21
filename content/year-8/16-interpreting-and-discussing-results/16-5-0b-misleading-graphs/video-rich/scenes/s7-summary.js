// Scene 7, summary: read the numbers, not the shapes; three points (a bar chart's axis starts at
// zero; equal steps, a title, labels and units; a picture twice as tall and twice as wide looks
// four times as big), as three large tiles. Payoff: the poster redrawn from zero, "8B: 8 more cups".
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const ST = D.stalls;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  // A small picture for each tile, inside the box x..x+w, bottom at y.
  const ICONS = [
    (x, y) => {
      const o = { x: x + 60, y, w: 300, h: 190, max: 80, tick: 20, noNumbers: true, sw: 4 };
      return (
        Ch.axes(o, 1) +
        Ch.bars(
          o,
          [ST.a, ST.b],
          () => 1,
          (i) => Ch.COL[i],
        ) +
        HUD.T(x + 40, y + 12, '0', { size: 36, fill: W.INK2 })
      );
    },
    (x, y) => {
      const o = { x: x + 90, y, w: 260, h: 190, max: 100, tick: 20, ts: 26, sw: 4 };
      return Ch.axes(o, 1);
    },
    (x, y) =>
      Ch.cup(x + 110, y, 80, 100, 1) +
      Ch.cup(x + 290, y, 160, 200, 1) +
      HUD.T(x + 440, y - 60, '× 4', { size: 48, fill: W.RED_D }),
  ];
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
      let s = Board.board(t, { label: t < tTue ? 'Summary' : 'Year 8 noticeboard' });
      const kp = 1 - W.fadeIn(t, tTue - 0.2, 0.5);
      if (kp > 0) {
        let a = ink(
          t,
          Math.min(tRead, 0.4),
          960,
          170,
          'Read the numbers, not the size of the bars.',
          {
            anchor: 'middle',
            ...J(56, W.BRASS_D),
          },
        );
        const tiles = [
          [
            tFirst,
            ['On a bar chart,', 'the axis starts at 0.'],
            ['A cut axis makes small', 'differences look big.'],
          ],
          [
            tSecond,
            ['Check the scale', 'and the labels.'],
            ['Equal gaps, equal steps;', 'a title; units.'],
          ],
          [
            tThird,
            ['A picture 2 × taller', 'and 2 × wider'],
            [`looks ${D.picture.area} times as big,`, 'not twice.'],
          ],
        ];
        tiles.forEach(([at, big, small], i) => {
          const k = W.fadeIn(t, at, 0.5);
          if (k <= 0) return;
          const x = 90 + i * 590;
          let c = `<rect x="${x}" y="240" width="560" height="670" rx="28" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="3"/>`;
          c += HUD.T(x + 40, 330, String(i + 1), { anchor: 'start', size: 80, fill: W.BRASS_D });
          big.forEach(
            (l, j) =>
              (c += HUD.T(x + 40, 410 + j * 54, l, { anchor: 'start', size: 44, fill: W.INK })),
          );
          small.forEach(
            (l, j) => (c += ink(t, at + 0.6, x + 40, 540 + j * 44, l, { size: 34, fill: W.INK2 })),
          );
          c += `<g opacity="${W.fadeIn(t, at + 1, 0.5).toFixed(3)}">${ICONS[i](x, 860)}</g>`;
          a += `<g opacity="${k.toFixed(3)}">${c}</g>`;
        });
        s += `<g opacity="${kp.toFixed(3)}">${a}</g>`;
      }
      // the payoff: the poster redrawn from zero
      const kf = W.fadeIn(t, tTue, 0.5);
      if (kf > 0) {
        const o = { ...Ch.BIG, x: 520, y: 790, w: 720, h: 560, max: 80, tick: 10 };
        o.yTitle = 'Cups sold';
        o.labels = ['8A', '8B'];
        o.ratio = 0.55;
        o.ls = 44;
        let a = HUD.T(880, 160, 'Juice sales at the charity fair', { size: 60, fill: W.INK });
        a += Ch.axes(o, 1);
        a += Ch.bars(
          o,
          [ST.a, ST.b],
          (i) => K.ease.io(K.prog(t, tTue + 0.5 + i * 0.4, 0.8)),
          (i) => Ch.COL[i],
        );
        a += ink(t, tSays, 880, 910, `8B: ${ST.more} more cups`, {
          anchor: 'middle',
          ...J(60, W.GREEN_D),
        });
        a += HUD.timedPill(t, 1560, 380, 'Still a win. Technically.', tTech, {
          tone: 'dark',
          size: 38,
        });
        s += `<g opacity="${kf.toFixed(3)}">${a}</g>`;
      }
      // one small kid at a time
      s += Board.kid(t, 'layla', P('present', 'proud', -25), {
        x: 1790,
        a: tTue + 0.4,
        out: tWin - 0.3,
      });
      s += Board.kid(t, 'yassin', by(t, [[0, P('handsOnHips', 'smug', -20)]]), {
        x: 1790,
        a: tWin,
      });
      return s;
    },
  });
})();
