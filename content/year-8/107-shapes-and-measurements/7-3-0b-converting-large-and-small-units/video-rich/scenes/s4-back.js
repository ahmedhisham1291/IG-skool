// Scene 4, from the base unit to a prefix: 384 000 000 m = 384 Mm and 6 200 000 000 000 m = 6.2 Tm.
(() => {
  const W = Work;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const a0 = S.said('The Moon is'),
        a1 = S.said('Divide by one'),
        a2 = S.said('and we have'),
        b0 = S.said('A space rock'),
        b1 = S.said('How many terametres'),
        b2 = S.said('One terametre is'),
        b3 = S.said('So we divide by'),
        b4 = S.said('It is six');
      let s = Board.board(t, { label: 'Base unit to a prefix' });
      const k = Circ.p(t, a0);
      s += `<g opacity="${k.toFixed(3)}"><rect x="1080" y="110" width="750" height="290" rx="22" fill="#17324F"/>${Un.stars(
        [
          [1130, 150, 4],
          [1330, 360, 5],
          [1500, 140, 4],
          [1700, 370, 4],
          [1790, 150, 5],
        ],
      )}${Un.earth(1220, 255, 80)}${Un.moon(1720, 255, 44)}<path d="M 1316 255 H 1662" stroke="#FCE7B0" stroke-width="5" stroke-dasharray="14 12"/></g>`;
      s += Un.m(t, a2, 1488, 232, `${D.moon.value} Mm`, 48, '#FCE7B0', { anchor: 'middle' });
      s += Circ.math(t, a0 + 0.4, 110, 210, `${D.moon.m} m`, 76);
      s += Circ.math(t, a1, 110, 320, '÷ 1 000 000', 68, W.BRASS_D);
      s += Circ.math(
        t,
        a2,
        110 + HUD.tw('÷ 1 000 000  ', 68),
        320,
        `= ${D.moon.value} Mm`,
        68,
        W.GREEN_D,
      );
      s += `<path d="M 80 440 H 1840" stroke="${W.LINE}" stroke-width="4" opacity="${Circ.p(t, b0 - 0.4).toFixed(3)}"/>`;
      s += `<g opacity="${Circ.p(t, b0).toFixed(3)}">${Un.rock(1600, 640, 130)}</g>`;
      s += Circ.math(t, b0 + 0.6, 110, 550, `${D.rock.m} m`, 76);
      s += Circ.math(t, b1, 110, 660, '= ? Tm', 68, W.INK, { out: b2 });
      s += Circ.math(t, b2, 110, 660, '1 Tm = 1 000 000 000 000 m', 62, W.SKY_D);
      s += Circ.math(t, b3, 110, 770, '÷ 1 000 000 000 000', 68, W.BRASS_D);
      s += Circ.math(
        t,
        b4,
        110 + HUD.tw('÷ 1 000 000 000 000  ', 68),
        770,
        `= ${D.rock.value} Tm`,
        76,
        W.GREEN_D,
      );
      return s;
    },
  });
})();
