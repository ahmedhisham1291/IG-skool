// Scene 3, the first way: the cuboid 480 cm3, the roof 150 cm3, together 630 cm3.
(() => {
  const W = Work;
  const { carton: C } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const a0 = S.said('It is ten'),
        a1 = S.said('six wide'),
        a2 = S.said('and eight'),
        a3 = S.said('Ten times six'),
        a4 = S.said('Sixty times'),
        b0 = S.said('Now the roof'),
        b1 = S.said('Its base'),
        b2 = S.said('and its height'),
        b3 = S.said('A half'),
        b4 = S.said('is fifteen'),
        b5 = S.said('Now times the length'),
        b6 = S.said('Fifteen times ten'),
        c0 = S.said('Add the two'),
        c1 = S.said('Four hundred and eighty plus'),
        c2 = S.said('The carton holds');
      let s = Carton.stand(t, 600);
      const F = Wrap.frame(290, 885, 46),
        up = 1.6;
      s += Carton.solid(F, C, {
        lift: up * (1 - K.ease.io(K.prog(t, c2, 0.8))),
        on: t < b0 ? 'body' : t < c0 ? 'roof' : '',
      });
      const lab = (at, q, dx, dy, text, tone = 'plain', out) =>
        Wrap.label(t, at, F, q, dx, dy, text, tone, 50, out);
      s +=
        lab(a0, [C.w, 0, C.l / 2], 95, 28, `${C.l} cm`) +
        lab(a1, [C.w / 2, 0], 0, 28, `${C.w} cm`) +
        lab(a2, [0, C.h / 2], -90, 0, `${C.h} cm`);
      s += lab(a4 + 1.6, [C.w / 2, C.h / 2], 0, 0, `${C.cuboid} cm³`, 'brass');
      const y = C.h + up;
      if (t < c2)
        s += Wrap.seg(t, b2, F, [C.w / 2, y, 0], [C.w / 2, y + C.r, 0], {
          col: Wrap.OUT,
          dash: '16 12',
          sw: 7,
        });
      s +=
        lab(b1, [C.w / 2, y], -10, 34, `${C.w} cm`, 'plain', c0 - 0.2) +
        lab(b2 + 0.3, [0, y + C.r * 0.6], -40, 0, `${C.r} cm`, 'plain', c2 - 0.2);
      s += lab(b6 + 1.4, [C.w * 0.72, y + 1.6, C.l / 2], 40, -40, `${C.roof} cm³`, 'sky', c2 - 0.2);
      s += Wrap.card(1, 1090, 40, 780, 870);
      s += Carton.rows(
        t,
        1130,
        130,
        [
          [0.3, 'the cuboid', 56, W.INK2],
          [a3, `${C.l} × ${C.w} = ${C.floor}`, 62],
          [a4, `${C.floor} × ${C.h} = ${C.cuboid} cm³`, 66, W.BRASS_D],
          [b0, 'the roof', 56, W.INK2],
          [b3, `½ × ${C.w} × ${C.r} = ${C.tri} cm²`, 62],
          [b6, `${C.tri} × ${C.l} = ${C.roof} cm³`, 66, W.SKY_D],
          [c0, 'add the two parts', 56, W.INK2],
          [c1, `${C.cuboid} + ${C.roof}`, 62],
          [c1 + 2.2, `= ${C.total} cm³`, 92, W.GREEN_D],
        ],
        93,
      );
      void b4;
      void b5;
      return s;
    },
  });
})();
