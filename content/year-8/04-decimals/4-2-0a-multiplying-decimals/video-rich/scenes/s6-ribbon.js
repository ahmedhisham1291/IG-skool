// Scene 6, your turn: gold ribbon for the banner's edge, 6.3 pounds a metre, 3.4 m. A real
// 5-second pause; then 6 × 3 = 18; 63 × 34 = 1890 + 252 = 2142; two decimal places: 21.42 pounds.
// The joke: 214.2 would need a very rich football team.
(() => {
  const { ease, prog, mix, pop } = K;
  const r = D.ribbon;
  const X0 = -0.6;
  const SKY = '#7FC8F8';
  const [ra, rb] = r.raw.split('.');

  function ribbon(C, x0, u) {
    const y = Pl.CT.h + 0.008,
      z0 = 0.98,
      z1 = 1.2;
    let s = '';
    if (u > 0.01) {
      s += C.quad(x0, z0, x0 + u, z1, 'fill="#F2C94C" stroke="#0A1A30" stroke-width="2.5"', y);
      s += C.line(
        [
          [x0, y + 0.001, (z0 + z1) / 2],
          [x0 + u, y + 0.001, (z0 + z1) / 2],
        ],
        'stroke="#FFF1C1" stroke-width="2" stroke-dasharray="10 8"',
      );
    }
    return Pl.roll(C, x0 - 0.16, y + 0.16, 0.94, 1.24, 0.16, '#F2C94C').svg + s;
  }

  Lesson.add({
    id: 's6',
    lines: [
      'Your turn.',
      'Omar needs gold ribbon for the edge of his banner.',
      {
        text: 'It costs six point three pounds a metre. He needs three point four metres.',
        hold: 0.4,
      },
      'How much does the ribbon cost?',
      { text: 'Pause the video now, and work it out.', hold: 5.0 },
      'Ready?',
      { text: 'Estimate first. Six times three is eighteen pounds.', hold: 0.4 },
      'Leave out the points. Sixty-three times thirty-four.',
      'Sixty-three times thirty is one thousand eight hundred and ninety.',
      'Sixty-three times four is two hundred and fifty-two.',
      { text: 'Together, two thousand one hundred and forty-two.', hold: 0.4 },
      'The question has two decimal places, one in each number.',
      { text: 'So the ribbon costs twenty-one point four two pounds.', hold: 0.4 },
      { text: 'That is close to eighteen, so it makes sense.', hold: 0.5 },
      { text: 'If you got two hundred and fourteen point two, check your estimate!', hold: 1.4 },
    ],
    draw(t, S) {
      const tNeeds = S.said('Omar needs gold'),
        tCost = S.said('It costs'),
        tLen = S.said('He needs three'),
        tHow = S.said('How much'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready?'),
        tEst = S.said('Estimate first'),
        tLeave = S.said('Leave out the points'),
        t1890 = S.said('Sixty-three times thirty is'),
        t252 = S.said('Sixty-three times four'),
        tTog = S.said('Together'),
        tTwo = S.said('The question has two'),
        tAns = S.said('So the ribbon costs'),
        tClose = S.said('That is close'),
        tIf = S.said('If you got');
      const k0 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([1.0, 3.1, -4.6], [1.0, 2.95, -4.3], k0),
        tgt: [1.0, 0.85, 1.2],
        fov: 44,
        cx: 640,
        cy: 540,
      });
      const b = Cast.blink(t, 3.1, 0.9);
      let pose;
      if (t < tCost) pose = { ...Cast.pose('wave'), face: 'happy', blink: b, turn: -20 };
      else if (t < tPause)
        pose = { ...Cast.pose('point'), face: 'explaining', blink: b, turn: -30 };
      else if (t < tReady) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tAns) pose = { ...Cast.pose('holdPen'), face: 'listening', blink: b, turn: -20 };
      else if (t < tIf) pose = { ...Cast.pose('thumbsUp'), face: 'proud', blink: b, turn: -20 };
      else pose = { ...Cast.pose('stand'), face: 'surprised', blink: b, headTilt: -8 };
      const om = Critters.omar(C, 2.75, 0.35, pose, 1.45);
      const u = (r.B / 10) * ease.io(prog(t, tLen + 0.2, 2.0));
      const cat = Cat.at(C, -1.5, 1.35, 0.55, t, {
        y: 1,
        state: t > tPause && t < tReady + 0.5 ? 'sleep' : 'sit',
        look: 1,
        tilt: 6,
      });
      let s = Pl.shop(C, t);
      s += W3.paint([
        ...Pl.shopProps(C, t),
        Pl.onCounter(C, Pl.ruler(C, X0, 4) + ribbon(C, X0, u) + cat.svg),
        om,
      ]);
      s += Pl.tag(
        C,
        X0 + 0.35,
        1.9,
        1.1,
        `${r.a} pounds`,
        'a metre of ribbon',
        pop(t, tCost, 0.5),
        { scale: 0.8, rot: 3 },
      );
      if (t > tLen + 2.2) {
        const p = C.P(X0 + u / 2, 1.0, 1.35);
        s += HUD.pill(p.x, p.y - 10, `${r.b} m`, pop(t, tLen + 2.2, 0.5), {
          ...HUD.tones.sky,
          size: 46,
        });
      }
      const g = HUD.C;
      const done = t >= tAns;
      s += HUD.card(t, {
        a: tHow - 0.3,
        x: 1290,
        y: 36,
        w: 600,
        title: `Ribbon: ${r.a} × ${r.b}`,
        big: {
          text: done ? `${r.ans} pounds` : '? pounds',
          colour: done ? g.brass : g.white,
          a: tAns,
          size: 74,
        },
        rows: [
          {
            a: tEst,
            size: 42,
            segs: [
              ['≈ ', g.brass],
              [`${r.ea} × ${r.eb} = ${r.est}`, g.white],
            ],
          },
          { a: tLeave, size: 42, gap: 22, segs: [[`${r.A} × ${r.B}`, g.white]] },
          { a: t1890, size: 38, segs: [[`${r.A} × ${r.tens} = ${r.partT}`, g.muted]] },
          { a: t252, size: 38, segs: [[`${r.A} × ${r.units} = ${r.partU}`, g.muted]] },
          { a: tTog, size: 42, segs: [[`${r.partT} + ${r.partU} = ${r.whole}`, g.white]] },
          {
            a: tTwo,
            size: 42,
            gap: 22,
            segs: [
              [`${r.dpA} + ${r.dpB}`, SKY],
              [` = ${r.dp} places`, g.white],
            ],
          },
          {
            a: tAns,
            size: 42,
            segs: [
              [`${r.whole} → `, g.muted],
              [ra, g.white],
              ['.', g.brass],
              [rb, SKY],
            ],
            ring: tClose,
            ringX: HUD.tw(`${r.whole} → `, 42),
            ringW: HUD.tw(r.raw, 42),
          },
          {
            a: tIf + 0.4,
            size: 36,
            gap: 26,
            segs: [
              [`${r.wrong(1)}?`, g.dangerInk],
              ['  Check the estimate!', g.muted],
            ],
          },
        ],
      });
      s += HUD.pauseCard(t, tPause, S.lines[4].end - tPause, 640, 700);
      s += HUD.timedPill(t, 640, 140, 'Your turn', 0.4, {
        tone: 'dark',
        size: 52,
        out: tPause - 0.3,
      });
      s += HUD.bubble(
        t,
        tIf + 0.8,
        `${r.wrong(1)} pounds?!`,
        om.head.x - 90,
        om.head.y - 100,
        om.head.x - 10,
        om.head.y,
        { size: 40, fill: HUD.C.danger },
      );
      return s;
    },
  });
})();
