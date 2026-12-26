// Scene 5, with me: three numbers, 14 : 21 : 35, seven bags, 2 : 3 : 5.
(() => {
  const { school } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tHas = S.said('She has fourteen'),
        tR = S.said('The ratio is'),
        tQ = S.said('What is the biggest'),
        t7 = S.said('It is seven'),
        tBags = S.said('So Layla makes'),
        tDiv = S.said('Divide every number'),
        a2 = S.said('Two'),
        a3 = S.said('Three', a2),
        a5 = S.said('Five', a3),
        tEnd = S.said('So the ratio is two');
      let s = Board.board(t, { label: 'Do it with me: three numbers' });
      s += Party.ladder(t, {
        x: 640,
        y: 262,
        gap: 330,
        rh: 190,
        size: 120,
        divSize: 50,
        names: school.names,
        nameSize: 40,
        namesAt: tHas,
        rows: [
          { a: tR, v: school.n },
          { a: a2, v: school.out, each: [a2, a3, a5], ok: tEnd },
        ],
        divs: [{ a: tDiv, k: school.h }],
      });
      s += Party.ink(t, tQ, 1230, 210, 'What divides all three?', { size: 52, fill: Work.BRASS_D });
      s += Party.ink(t, t7, 1230, 310, 'The biggest is 7', { size: 64, fill: Work.GREEN_D });
      s += Party.ink(t, tBags, 1230, 400, '7 bags', { size: 64 });
      s += Party.pack(t, {
        names: school.names,
        n: school.n,
        r: 22,
        cols: 21,
        per: 7,
        size: 44,
        R: { x: 80, y: 500, w: 1760, h: 400 },
        show: [tHas, tHas + 1.3, tHas + 2.4],
        steps: [
          [0, 0],
          [tBags + 0.5, 7],
        ],
      });
      return s;
    },
  });
})();
