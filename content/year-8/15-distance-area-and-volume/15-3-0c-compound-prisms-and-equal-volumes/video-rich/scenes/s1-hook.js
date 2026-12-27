// Scene 1, hook: a giant carton with a roof on the juice stand. Nadeen measures 8 and 5 and works out
// a box, 780 cm3. Mohamed sees that the corners next to the roof are empty.
(() => {
  const { P, by } = St;
  const { carton: C } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tCar = S.said('she found'),
        t10 = S.said('It is ten'),
        t6 = S.said('and six centimetres'),
        tTop = S.said('But the top'),
        tRoof = S.said('It has a roof'),
        tHow = S.said('She wants'),
        tNad = S.said('Nadeen takes'),
        t8 = S.said('The straight part'),
        t5 = S.said('The roof is five'),
        t13 = S.said('Eight plus five'),
        tBox = S.said('So it is ten'),
        t780 = S.said('Seven hundred and eighty'),
        tMoh = S.said('Mohamed looks'),
        tCor = S.said('There is no juice'),
        tReal = S.said('So how much really'),
        tDay = S.said('Today we');
      let s = Carton.stand(t, 600);
      const F = Wrap.frame(250, 880, 50);
      const k = K.pop(t, tCar, 0.6);
      if (k > 0) {
        s += `<g transform="translate(400,880) scale(${k.toFixed(3)}) translate(-400,-880)">${Carton.solid(F, C, { on: t > tTop && t < tHow ? 'roof' : '' })}</g>`;
        s += Carton.around(F, C, Carton.p(t, tBox), Carton.p(t, tCor));
      }
      const lab = (at, q, dx, dy, text, tone = 'plain', out) =>
        Wrap.label(t, at, F, q, dx, dy, text, tone, 52, out);
      s +=
        lab(t10, [C.w, 0, C.l / 2], 100, 30, `${C.l} cm`) +
        lab(t6, [C.w / 2, 0], 0, 30, `${C.w} cm`);
      s +=
        lab(t8, [0, C.h / 2], -95, 0, `${C.h} cm`) +
        lab(t5, [0, C.h + C.r / 2], -70, 0, `${C.r} cm`);
      const top = (at, text, tone, out, size = 62) =>
        HUD.timedPill(t, 1390, 260, text, at, { size, tone, out });
      s += HUD.banner(t, 0.2, "Hana's juice stand", { x: 1390, y: 280, size: 66, out: tTop - 0.2 });
      s += top(tRoof, 'a roof, like a little house', 'plain', tHow - 0.55);
      s += top(tHow, 'How much juice fits inside?', 'dark', t13 - 0.55);
      s += top(t13, `${C.h} + ${C.r} = ${C.high} cm high`, 'brass', tReal - 0.1);
      s += HUD.timedPill(t, 1390, 380, `${C.l} × ${C.w} × ${C.high}`, tBox, {
        size: 62,
        tone: 'brass',
        out: t780 - 0.05,
      });
      s += HUD.timedPill(t, 1390, 380, `${C.l} × ${C.w} × ${C.high} = ${C.box} cm³`, t780, {
        size: 62,
        tone: 'brass',
        out: tReal - 0.1,
      });
      s += HUD.timedPill(t, 1390, 490, 'empty corners', tCor, {
        size: 56,
        tone: 'red',
        out: tReal - 0.1,
      });
      s += top(tReal, 'How much really fits?', 'dark', null, 70);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 250, a: 0.2 });
      s += kid('hana', 1140, [
        [0, P('stand', 'happy', -25)],
        [tCar, P('present', 'excited', -40)],
        [tHow, P('think', 'thinking', -25)],
        [tNad, P('stand', 'listening', 30)],
        [tReal, P('shrug', 'puzzled', -15)],
      ]);
      s += kid('nadeen', 1400, [
        [0, P('stand', 'happy', -25)],
        [tNad, P('point', 'explaining', -40)],
        [t13, P('count', 'thinking', -20)],
        [t780, P('thumbsUp', 'proud', -15)],
        [tMoh, P('stand', 'listening', 30)],
        [tReal, P('think', 'thinking', -20)],
      ]);
      s += kid('mohamed', 1660, [
        [0, P('stand', 'happy', -25)],
        [tMoh, P('point', 'explaining', -40)],
        [tReal, P('stand', 'thinking', -25)],
      ]);
      return s;
    },
  });
})();
