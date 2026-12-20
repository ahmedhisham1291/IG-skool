// Scene 5, do it with me: Teta's feteer is 30 cm across. That is the diameter: halve it first,
// r = 15 cm. A = π × 15² = π × 225 = 225π cm²; with the π button 706.858… ≈ 706.9 cm².
(() => {
  const { ease, prog, mix, pop } = K;
  const F = D.feteer;
  const TY = 76,
    R = F.r,
    CX = -24,
    CZ = 0;

  // shared with scenes 6 and 8: the kitchen, Omar at the table and the whole feteer
  function kitchenShot(t, C, pose, o = {}) {
    let s = Places.kitchen(C, t);
    const om = Critters.omar(C, -62, 66, pose, 150, { y: -40 }); // sitting: his chair is hidden by the table
    s += om.svg + Places.lantern(C, t, 20, 30);
    s += Places.table(C, t, { trayX: CX });
    s +=
      Places.plate(C, 46, -8) +
      Places.dates(C, 26, 34) +
      Places.teaGlass(C, 50, 30) +
      Places.teaGlass(C, 60, 22) +
      Places.honeyJar(C, -70, 30);
    if (o.under) s += o.under;
    if (o.feteer !== false) s += Round.wholeFeteer(C, CX, CZ, TY + 0.6, R, 8, 0);
    return { s, om };
  }
  // a measured line across the feteer, just above its top
  function measure(C, pts, col, k) {
    if (k <= 0) return '';
    const a = pts[0],
      b = pts[1];
    const e = [a[0] + (b[0] - a[0]) * k, a[1], a[2] + (b[2] - a[2]) * k];
    return (
      C.line(
        [a, e],
        `stroke="${col}" stroke-width="20" stroke-linecap="round" opacity="0.35" filter="url(#glow)"`,
      ) + C.line([a, e], `stroke="${col}" stroke-width="8" stroke-linecap="round"`)
    );
  }
  window.Kitchen = { kitchenShot, measure, CX, CZ, R, TY };

  Lesson.add({
    id: 's5',
    lines: [
      'Now let’s do one together.',
      'Teta’s feteer is thirty centimetres across.',
      'That is the diameter, not the radius.',
      { text: 'So what do we do first?', hold: 1.4 },
      'We halve it. Thirty divided by two is fifteen.',
      { text: 'The radius is fifteen centimetres.', hold: 0.4 },
      'Now the rule: A equals pi r squared.',
      'That is pi times fifteen squared.',
      { text: 'What is fifteen squared?', hold: 1.4 },
      'Fifteen times fifteen is two hundred and twenty-five.',
      { text: 'So the area is two hundred and twenty-five pi square centimetres.', hold: 0.6 },
      'With the pi button, that is seven hundred and six point eight five eight.',
      {
        text: 'To one decimal place: seven hundred and six point nine square centimetres.',
        hold: 1.6,
      },
    ],
    draw(t, S) {
      const tAcross = S.said('thirty centimetres across'),
        tDiam = S.said('That is the diameter'),
        tFirst = S.said('So what do we do'),
        tHalve = S.said('We halve it'),
        tRad = S.said('The radius is fifteen'),
        tRule = S.said('Now the rule'),
        tPut = S.said('That is pi times fifteen'),
        tWhat = S.said('What is fifteen'),
        tSq = S.said('Fifteen times fifteen'),
        tExact = S.said('So the area is two'),
        tVal = S.said('With the pi button'),
        tRound = S.said('To one decimal');
      const C = W3.cam({
        pos: mix([-22, 150, -112], [-20, 158, -100], ease.io(prog(t, 0, S.dur))),
        tgt: [-20, 82, 10],
        fov: 42,
        cx: 640,
        cy: 620,
      });
      const b = Cast.blink(t, 3.1);
      let pose;
      if (t < tFirst) pose = { ...Cast.pose('wave'), face: 'happy', blink: b };
      else if (t < tHalve) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tWhat) pose = { ...Cast.pose('point'), face: 'happy', blink: b, turn: -20 };
      else if (t < tSq) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tRound) pose = { ...Cast.pose('stand'), face: 'listening', blink: b, turn: 20 };
      else pose = { ...Cast.pose('thumbsUp'), face: 'happy', blink: b };
      let { s } = kitchenShot(t, C, pose);
      const Y = TY + 3;
      // the diameter in sky, then the radius in brass as it is halved
      const kD = ease.io(prog(t, tAcross + 0.3, 1.0)) * (1 - ease.io(prog(t, tHalve + 0.6, 0.5)));
      s += measure(
        C,
        [
          [CX - R, Y, CZ - 3],
          [CX + R, Y, CZ - 3],
        ],
        '#3498DB',
        kD,
      );
      const kR = ease.io(prog(t, tHalve + 0.6, 0.9));
      s += measure(
        C,
        [
          [CX, Y, CZ],
          [CX + R, Y, CZ],
        ],
        '#C9A35B',
        kR,
      );
      if (t > tHalve + 0.6) {
        const c = C.P(CX, Y, CZ);
        s += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="9" fill="#0F2542" stroke="#fff" stroke-width="3"/>`;
      }
      const pD = C.P(CX, Y, CZ - R - 7),
        pR = C.P(CX + R / 2, Y, CZ - 8);
      s += HUD.pill(
        pD.x,
        pD.y,
        `d = ${F.d} cm`,
        pop(t, tAcross + 0.8) * (1 - ease.io(prog(t, tHalve + 0.6, 0.4))),
        { ...HUD.tones.sky, size: 42 },
      );
      s += HUD.pill(pR.x, pR.y, `r = ${F.r} cm`, pop(t, tRad), { ...HUD.tones.brass, size: 42 });
      s += HUD.bubble(t, tFirst + 0.3, 'Halve it?', 520, 150, 330, 250, {
        out: tHalve + 0.8,
        size: 46,
      });
      const g = HUD.C;
      const done = t >= tRound;
      s += HUD.card(t, {
        a: tDiam,
        x: 1320,
        y: 36,
        w: 560,
        title: 'Area of the feteer',
        big: { text: done ? `${F.d1} cm²` : 'A = πr²', colour: g.brass, a: done ? tRound : tRule },
        rows: [
          {
            a: tDiam + 0.3,
            size: 40,
            segs: [
              ['d = ', g.muted],
              [`${F.d} cm`, '#7CC4F2'],
            ],
          },
          {
            a: tHalve + 0.4,
            size: 40,
            segs: [
              [`r = ${F.d} ÷ 2 = `, g.white],
              [`${F.r} cm`, g.brass],
            ],
          },
          {
            a: tPut,
            size: 40,
            gap: 22,
            segs: [
              ['A = π × ', g.white],
              [`${F.r}²`, g.brass],
            ],
          },
          {
            a: tSq,
            size: 40,
            segs: [
              ['= π × ', g.white],
              [`${F.sq}`, g.brass],
            ],
          },
          {
            a: tExact,
            size: 40,
            segs: [
              ['= ', g.muted],
              [`${F.exact} cm²`, '#7CC4F2'],
            ],
          },
          {
            a: tVal,
            size: 40,
            segs: [
              ['= ', g.muted],
              [F.shown, g.white],
            ],
          },
          {
            a: tRound,
            size: 40,
            segs: [
              ['≈ ', g.muted],
              [`${F.d1} cm²`, g.successInk],
            ],
            ring: tRound + 0.6,
            ringX: HUD.tw('≈ ', 40),
            ringW: HUD.tw(`${F.d1} cm²`, 40),
          },
        ],
      });
      return s;
    },
  });
})();
