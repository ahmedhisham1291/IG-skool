// Scene 3, worked fully: 3 bags work, 4 leave two chocolates over, 5 fail too, 6 work, and 3 : 4
// cannot be split again, so six bags is the most and 3 : 4 is the simplest form.
(() => {
  const { party } = D;
  const W = Work;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const t3 = S.said("Let's try three"),
        ok3 = S.said('It works'),
        t4 = S.said('Try four bags'),
        no4 = S.said('So four bags'),
        t5 = S.said('Five bags fails'),
        t6 = S.said('Try six bags'),
        in6 = S.said('Three chocolates and'),
        tAgain = S.said('Can we split'),
        tNo = S.said('No number bigger'),
        tMost = S.said('Six bags is the most'),
        tEnd = S.said('The ratio in its');
      let s = Board.board(t, { label: 'How many bags can Layla make?' });
      s += Party.pack(t, {
        names: party.names,
        n: party.n,
        r: 30,
        per: 5,
        size: 54,
        R: { x: 80, y: 130, w: 1180, h: 640 },
        ribbon: tMost,
        steps: [
          [0, 2],
          [t3, 3],
          [t4 + 0.6, 4],
          [t5, 5],
          [t6 + 0.4, 6],
        ],
      });
      s += `<path d="M 1310 90 V 900" stroke="${W.LINE}" stroke-width="3"/>`;
      const tries = [
        [0, 2, true, 0],
        [t3, 3, true, ok3],
        [t4, 4, false, no4],
        [t5, 5, false, t5 + 0.8],
        [t6, 6, true, in6],
      ];
      tries.forEach(([a, b, ok, mark], i) => {
        const y = 170 + i * 78;
        s += Party.ink(t, a, 1370, y, `${b} bags`, { size: 60 });
        s += Party.ink(t, mark, 1585, y, ok ? '✓ fair' : '✗ left over', {
          size: 48,
          fam: 'Inter',
          fill: ok ? W.GREEN_D : W.RED_D,
        });
      });
      s += Party.ink(t, tAgain, 1370, 590, 'Split 3 and 4 again?', { size: 46, fill: W.BRASS_D });
      s += Party.ink(t, tNo, 1370, 650, 'Only 1 divides both.', { size: 46 });
      s += Party.ladder(t, {
        x: 1590,
        y: 830,
        gap: 200,
        size: 120,
        names: party.names,
        nameSize: 34,
        namesAt: tEnd,
        rows: [{ a: tEnd, v: party.out, ok: tEnd + 1.2 }],
      });
      return s;
    },
  });
})();
