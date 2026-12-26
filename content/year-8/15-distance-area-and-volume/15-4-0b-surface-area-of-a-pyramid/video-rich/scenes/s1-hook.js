// Scene 1, hook: a model pyramid, base side 30 cm, 20 cm tall, to cover with sand, 300 cm2 a bag. Omar
// uses the 20 and says seven bags; Layla measures 25 cm up a sloping face.
(() => {
  const W = Work;
  const { P, by } = St;
  const { model: Md, bag: Bg, wrong: Wr } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const t30 = S.said('with sides of thirty'),
        t20 = S.said('The pyramid is twenty'),
        tSand = S.said('They want'),
        tBag = S.said('One bag'),
        tOmar = S.said('Omar uses'),
        t7 = S.said('Seven bags'),
        tLay = S.said('But Layla'),
        t25 = S.said('It says twenty-five'),
        tSo = S.said('So which height'),
        tMany = S.said('And how many');
      let s = Pyr.room(t, 300) + Pyr.table(300);
      const F = Pyr.frame(90, 810, 17.5);
      const glass = W.fadeIn(t, t20, 0.5) * (1 - W.fadeIn(t, tLay, 0.5));
      s += Pyr.solid(F, Md, Pyr.NONE, 0, { fo: 1 - 0.5 * glass });
      const thin = t < tLay ? 1 : 0.55;
      s += `<g opacity="${thin}">${Pyr.inside(t, t20, F, Md, { col: Pyr.OUT, sw: 9 })}</g>`;
      s += Pyr.label(t, t30, F, [Md.a / 2, 0], 0, 48, `${Md.a} cm`, 'plain', 52);
      s += Pyr.label(t, t30 + 0.4, F, [Md.a, 0, Md.a / 2], 92, 30, `${Md.a} cm`, 'plain', 52);
      s += Pyr.label(
        t,
        t20 + 0.5,
        F,
        [Md.a / 2, Md.up * 0.42, Md.a / 2],
        92,
        0,
        `${Md.up} cm`,
        'plain',
        52,
      );
      // the ruler up the middle of the front face
      const kr = W.fadeIn(t, tLay + 0.6, 0.6);
      if (kr > 0) {
        const [x0, y0] = F.P(Md.a / 2, 0, 0),
          [x1, y1] = F.P(Md.a / 2, Md.up, Md.a / 2);
        const L = Math.hypot(x1 - x0, y1 - y0),
          deg = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
        let r = `<rect x="0" y="-34" width="${L.toFixed(1)}" height="34" fill="#FFE08A" stroke="${Pyr.OUT}" stroke-width="4"/>`;
        for (let i = 1; i < Md.h; i++)
          r += `<path d="M ${((i * L) / Md.h).toFixed(1)} 0 v ${i % 5 ? -10 : -19}" stroke="${Pyr.OUT}" stroke-width="3"/>`;
        s += `<g opacity="${kr.toFixed(3)}" transform="translate(${x0.toFixed(1)},${y0.toFixed(1)}) rotate(${deg.toFixed(2)})">${r}</g>`;
      }
      s += Pyr.label(
        t,
        t25,
        F,
        [Md.a / 4, Md.up / 2, Md.a / 4],
        -120,
        -70,
        `${Md.h} cm`,
        'red',
        60,
      );
      s += Pyr.bags(t, tBag, 1, 1190, 560, 130, 0);
      s += Pyr.pill(t, tBag + 0.3, 1520, 500, `1 bag: ${Bg.covers} cm²`, 'plain', 58);
      const gone = 1 - W.fadeIn(t, tLay, 0.4);
      if (gone > 0 && t > t7)
        s += `<g opacity="${gone.toFixed(3)}">${Pyr.bags(t, t7, Wr.bags, 1180, 690, 78, 104)}</g>`;
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 230, a: 0.2 });
      s += kid('omar', 1180, [
        [0, P('stand', 'happy', -20)],
        [tOmar, P('think', 'thinking', -20)],
        [t7, P('handsOnHips', 'smug', -10)],
        [t25, P('stand', 'surprised', -30)],
        [tSo, P('shrug', 'puzzled', -10)],
      ]);
      s += kid('layla', 1450, [
        [0, P('stand', 'happy', -25)],
        [tOmar, P('stand', 'listening', -30)],
        [tLay, P('point', 'explaining', -40)],
        [tSo, P('think', 'thinking', -20)],
      ]);
      s += kid('yassin', 1720, [
        [0, P('present', 'excited', -20)],
        [tSand, P('stand', 'happy', -25)],
        [tOmar, P('stand', 'listening', -30)],
        [tMany, P('shrug', 'puzzled', -20)],
      ]);
      const top = (a, text, tone, out) =>
        HUD.timedPill(t, 980, 130, text, a, { size: 62, tone, out });
      s += HUD.banner(t, 0.2, 'Surface area of a pyramid', {
        size: 66,
        y: 130,
        x: 980,
        out: tSand - 0.2,
      });
      s += top(t7, `${Wr.bags} bags?`, 'brass', tLay - 0.1);
      s += top(tSo, `${Md.up} cm or ${Md.h} cm?`, 'dark');
      return s;
    },
  });
})();
