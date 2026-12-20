// Scene 3, a fully worked example: Omar's cloth, 34 × 2.5. Step 1 estimate (30 × 3 = 90, a flag
// on the number line on the shop floor); step 2 multiply without the point (34 × 25 = 680 + 170
// = 850); step 3 count the decimal places (one) and place the point: 85.0 = 85 pounds; check.
(() => {
  const { ease, prog, mix, pop } = K;
  const c = D.cloth;
  const X0 = -0.2;
  // the number line on the floor: 0 to 100 pounds
  const NL = { x0: -1.1, z: 0.05, per: 0.039, max: 100, step: 10 };
  const nx = (v) => NL.x0 + v * NL.per;
  const SKY = '#7FC8F8';

  Lesson.add({
    id: 's3',
    lines: [
      { text: 'Back to Omar’s cloth. Thirty-four times two point five.', hold: 0.4 },
      { text: 'Step one. About how big is the answer?', hold: 0.4 },
      'Round each number to one significant figure.',
      { text: 'Thirty-four is about thirty. Two point five is about three.', hold: 0.3 },
      { text: 'Thirty times three is ninety. So, about ninety pounds.', hold: 0.8 },
      'Step two. Leave out the point, and multiply.',
      { text: 'Thirty-four times twenty-five.', hold: 0.3 },
      'Thirty-four times twenty is six hundred and eighty.',
      'Thirty-four times five is one hundred and seventy.',
      { text: 'Add them. That makes eight hundred and fifty.', hold: 0.6 },
      'Step three. Count the decimal places in the question.',
      'Thirty-four has none. Two point five has one.',
      { text: 'So the answer has one decimal place.', hold: 0.3 },
      { text: 'Eight hundred and fifty becomes eighty-five point zero.', hold: 0.4 },
      { text: 'That is eighty-five pounds.', hold: 0.5 },
      { text: 'Check. Is eighty-five close to ninety? Yes!', hold: 1.0 },
    ],
    draw(t, S) {
      const tQ = S.said('Thirty-four times two point five'),
        tS1 = S.said('Step one'),
        tRound = S.said('Round each'),
        t30 = S.said('Thirty-four is about'),
        t3 = S.said('Two point five is about'),
        t90 = S.said('Thirty times three'),
        tAbout = S.said('So, about ninety'),
        tS2 = S.said('Step two'),
        t3425 = S.said('Thirty-four times twenty-five'),
        t680 = S.said('Thirty-four times twenty is'),
        t170 = S.said('Thirty-four times five'),
        t850 = S.said('Add them'),
        tS3 = S.said('Step three'),
        tNone = S.said('Thirty-four has none'),
        tOne = S.said('Two point five has one'),
        tAns1 = S.said('So the answer has one'),
        t850b = S.said('Eight hundred and fifty becomes'),
        t85 = S.said('That is eighty-five'),
        tCheck = S.said('Check'),
        tYes = S.said('Yes!');
      const k0 = ease.io(prog(t, 0, 3)),
        kf =
          ease.io(prog(t, tRound, 2)) * (1 - ease.io(prog(t, tS2 - 0.5, 2))) +
          ease.io(prog(t, tCheck - 1, 1.5));
      const C = W3.cam({
        pos: mix(mix([1.9, 3.0, -3.7], [1.2, 2.9, -4.2], k0), [1.2, 2.7, -4.0], kf),
        tgt: mix(mix([1.9, 0.85, 1.4], [1.2, 0.8, 1.2], k0), [1.2, 0.55, 1.0], kf),
        fov: 44,
        cx: 640,
        cy: 540,
      });
      const b = Cast.blink(t, 3.1, 0.2);
      let pose;
      if (t < tS1) pose = { ...Cast.pose('point'), face: 'happy', blink: b, turn: -25 };
      else if (t < tS2) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tS3) pose = { ...Cast.pose('holdPen'), face: 'explaining', blink: b, turn: -20 };
      else if (t < t85) pose = { ...Cast.pose('count'), face: 'listening', blink: b, turn: -20 };
      else if (t < tYes) pose = { ...Cast.pose('present'), face: 'happy', blink: b, turn: -20 };
      else pose = { ...Cast.pose('celebrate'), face: 'laughing', blink: b };
      const om = Critters.omar(C, 2.95, 0.5, pose, 1.45);
      const cat = Cat.at(C, 4.05, 1.45, 0.55, t, {
        y: 1,
        state: t > tYes ? 'sit' : 'sleep',
        flip: true,
        front: 0.3,
      });
      let s = Pl.shop(C, t);
      // the number line on the floor, with the estimate and the answer as flags
      const kl = ease.out(prog(t, tRound - 0.2, 0.8));
      if (kl > 0) {
        s += `<g opacity="${kl.toFixed(2)}">${Pl.tape(C, NL.x0, NL.z, 0.004, NL.per, NL.max, NL.step, { ts: 0.0026 })}</g>`;
      }
      const fl = [];
      const fEst = Pl.flag(
        C,
        nx(c.est),
        0.004,
        NL.z,
        0.62,
        `about ${c.est}`,
        ease.back(prog(t, tAbout, 0.6)),
        { col: '#C9A35B', size: 36, left: true },
      );
      const fAns = Pl.flag(
        C,
        nx(Number(c.ans)),
        0.004,
        NL.z - 0.05,
        0.36,
        c.ans,
        ease.back(prog(t, tCheck, 0.6)),
        { col: '#6EE7B7', size: 36, left: true },
      );
      fl.push(fEst, fAns);
      s += W3.paint([
        ...Pl.shopProps(C, t),
        Pl.onCounter(C, Pl.ruler(C, X0, 3) + Pl.cloth(C, X0, c.B / 10) + cat.svg),
        om,
        ...fl,
      ]);
      s += Pl.tag(C, X0 - 0.45, 1.75, 0.9, `${c.a} pounds`, 'a metre', 1, { scale: 0.8 });
      const pl = C.P(X0 + 1.25, 1.0, 1.25);
      s += HUD.pill(pl.x, pl.y, `${c.b} m`, 1, { ...HUD.tones.sky, size: 46 });
      // rounding pills over the tag and the length
      if (t > t30 && t < tS2) {
        const pt = C.P(X0 - 0.45, 2.2, 0.9);
        s += HUD.timedPill(t, pt.x + 10, pt.y - 50, `${c.a} ≈ ${c.ea}`, t30, {
          tone: 'brass',
          size: 44,
          out: tS2 - 0.5,
        });
        s += HUD.timedPill(t, pl.x, pl.y - 80, `${c.b} ≈ ${c.eb}`, t3, {
          tone: 'brass',
          size: 44,
          out: tS2 - 0.5,
        });
      }
      // the working card
      const g = HUD.C;
      const done = t >= t85;
      s += HUD.card(t, {
        a: tQ - 0.3,
        x: 1290,
        y: 36,
        w: 600,
        title: `Cloth: ${c.a} × ${c.b}`,
        big: {
          text: done ? `${c.ans} pounds` : '? pounds',
          colour: done ? g.brass : g.white,
          a: t85,
        },
        rows: [
          { a: tS1, size: 30, segs: [['1  Estimate', g.brass]] },
          { a: t90, size: 42, gap: 10, segs: [[`${c.ea} × ${c.eb} = ${c.est}`, g.white]] },
          { a: tS2, size: 30, gap: 22, segs: [['2  Leave out the point', g.brass]] },
          { a: t3425, size: 42, gap: 10, segs: [[`${c.A} × ${c.B}`, g.white]] },
          { a: t680, size: 38, segs: [[`${c.A} × ${c.tens} = ${c.partT}`, g.muted]] },
          { a: t170, size: 38, segs: [[`${c.A} × ${c.units} = ${c.partU}`, g.muted]] },
          {
            a: t850,
            size: 42,
            segs: [
              [`${c.partT} + ${c.partU} = `, g.white],
              [`${c.whole}`, g.white],
            ],
          },
          { a: tS3, size: 30, gap: 22, segs: [['3  Count decimal places', g.brass]] },
          {
            a: tNone,
            size: 42,
            gap: 10,
            segs: [
              [`${c.dpA}`, SKY],
              [t > tOne ? ` + ${c.dpB}` : '', SKY],
              [t > tAns1 ? ` = ${c.dp} place` : '', g.white],
            ],
          },
          {
            a: t850b,
            size: 42,
            segs: [
              [`${c.whole} → `, g.muted],
              [c.raw.split('.')[0] + '.', g.white],
              [c.raw.split('.')[1], SKY],
              [t > t85 ? ` = ${c.ans}` : '', g.successInk],
            ],
            ring: t85,
            ringX: HUD.tw(`${c.whole} → ${c.raw}`, 42) + HUD.tw(' = ', 42),
            ringW: HUD.tw(c.ans, 42),
          },
        ],
      });
      s += HUD.timedPill(t, 640, 130, `${c.ans} is close to ${c.est}`, tYes, {
        tone: 'green',
        size: 46,
      });
      s += HUD.bubble(
        t,
        tYes + 0.3,
        'Yes!',
        om.head.x - 70,
        om.head.y - 90,
        om.head.x - 10,
        om.head.y + 10,
        { size: 50 },
      );
      return s;
    },
  });
})();
