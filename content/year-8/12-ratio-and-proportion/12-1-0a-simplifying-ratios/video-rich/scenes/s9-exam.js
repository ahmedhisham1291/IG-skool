// Scene 9, exam question on the order: 28 red and 12 white roses; white : red is 12 : 28 = 3 : 7.
(() => {
  const { roses } = D;
  const W = Work;
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const tG = S.said('A garden has'),
        tQ = S.said('Write the ratio'),
        tLook = S.said('Look at the order'),
        tSo = S.said('So we write'),
        tH = S.said('The highest common'),
        a3 = S.end('by four is three'),
        a7 = S.end('by four is seven'),
        tEnd = S.said('White to red is'),
        tNot = S.said('Seven to three'),
        tDiff = S.said('That answers');
      let s = Board.board(t, { label: 'Exam question' });
      s += Party.ink(t, tG, 90, 170, 'A garden has 28 red roses and 12 white roses.', {
        size: 52,
        fam: 'Inter',
        weight: 500,
      });
      s += Party.ink(
        t,
        tQ,
        90,
        245,
        'Write the ratio of white roses to red roses in its simplest form.',
        { size: 52, fam: 'Inter', weight: 500 },
      );
      const u = K.ease.io(K.prog(t, tLook, 0.8));
      if (u > 0) {
        const x0 = 90 + HUD.tw('Write the ratio of ', 52, 500, 'Inter'),
          x1 = x0 + HUD.tw('white roses to red roses', 52, 500, 'Inter');
        s += `<path d="M ${x0} 264 H ${x0 + (x1 - x0) * u}" stroke="${W.BRASS}" stroke-width="8" stroke-linecap="round"/>`;
      }
      const [w, rd] = roses.n;
      for (let i = 0; i < rd; i++) {
        const k = W.fadeIn(t, tG + 0.8 + i * 0.03, 0.2);
        if (k > 0)
          s += Party.thing('redRoses', 150 + (i % 7) * 100, 380 + Math.floor(i / 7) * 88, 36, k);
      }
      for (let i = 0; i < w; i++) {
        const k = W.fadeIn(t, tG + 2.4 + i * 0.04, 0.2);
        if (k > 0)
          s += Party.thing('whiteRoses', 150 + (i % 7) * 100, 760 + Math.floor(i / 7) * 88, 36, k);
      }
      s += `<path d="M 900 310 V 900" stroke="${W.LINE}" stroke-width="3"/>`;
      s += Party.ladder(t, {
        x: 1380,
        y: 480,
        gap: 330,
        rh: 210,
        size: 140,
        divSize: 60,
        names: ['white', 'red'],
        nameSize: 50,
        namesAt: tLook + 1.2,
        rows: [
          { a: tSo, v: roses.n },
          { a: a3 - 0.3, v: roses.out, each: [a3 - 0.3, a7 - 0.3], ok: tEnd + 1 },
        ],
        divs: [{ a: tH + 1.6, k: roses.h }],
      });
      s += Party.ink(t, tNot, 1380, 850, '7 : 3 is red : white', {
        size: 60,
        anchor: 'middle',
        fill: W.RED_D,
      });
      s += Party.ink(t, tDiff, 1380, 912, 'a different question', {
        size: 42,
        anchor: 'middle',
        fam: 'Inter',
        fill: W.INK2,
      });
      return s;
    },
  });
})();
