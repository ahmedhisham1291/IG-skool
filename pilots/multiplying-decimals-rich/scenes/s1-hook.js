// Scene 1, the hook: Omar comes into a fabric shop in Cairo for cloth for his team's banner.
// 34 pounds a metre, 2.5 metres: 34 × 2.5. How do we multiply by a decimal?
(() => {
  const { ease, prog, mix, pop } = K;
  const c = D.cloth;
  const X0 = -0.2; // where the ruler's 0 is on the counter

  Lesson.add({
    id: 's1',
    lead: 0.8,
    lines: [
      'This is Omar.',
      'His football team needs a new banner.',
      { text: 'So he comes to a fabric shop in Cairo.', hold: 0.6 },
      'He wants this blue cloth.',
      { text: 'It costs thirty-four pounds a metre.', hold: 0.4 },
      { text: 'Omar needs two and a half metres. That is two point five.', hold: 1.4 },
      { text: 'So the price is thirty-four times two point five.', hold: 0.4 },
      { text: 'But how do we multiply by a decimal?', hold: 0.6 },
      { text: 'Today we find out.', hold: 0.8 },
    ],
    draw(t, S) {
      const tBanner = S.said('needs a new banner'),
        tShop = S.said('So he comes'),
        tWants = S.said('He wants'),
        tCost = S.said('It costs'),
        tNeeds = S.said('Omar needs'),
        tDec = S.said('That is two point five'),
        tPrice = S.said('So the price'),
        tHow = S.said('But how'),
        tToday = S.said('Today we');
      // camera: the shop wide, then in to the counter for the cloth
      const k1 = ease.io(prog(t, tWants - 0.6, 2.2));
      const C = W3.cam({
        pos: mix([3.0, 2.2, -4.6], [1.9, 3.0, -3.7], k1),
        tgt: mix([3.2, 1.3, 2.2], [1.9, 0.85, 1.4], k1),
        fov: 44,
        cx: 960,
      });
      // Omar walks in from the door, then stands by the counter
      const walkK = ease.io(prog(t, 0.2, 3.0));
      const ox = mix([7.6], [4.35], walkK)[0],
        oz = mix([2.6], [0.25], walkK)[0];
      const b = Cast.blink(t, 3.1, 0.5);
      let pose;
      if (walkK > 0 && walkK < 1)
        pose = Critters.travel(C, ox, oz, [-0.82, -0.57], t, { walk: true, prefer: -1 });
      else if (t < tShop) pose = { ...Cast.pose('wave'), face: 'happy', blink: b, turn: -20 };
      else if (t < tNeeds) pose = { ...Cast.pose('point'), face: 'happy', blink: b, turn: -30 };
      else if (t < tPrice)
        pose = { ...Cast.pose('count'), face: 'explaining', blink: b, turn: -20 };
      else if (t < tHow) pose = { ...Cast.pose('thumbsUp'), face: 'happy', blink: b, turn: -20 };
      else if (t < tToday) pose = { ...Cast.pose('shrug'), face: 'confused', blink: b };
      else pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      const om = Critters.omar(C, ox, oz, pose, 1.45);
      // the cat sleeps on the end of the counter, wakes at the question
      const awake = t > tHow + 0.4;
      const cat = Cat.at(C, 3.55, 1.45, 0.55, t, {
        y: 1,
        state: awake ? 'sit' : 'sleep',
        flip: true,
        wide: awake && t < tToday,
        tilt: awake ? -12 : 0,
        front: 0.2,
      });
      // cloth: unrolls to 2.5 m along the brass ruler
      const u = (c.B / 10) * ease.io(prog(t, tDec + 0.2, 2.2));
      let s =
        Pl.shop(C, t) +
        W3.paint([
          ...Pl.shopProps(C, t),
          Pl.onCounter(C, Pl.ruler(C, X0, 3) + Pl.cloth(C, X0, u) + cat.svg),
          om,
        ]);
      // the price tag on the roll
      s += Pl.tag(C, X0 - 0.75, 1.8, 0.9, `${c.a} pounds`, 'a metre', pop(t, tCost, 0.5), {
        scale: 0.8,
      });
      // the length label above the unrolled cloth
      if (t > tDec + 2.2) {
        const p = C.P(X0 + u / 2, 1.0, 1.25);
        s += HUD.pill(p.x, p.y, `${c.b} m`, pop(t, tDec + 2.2, 0.5), {
          ...HUD.tones.sky,
          size: 52,
        });
      }
      if (t > tWants && t < tWants + 3) {
        const p = C.P(X0 + 0.1, 1.45, 1.2);
        s += HUD.bubble(
          t,
          tWants + 0.1,
          'This one!',
          om.head.x - 40,
          om.head.y - 110,
          om.head.x - 10,
          om.head.y - 10,
          { out: tWants + 2.6, size: 46 },
        );
        void p;
      }
      s += HUD.bubble(
        t,
        tHow + 0.6,
        'Mrrow?',
        cat.head.x - 190,
        cat.head.y - 40,
        cat.head.x,
        cat.head.y,
        { out: tToday, size: 44 },
      );
      // the question card
      const g = HUD.C;
      s += HUD.card(t, {
        a: tPrice,
        x: 1300,
        y: 40,
        w: 580,
        title: 'Price of the cloth',
        big: { text: '? pounds', colour: g.brass, a: tPrice },
        rows: [
          {
            a: tPrice,
            segs: [
              [`${c.a} × `, g.white],
              [c.b, g.successInk],
            ],
          },
          {
            a: tHow,
            size: 40,
            gap: 26,
            segs: [
              [`${c.a} × ${c.b}`, g.white],
              ['  ?', g.brass],
            ],
          },
        ],
      });
      s += HUD.banner(t, tToday, 'Multiplying decimals', { size: 76, y: 150, x: 640 });
      if (tBanner > 0 && t > tBanner && t < tShop + 1) {
        // a little team flag in Omar's thought
        s += HUD.bubble(
          t,
          tBanner + 0.1,
          'Go team 7!',
          om.head.x - 60,
          om.head.y - 120,
          om.head.x - 10,
          om.head.y - 10,
          { out: tShop + 0.8, size: 46 },
        );
      }
      return s;
    },
  });
})();
