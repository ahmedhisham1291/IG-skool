// Scene 4, do it with me: at a juice stand Omar buys 2.3 kg of oranges at 18.5 pounds a kilo.
// Estimate 20 × 2 = 40; 185 × 23 = 3700 + 555 = 4255; 1 + 1 = 2 decimal places: 42.55 pounds.
(() => {
  const { ease, prog, mix, pop } = K;
  const o = D.oranges;
  const SKY = '#7FC8F8';
  const [ra, rb] = [o.raw.split('.')[0], o.raw.split('.')[1]];

  Lesson.add({
    id: 's4',
    lines: [
      'Now let’s do one together.',
      'After training, Omar stops at a juice stand.',
      { text: 'Oranges cost eighteen point five pounds a kilo.', hold: 0.3 },
      { text: 'He buys two point three kilos.', hold: 0.4 },
      { text: 'So we need eighteen point five times two point three.', hold: 0.4 },
      { text: 'First, estimate. Round each number. What do you get?', hold: 1.5 },
      'Eighteen point five is about twenty. Two point three is about two.',
      { text: 'Twenty times two is forty. About forty pounds.', hold: 0.6 },
      {
        text: 'Next, leave out the points. One hundred and eighty-five times twenty-three.',
        hold: 0.3,
      },
      'Times twenty is three thousand seven hundred.',
      'Times three is five hundred and fifty-five.',
      { text: 'Together, that is four thousand two hundred and fifty-five.', hold: 0.5 },
      { text: 'How many decimal places are in the question?', hold: 1.5 },
      {
        text: 'One in eighteen point five, and one in two point three. That makes two.',
        hold: 0.3,
      },
      { text: 'So count two digits from the end, and put the point.', hold: 0.3 },
      { text: 'Forty-two point five five.', hold: 0.5 },
      { text: 'Close to forty. Omar pays forty-two point five five pounds.', hold: 1.0 },
    ],
    draw(t, S) {
      const tStand = S.said('Omar stops'),
        tCost = S.said('Oranges cost'),
        tBuys = S.said('He buys'),
        tNeed = S.said('So we need'),
        tEst = S.said('First, estimate'),
        t20 = S.said('Eighteen point five is about'),
        t2 = S.said('Two point three is about'),
        t40 = S.said('Twenty times two'),
        tLeave = S.said('Next, leave out'),
        t185 = S.said('One hundred and eighty-five times'),
        tT20 = S.said('Times twenty'),
        tT3 = S.said('Times three'),
        tTog = S.said('Together'),
        tHow = S.said('How many decimal'),
        tOne = S.said('One in eighteen'),
        tOne2 = S.said('one in two point three'),
        tTwo = S.said('That makes two'),
        tCountEnd = S.said('So count two'),
        tAns = S.said('Forty-two point five five.'),
        tPays = S.said('Close to forty');
      const k0 = ease.io(prog(t, 0, 4)),
        kz = ease.io(prog(t, tBuys - 0.4, 1.6)) * (1 - ease.io(prog(t, tEst, 1.6)));
      const C = W3.cam({
        pos: mix(mix([2.0, 2.6, -8.0], [1.1, 2.0, -4.7], k0), [0.5, 1.9, -2.8], kz),
        tgt: mix(mix([1.5, 2.0, 4.0], [0.9, 1.35, 2.0], k0), [0.4, 1.15, 1.9], kz),
        fov: 44,
        cx: 640,
        cy: 540,
      });
      // Omar walks in from the right, then stands at the stand
      const wk = ease.io(prog(t, tStand - 0.2, 2.6));
      const ox = mix([7], [2.95], wk)[0];
      const b = Cast.blink(t, 3.0, 0.6);
      let pose;
      if (wk > 0 && wk < 1) pose = Critters.travel(C, ox, 0.6, [-1, 0], t, { walk: true });
      else if (t < tNeed) pose = { ...Cast.pose('point'), face: 'happy', blink: b, turn: -30 };
      else if (t < t20) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tHow)
        pose = { ...Cast.pose('holdPen'), face: 'explaining', blink: b, turn: -20 };
      else if (t < tTwo) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tPays) pose = { ...Cast.pose('count'), face: 'listening', blink: b, turn: -20 };
      else pose = { ...Cast.pose('thumbsUp'), face: 'proud', blink: b, turn: -20 };
      const om = Critters.omar(C, ox, 0.6, pose, 1.45);
      const cat = Cat.at(C, -0.95, 0.15, 0.5, t, {
        state: 'sit',
        tilt: Math.sin(t * 0.7) * 6,
        look: 1,
        seed: 2,
      });
      let s = Pl.street(C, t);
      const sc = Pl.scale(
        C,
        0.75,
        1.95,
        t > tBuys + 0.6 ? `${o.b} kg` : '',
        ease.out(prog(t, tBuys + 0.6, 0.4)),
        t,
      );
      s += W3.paint([...Pl.stand(C, t), sc, om, cat]);
      // the price sign hangs from the awning
      s += Pl.tag(C, -0.9, 2.5, 1.05, `${o.a} pounds`, 'a kilo of oranges', pop(t, tCost, 0.5), {
        scale: 0.75,
        rot: 3,
      });
      const pk = C.P(0.75, 1.75, 1.9);
      s += HUD.timedPill(t, pk.x, pk.y - 20, `${o.b} kg`, tBuys + 0.6, {
        tone: 'sky',
        size: 42,
        out: t20 - 0.3,
      });
      // rounding pills
      if (t > t20 && t < tLeave) {
        const pt = C.P(-0.9, 2.95, 1.05),
          ps = C.P(0.75, 1.6, 1.9);
        s += HUD.timedPill(t, pt.x, pt.y, `${o.a} ≈ ${o.ea}`, t20, {
          tone: 'brass',
          size: 44,
          out: tLeave - 0.4,
        });
        s += HUD.timedPill(t, ps.x, ps.y - 30, `${o.b} ≈ ${o.eb}`, t2, {
          tone: 'brass',
          size: 44,
          out: tLeave - 0.4,
        });
      }
      // a thinking prompt during the two pauses
      s += HUD.timedPill(t, 640, 140, 'What do you get?', S.said('What do you get') + 0.4, {
        tone: 'dark',
        size: 46,
        out: t20 - 0.2,
      });
      s += HUD.timedPill(t, 640, 140, 'How many decimal places?', tHow + 0.8, {
        tone: 'dark',
        size: 46,
        out: tOne - 0.2,
      });
      const g = HUD.C;
      const done = t >= tPays;
      s += HUD.card(t, {
        a: tNeed - 0.3,
        x: 1290,
        y: 36,
        w: 600,
        title: `Oranges: ${o.a} × ${o.b}`,
        big: {
          text: done ? `${o.ans} pounds` : '? pounds',
          colour: done ? g.brass : g.white,
          a: tPays,
          size: 74,
        },
        rows: [
          { a: tEst, size: 30, segs: [['1  Estimate', g.brass]] },
          { a: t40, size: 42, gap: 10, segs: [[`${o.ea} × ${o.eb} = ${o.est}`, g.white]] },
          { a: tLeave, size: 30, gap: 22, segs: [['2  Leave out the points', g.brass]] },
          { a: t185, size: 42, gap: 10, segs: [[`${o.A} × ${o.B}`, g.white]] },
          { a: tT20, size: 38, segs: [[`${o.A} × ${o.tens} = ${o.partT}`, g.muted]] },
          { a: tT3, size: 38, segs: [[`${o.A} × ${o.units} = ${o.partU}`, g.muted]] },
          { a: tTog, size: 42, segs: [[`${o.partT} + ${o.partU} = ${o.whole}`, g.white]] },
          { a: tHow, size: 30, gap: 22, segs: [['3  Count decimal places', g.brass]] },
          {
            a: tOne,
            size: 42,
            gap: 10,
            segs: [
              [`${o.dpA}`, SKY],
              [t > tOne2 ? ` + ${o.dpB}` : '', SKY],
              [t > tTwo ? ` = ${o.dp} places` : '', g.white],
            ],
          },
          {
            a: tCountEnd + 0.4,
            size: 42,
            gap: 34,
            segs: [
              [`${o.whole} → `, g.muted],
              ...(t > tAns
                ? [
                    [ra, g.white],
                    ['.', g.brass],
                    [rb, SKY],
                  ]
                : [
                    [`${o.whole}`.slice(0, 2), g.white],
                    [`${o.whole}`.slice(2), SKY],
                  ]),
            ],
            ring: tPays,
            ringX: HUD.tw(`${o.whole} → `, 42),
            ringW: HUD.tw(o.raw, 42),
          },
        ],
      });
      // count two from the end: two little hops over the last digits of the row
      if (t > tCountEnd + 0.6 && t < tPays) {
        const x0 = 1290 + 40 + HUD.tw(`${o.whole} → `, 42),
          w = HUD.tw(`${o.whole}`, 42),
          dw = w / 4;
        for (let i = 0; i < 2; i++) {
          const k = ease.out(prog(t, tCountEnd + 0.8 + i * 0.5, 0.4));
          if (k <= 0) continue;
          const xa = x0 + w - i * dw,
            xb = xa - dw;
          s += `<path d="M ${xa.toFixed(1)} 738 Q ${((xa + xb) / 2).toFixed(1)} 706 ${xb.toFixed(1)} 738" pathLength="1" stroke-dasharray="${k.toFixed(3)} 1" stroke="#C9A35B" stroke-width="4" fill="none" stroke-linecap="round"/>`;
        }
      }
      s += HUD.bubble(
        t,
        tPays + 0.6,
        `${o.ans} pounds!`,
        om.head.x - 60,
        om.head.y - 100,
        om.head.x - 10,
        om.head.y,
        { size: 42 },
      );
      return s;
    },
  });
})();
