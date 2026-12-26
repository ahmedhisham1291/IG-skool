// Scene 4, the short way: 2, 3 and 6 are common factors of 18 and 24; the highest one is 6, so
// divide both numbers by 6.
(() => {
  const { party, works } = D;
  const W = Work;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tAll = S.said('Two, three and six'),
        tCF = S.said('We call them'),
        tBig = S.said('Six is the biggest'),
        tH = S.said('It is the highest'),
        tWr = S.said('Write the ratio'),
        tDiv = S.said('Divide both'),
        t3 = S.end('by six is three'),
        t4 = S.end('by six is four'),
        tDone = S.said('Three to four'),
        tWhy = S.said('Why divide both'),
        tBec = S.said('Because both');
      let s = Board.board(t, { label: 'The short way' });
      works.forEach((v, i) => {
        const x = 230 + i * 210,
          k = K.pop(t, tAll + i * 0.35, 0.4),
          top = v === party.h && t >= tBig;
        if (k <= 0) return;
        s += `<g transform="translate(${x},220) scale(${k.toFixed(3)})"><circle r="82" fill="${top ? '#E3F6EF' : '#FFFFFF'}" stroke="${top ? W.GREEN_D : W.INK}" stroke-width="${top ? 8 : 4}"/>${HUD.T(0, 34, String(v), { size: 96, fill: top ? W.GREEN_D : W.INK })}</g>`;
      });
      s += Party.ink(t, tCF, 150, 380, 'common factors of 18 and 24', { size: 50 });
      s += Party.ink(t, tH, 150, 455, 'highest common factor: 6', { size: 56, fill: W.GREEN_D });
      s += `<path d="M 960 90 V 900" stroke="${W.LINE}" stroke-width="3"/>`;
      s += Party.ladder(t, {
        x: 1420,
        y: 340,
        gap: 330,
        rh: 330,
        size: 170,
        divSize: 66,
        names: party.names,
        nameSize: 44,
        rows: [
          { a: tWr, v: party.n },
          { a: t3 - 0.3, v: party.out, each: [t3 - 0.3, t4 - 0.3], ok: tDone },
        ],
        divs: [{ a: tDiv, k: party.h }],
      });
      s += Party.ink(t, tWhy, 1420, 820, 'Why the same number?', {
        size: 46,
        anchor: 'middle',
        fill: W.BRASS_D,
      });
      s += Party.ink(t, tBec, 1420, 882, 'Both kinds go into the same 6 bags.', {
        size: 46,
        anchor: 'middle',
      });
      s += Party.grid(t, tWhy, { x: 90, y: 510, w: 820, h: 400 }, party.h, party.names, party.out, {
        per: 3,
        size: 66,
      });
      return s;
    },
  });
})();
