// Scene 4, with me: four more sets of data for the wall, one tile each. Grouped data: two
// frequency polygons on one grid. Every score: a back-to-back stem-and-leaf diagram. Two
// measurements of each student: a scatter graph. Change over time: two time series graphs.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Cp;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tFour = S.said('Four more sets'),
        tAsk = S.said('Each time, ask'),
        tiles = [
          {
            a: S.said('One: journey'),
            w: S.said('We want to compare the shapes'),
            c: S.said('So, two frequency'),
            data: ['Grouped data:', 'journey times'],
            want: ['compare', 'the shapes'],
            name: ['Two frequency', 'polygons'],
            draw: (x, y, u) => Cp.polygons(x + 510, y + 340, 340, 250, u),
          },
          {
            a: S.said('Two: quiz'),
            w: S.said('and we want to see every'),
            c: S.said('So, a back-to-back'),
            data: ['Quiz scores:', '10 from each'],
            want: ['see every', 'score'],
            name: ['Back-to-back', 'stem-and-leaf'],
            draw: (x, y, u) => Cp.backToBack(x + 620, y + 140, 66, 50, u),
          },
          {
            a: S.said('Three: the distance'),
            w: S.said('and we want to see if'),
            c: S.said('So, a scatter'),
            data: ['Two measurements:', 'distance and time'],
            want: ['see if they', 'are related'],
            name: ['Scatter graph'],
            draw: (x, y, u) => Cp.scatter(x + 510, y + 340, 340, 280, u),
          },
          {
            a: S.said('Four: the number'),
            w: S.said('We want to compare the change'),
            c: S.said('So, two time'),
            data: ['Bus riders,', 'month by month'],
            want: ['compare change', 'over time'],
            name: ['Two time', 'series graphs'],
            draw: (x, y, u) => Cp.series(x + 500, y + 355, 360, 260, u),
          },
        ];
      let s = Board.board(t, {});
      const k0 = 1 - W.fadeIn(t, tiles[0].a - 0.3, 0.4);
      if (k0 > 0) {
        let a = HUD.banner(t, 0.2, 'Your go, with me', { size: 64, y: 160 });
        a += ink(t, tFour, 960, 330, 'Four more sets of data', { anchor: 'middle', ...J(60) });
        a += ink(t, tAsk, 960, 450, '1  What is the data?', {
          anchor: 'middle',
          ...J(64, W.SKY_D),
        });
        a += ink(t, tAsk + 1.2, 960, 550, '2  What do we want to see?', {
          anchor: 'middle',
          ...J(64, W.BRASS_D),
        });
        a += Board.kid(t, 'rehab', P('count', 'explaining', 0), { x: 960, h: 260, a: tFour });
        s += `<g opacity="${k0.toFixed(3)}">${a}</g>`;
      }
      tiles.forEach((T, i) => {
        const k = W.fadeIn(t, T.a, 0.4);
        if (k <= 0) return;
        const x = 64 + (i % 2) * 904,
          y = 44 + Math.floor(i / 2) * 446,
          on = t < (tiles[i + 1]?.a ?? S.dur);
        s += Cp.panel(x, y, 888, 434, k, on);
        T.data.forEach(
          (l, j) => (s += ink(t, T.a + 0.2, x + 28, y + 62 + j * 50, l, J(42, W.SKY_D))),
        );
        T.want.forEach(
          (l, j) => (s += ink(t, T.w, x + 28, y + 190 + j * 46, l, { size: 38, fill: W.INK2 })),
        );
        T.name.forEach(
          (l, j) => (s += ink(t, T.c + 0.2, x + 28, y + 326 + j * 56, l, J(48, W.GREEN_D))),
        );
        const kc = W.fadeIn(t, T.c, 0.4);
        if (kc > 0)
          s += `<g opacity="${kc.toFixed(3)}">${T.draw(x, y, K.ease.io(K.prog(t, T.c + 0.3, 1.8)))}</g>`;
        // which line is which
        if (i === 0 || i === 3) {
          s += ink(t, T.c + 0.6, x + 540, y + 56, 'North', J(38, Cp.NC));
          s += ink(t, T.c + 0.6, x + 680, y + 56, 'South', J(38, Cp.ST));
        }
      });
      return s;
    },
  });
})();
