// Scene 8, your turn: 24 : 36 : 20 = 6 : 9 : 5 (divide by 4; 12 does not divide 20).
(() => {
  const { beads } = D;
  const W = Work;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tBox = S.said('A box holds'),
        tWr = S.said('Write the ratio'),
        tPause = S.end('work it out'),
        tBig = S.said('The biggest number'),
        a6 = S.end('by four is six'),
        a9 = S.end('by four is nine'),
        a5 = S.end('by four is five'),
        tEnd = S.said('So the ratio is six'),
        tTrap = S.said('Did you divide'),
        tNot = S.said('but not for');
      let s = Board.board(t, { label: 'Your turn' });
      const kq = W.fadeIn(t, tBox, 0.4);
      s += `<g opacity="${kq.toFixed(3)}"><rect x="90" y="150" width="760" height="600" rx="26" fill="#F3E8D6" stroke="${W.INK}" stroke-width="5"/></g>`;
      let y = 200;
      beads.names.forEach((nm, k) => {
        for (let i = 0; i < beads.n[k]; i++) {
          const kk = W.fadeIn(t, tBox + 0.6 + k * 1.3 + i * 0.03, 0.2);
          if (kk > 0)
            s += Party.thing(nm, 140 + (i % 12) * 60, y + Math.floor(i / 12) * 56, 23, kk);
        }
        y += Math.ceil(beads.n[k] / 12) * 56 + 26;
      });
      s += Party.ink(t, tWr, 90, 830, 'Write red : blue : green', { size: 56 });
      s += Party.ink(t, tWr + 1.8, 90, 900, 'in its simplest form.', { size: 56 });
      s += `<path d="M 910 90 V 900" stroke="${W.LINE}" stroke-width="3"/>`;
      s += Party.ladder(t, {
        x: 1395,
        y: 270,
        gap: 245,
        rh: 230,
        size: 136,
        divSize: 56,
        names: beads.names,
        nameSize: 46,
        rows: [
          { a: tBox + 0.8, v: beads.n, each: [0, 1, 2].map((k) => tBox + 0.8 + k * 1.3) },
          { a: a6 - 0.3, v: beads.out, each: [a6 - 0.3, a9 - 0.3, a5 - 0.3], ok: tEnd + 1.8 },
        ],
        divs: [{ a: tBig + 2.2, k: beads.h }],
      });
      s += HUD.pauseCard(t, tPause + 0.1, 5, 1400, 640);
      s += Party.ink(t, tTrap, 1400, 700, `÷ ${beads.trap} ?`, { size: 72, anchor: 'middle' });
      const mark = (a, x, text, fill) =>
        Party.ink(t, a, x, 790, text, { size: 60, anchor: 'middle', fam: 'Inter', fill });
      s += mark(tTrap + 1.8, 1180, '24 ✓', W.GREEN_D);
      s += mark(tTrap + 2.6, 1400, '36 ✓', W.GREEN_D);
      s += mark(tNot, 1620, '20 ✗', W.RED_D);
      s += Party.ink(t, tNot + 0.6, 1400, 870, '12 does not divide 20', {
        size: 52,
        anchor: 'middle',
        fill: W.RED_D,
      });
      return s;
    },
  });
})();
