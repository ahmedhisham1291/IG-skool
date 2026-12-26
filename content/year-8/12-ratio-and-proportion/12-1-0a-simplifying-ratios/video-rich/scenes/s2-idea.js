// Scene 2, the idea: a ratio compares two quantities, 18 : 24; packed into two equal bags the
// sweets do not change, so 18 : 24 is the same ratio as 9 : 12.
(() => {
  const { party } = D;
  const W = Work;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tDef = S.said('comparing two'),
        tCh = S.said('Layla has eighteen'),
        tTo = S.said('and twenty-four'),
        tSo = S.said('So the ratio'),
        tWrite = S.said('We write'),
        tDots = S.said('two dots'),
        tFirst = S.said('The chocolates come'),
        tTry = S.said("Now let's try"),
        tEvery = S.said('So for every'),
        tSame = S.said('The sweets did'),
        tEq = S.said('So eighteen to'),
        tSimp = S.said('To simplify a ratio');
      const [a, b] = party.n;
      let s = Board.board(t, { label: 'The idea' });
      s += Party.pack(t, {
        names: party.names,
        n: party.n,
        r: 30,
        cols: 12,
        R: { x: 90, y: 330, w: 1000, h: 540 },
        show: [tCh, tTo],
        steps: [
          [0, 0],
          [tTry + 1.2, 2],
        ],
      });
      s += Party.ink(t, tDef - 1, 88, 160, 'A ratio compares two or more quantities.', {
        size: 52,
      });
      s += Party.ink(t, tSo, 88, 240, 'chocolates : toffees', { size: 50, fill: W.BRASS_D });
      s += `<path d="M 1150 90 V 900" stroke="${W.LINE}" stroke-width="3"/>`;
      s += Party.ladder(t, {
        x: 1510,
        y: 330,
        gap: 300,
        rh: 240,
        size: 130,
        names: party.names,
        nameSize: 42,
        namesAt: tSo,
        rows: [
          { a: tWrite, v: [a, b], each: [tWrite, tDots + 0.5] },
          { a: tEq, v: [a / 2, b / 2], ok: tEq + 1.6 },
        ],
        divs: [{ a: tEq, k: 2 }],
      });
      const kr = W.fadeIn(t, tFirst, 0.4) * (1 - W.fadeIn(t, tTry, 0.4));
      if (kr > 0)
        s += `<g opacity="${kr.toFixed(3)}"><circle cx="1360" cy="286" r="104" fill="none" stroke="${W.BRASS}" stroke-width="6"/>${HUD.T(1360, 450, 'said first, written first', { size: 40, fam: 'Inter', fill: W.BRASS_D })}</g>`;
      s += HUD.timedPill(t, 1510, 700, 'Same sweets, same ratio', tSame, {
        size: 48,
        tone: 'green',
      });
      s += Party.ink(t, tSimp, 1510, 810, 'Simplify: smaller numbers,', {
        size: 44,
        anchor: 'middle',
      });
      s += Party.ink(t, tSimp + 1.6, 1510, 868, 'same comparison', { size: 44, anchor: 'middle' });
      void tEvery;
      return s;
    },
  });
})();
