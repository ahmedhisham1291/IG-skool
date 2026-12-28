// Scene 7, put units in order: 3 kg, 3 µg, 3 t, 3 mg, 3 g. The number is the same, so only the units
// are compared, smallest first.
(() => {
  const W = Work;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a = [
          S.said('Three kilograms'),
          S.said('three micrograms'),
          S.said('three tonnes'),
          S.said('three milligrams'),
          S.said('and three grams'),
        ],
        b0 = S.said('The number is'),
        b1 = S.said('So we only'),
        go = {
          µg: S.said('A microgram is'),
          mg: S.said('Then the milligram'),
          g: S.said('Then the gram'),
          kg: S.said('Then the kilogram'),
          t: S.said('And the largest'),
        },
        c0 = S.said('Start with'),
        sz = {
          µg: [S.said('one millionth of'), '{1|1 000 000} g'],
          mg: [S.said('one thousandth of'), '{1|1000} g'],
          g: [S.said('Then the gram') + 0.8, 'no prefix'],
          kg: [S.said('one thousand grams'), '1000 g'],
          t: [S.said('one million grams'), '1 000 000 g'],
        };
      let s = Board.board(t, { label: 'Smallest first' });
      const X = (i) => 250 + i * 355,
        CW = 270;
      s += `<path d="M 100 625 H 1810" stroke="${W.LINE}" stroke-width="8" stroke-linecap="round" opacity="${Circ.p(t, c0).toFixed(3)}"/>`;
      s += St.ink(t, c0, 110, 375, 'smallest', { size: 44, fill: W.BRASS_D });
      s += St.ink(t, c0, 1810, 375, 'largest', { size: 44, fill: W.BRASS_D, anchor: 'end' });
      D.masses.forEach((q, i) => {
        const k = Circ.p(t, a[i]);
        if (k <= 0) return;
        const j = D.order.indexOf(q.unit),
          u = K.ease.io(K.prog(t, go[q.unit], 0.8));
        const x = X(i) + (X(j) - X(i)) * u,
          y = 230 + (510 - 230) * u,
          hot = t > go[q.unit];
        s += `<g opacity="${k.toFixed(3)}"><rect x="${x - CW / 2}" y="${y - 90}" width="${CW}" height="150" rx="24" fill="${hot ? '#E6F5EF' : '#F5F7FA'}" stroke="${hot ? W.GREEN_D : W.BRASS}" stroke-width="6"/></g>`;
        s += Circ.math(t, a[i], x - 64, y + 14, '3', 84, W.INK, { anchor: 'end' });
        s += Circ.math(t, a[i], x - 40, y + 14, q.unit, 84, t > b1 ? W.SKY_D : W.INK);
        const [zt, text] = sz[q.unit];
        s += Circ.math(t, zt, X(j), 700, `1 ${q.unit}${q.unit === 'g' ? ':' : ' ='}`, 44, W.INK2, {
          anchor: 'middle',
        });
        s += Circ.math(t, zt, X(j), 810, text, 48, W.GREEN_D, { anchor: 'middle' });
      });
      s += Circ.pill(t, b0, 700, 400, 'always 3', 'plain', 54, c0);
      s += Circ.pill(t, b1, 1220, 400, 'compare the units', 'dark', 54, c0);
      return s;
    },
  });
})();
