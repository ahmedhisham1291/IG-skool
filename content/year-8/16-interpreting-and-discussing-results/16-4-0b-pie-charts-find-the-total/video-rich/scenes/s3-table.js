// Scene 3: the table. 360 / 60 = 6 degrees for each person, so 120 / 6 = 20 and 168 / 6 = 28. The check:
// 12 + 20 + 28 = 60.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tTab = S.said('Put everything'),
        c0 = S.said('Cheese seventy-two'),
        c1 = S.said('seventy-two degrees'),
        c2 = S.said('twelve people'),
        tT = S.said('The total is'),
        tT2 = S.said('and sixty people'),
        tHow = S.said('So how many'),
        tDiv = S.said('Three hundred and sixty divided'),
        t6 = S.said('is six'),
        tEach = S.said('Six degrees for'),
        k0 = S.said('Now chicken'),
        k1 = S.said('The angle is'),
        kd = S.said('One hundred and twenty divided'),
        k2 = S.said('is twenty people'),
        v0 = S.said('And vegetables'),
        v1 = S.said('One hundred and sixty-eight'),
        vd = S.said('Divided by six that'),
        v2 = S.said('that is twenty-eight'),
        tCh = S.said('Check'),
        tS = S.said('Twelve plus'),
        tA = S.said('And the three'),
        tFit = S.said('Everything fits'),
        tCat = S.said('and the cat');
      let s = Board.board(t);
      const at = [
        [c0, c1, c2],
        [k0, k1, k2],
        [v0, v1, v2],
        [tT, tT, tT2],
      ];
      s += St.table(t, {
        x: 90,
        y: 90,
        rh: 150,
        hh: 110,
        size: 64,
        hs: 44,
        cols: [
          { w: 360, head: 'pizza', at: tTab },
          { w: 290, head: 'angle', at: tTab },
          { w: 330, head: 'people', at: tTab },
        ],
        rows: [
          ['cheese', '72°', '12'],
          ['chicken', '120°', '20'],
          ['vegetables', '168°', '28'],
          ['total', '360°', '60'],
        ],
        at: (r, c) => at[r][c],
        hl: (r, c) => {
          if (r === 3) return t > tHow && t < k0 && c > 0 ? '#F6DC98' : '#F5F7FA';
          if (c === 2 && t > tS && t < tA) return '#BFE8D8';
          if (c === 1 && t > tA && t < tFit) return '#BFE8D8';
          return (r === 1 && t > k0 && t < v0) || (r === 2 && t > v0 && t < tCh) ? '#FBF4E6' : null;
        },
      });
      const pill = (a, out, y, txt, tone, size = 60) =>
        HUD.timedPill(t, 1480, y, txt, a, { tone, size, out });
      s += pill(0.6, tTab - 0.1, 160, 'the other two numbers?', 'dark', 56);
      s += pill(tHow, tDiv - 0.1, 160, 'how many degrees for 1?', 'dark', 54);
      s += pill(tDiv, t6 - 0.1, 160, '360° ÷ 60', 'brass', 68);
      s += pill(t6, tEach - 0.1, 160, '360° ÷ 60 = 6°', 'brass', 66);
      s += pill(tEach, null, 160, '1 person = 6°', 'brass', 68);
      s += pill(kd, k2 - 0.1, 340, '120 ÷ 6', 'sky', 66);
      s += pill(k2, v0 - 0.1, 340, '120 ÷ 6 = 20', 'green', 66);
      s += pill(vd, v2 - 0.1, 340, '168 ÷ 6', 'sky', 66);
      s += pill(v2, tCh - 0.1, 340, '168 ÷ 6 = 28', 'green', 66);
      s += pill(tS, tFit - 0.1, 340, '12 + 20 + 28 = 60', 'green', 58);
      s += pill(tA, tFit - 0.1, 480, 'the angles: 360°', 'green', 58);
      s += pill(tFit, null, 340, 'everything fits', 'green', 66);
      s += g(W.fadeIn(t, tCat), Draw.cat(1330, 930, 0.95, { look: 5 }));
      s += Board.kid(
        t,
        'hana',
        by(t, [
          [0, P('point', 'thinking', -20)],
          [tFit, P('cheer', 'happy', -10)],
        ]),
        { x: 1660, a: 0.4, h: 340 },
      );
      return s;
    },
  });
})();
