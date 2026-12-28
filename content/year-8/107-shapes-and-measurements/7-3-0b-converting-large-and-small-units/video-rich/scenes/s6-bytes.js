// Scene 6, bytes: KB, MB, GB, TB as powers of two, each 1024 times the one before; then the phone.
(() => {
  const W = Work;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('Computers use'),
        a1 = S.said('Their prefixes'),
        at = [
          S.said('One kilobyte'),
          S.said('the megabyte'),
          S.said('the gigabyte'),
          S.said('and the terabyte'),
        ],
        a2 = S.said('That is one thousand'),
        a3 = S.said('very close to'),
        a4 = S.said('Each one is'),
        c0 = S.said("Hussein's phone"),
        c1 = S.said('About two hundred'),
        c2 = S.said('So the phone'),
        c3 = S.said('That is sixty-four');
      let s = Board.board(t, { label: 'Bytes' });
      s += Circ.pill(t, a0, 1610, 150, 'bytes', 'dark', 52, a1);
      s += Circ.pill(t, a1, 1610, 150, 'powers of 2', 'dark', 52);
      const Y = (i) => 190 + i * 96;
      D.bytes.forEach((b, i) => {
        s += Un.m(t, at[i], 110, Y(i), `1 ${b.unit}`, 66, W.SKY_D);
        s += Un.m(t, i ? at[i] + 0.3 : S.said('two to the'), 330, Y(i), `= 2^{${b.e}} bytes`, 66);
        s += Un.m(t, i ? at[i] + 0.6 : a2, 800, Y(i), `= ${b.value}`, 60, W.GREEN_D);
      });
      s += Circ.pill(t, a3, 1290, 168, 'close to 1000', 'plain', 44, a4);
      for (let i = 0; i < 3; i++) {
        const k = Circ.p(t, a4 + i * 0.4);
        s += `<g opacity="${k.toFixed(3)}"><path d="M 1440 ${Y(i) - 18} C 1510 ${Y(i) - 18} 1510 ${Y(i + 1) - 26} 1452 ${Y(i + 1) - 26}" fill="none" stroke="${W.BRASS_D}" stroke-width="7" stroke-linecap="round"/><path d="M 1470 ${Y(i + 1) - 40} L 1446 ${Y(i + 1) - 26} L 1470 ${Y(i + 1) - 12}" fill="none" stroke="${W.BRASS_D}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${HUD.T(1520, (Y(i) + Y(i + 1)) / 2 - 6, '× 1024', { anchor: 'start', size: 46, fill: W.BRASS_D })}</g>`;
      }
      s += `<path d="M 80 545 H 1840" stroke="${W.LINE}" stroke-width="4" opacity="${Circ.p(t, c0 - 0.3).toFixed(3)}"/>`;
      s += `<g opacity="${Circ.p(t, c0).toFixed(3)}">${Un.phone(130, 580, 180, 325)}</g>`;
      s += Circ.math(t, c0 + 0.6, 220, 762, '256 GB', 42, W.INK, { anchor: 'middle' });
      s += Circ.math(t, c1, 420, 650, '1 GB: about 250 songs', 64);
      s += Circ.math(t, c2, 420, 760, '256 × 250', 72);
      s += Circ.math(t, c3, 420, 870, `= ${D.songs.all} songs`, 80, W.GREEN_D);
      return s;
    },
  });
})();
