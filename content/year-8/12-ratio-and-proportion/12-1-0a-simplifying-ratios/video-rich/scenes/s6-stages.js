// Scene 6, in stages: 96 : 72, ÷ 2, ÷ 4, ÷ 3. Each stage splits every bag again: 2, 8, 24 bags.
(() => {
  const { fair } = D;
  const W = Work;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tFair = S.said('For the school fair'),
        tR = S.said('The ratio of toffees'),
        tGo = S.said('Go in stages'),
        d1 = S.said('so divide both'),
        r1 = S.said('Forty-eight to'),
        d2 = S.said('Both divide by four'),
        g2 = S.said('So split every bag into four'),
        r2 = S.said('Twelve to nine'),
        d3 = S.said('Both divide by three'),
        g3 = S.said('So split every bag into three'),
        r3 = S.said('Four to three'),
        tNo = S.end('No.'),
        tSame = S.said('It took three');
      const g1 = S.said('That is two');
      let s = Board.board(t, { label: 'Big numbers: go in stages' });
      s += Party.ladder(t, {
        x: 440,
        y: 270,
        gap: 270,
        rh: 176,
        size: 112,
        divSize: 48,
        names: fair.names,
        nameSize: 38,
        namesAt: tR,
        rows: [
          { a: tR, v: fair.rows[0] },
          { a: r1, v: fair.rows[1] },
          { a: r2, v: fair.rows[2] },
          { a: r3, v: fair.rows[3], ok: tNo },
        ],
        divs: [
          { a: d1, k: fair.by[0] },
          { a: d2, k: fair.by[1] },
          { a: d3, k: fair.by[2] },
        ],
      });
      s += `<path d="M 880 90 V 900" stroke="${W.LINE}" stroke-width="3"/>`;
      const R = { x: 920, y: 190, w: 920, h: 600 };
      const at = [tFair, g1, g2, g3];
      const per = [1, 2, 4, 6];
      fair.bags.forEach((b, i) => {
        s += Party.grid(t, at[i], R, b, fair.names, fair.rows[i], {
          per: per[i],
          size: 92,
          out: at[i + 1],
        });
        s += Party.ink(t, at[i], 920, 160, b === 1 ? 'all the sweets' : `${b} bags, all the same`, {
          size: 54,
          out: at[i + 1],
        });
      });
      s += HUD.timedPill(t, 1380, 868, 'Three small steps, same answer', tSame, {
        size: 48,
        tone: 'green',
      });
      void tGo;
      return s;
    },
  });
})();
