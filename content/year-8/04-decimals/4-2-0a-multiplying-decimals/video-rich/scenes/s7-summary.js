// Scene 7, summary: the street at sunset. Omar holds up the finished banner (blue cloth, gold
// ribbon edge) while the five steps build on the card, with the oranges as the example.
(() => {
  const { ease, prog, mix } = K;
  const o = D.oranges;
  const SKY = '#7FC8F8';

  // the banner between Omar's raised hands: blue, gold edge, a big 7
  function banner(om, k) {
    if (k <= 0.001) return '';
    const s = om.k,
      cx = om.head.x,
      top = om.head.y - 178 * s;
    const w = 330 * s * k,
      h = 140 * s;
    const wave = (i) => Math.sin(i) * 6 * s;
    return `<g>
      <path d="M ${cx - w / 2} ${top} Q ${cx} ${top + wave(1)} ${cx + w / 2} ${top} L ${cx + w / 2} ${top + h} Q ${cx} ${top + h + 14 * s} ${cx - w / 2} ${top + h} Z" fill="#1C6FB7" stroke="#F2C94C" stroke-width="${10 * s}" stroke-linejoin="round"/>
      <path d="M ${cx - w / 2} ${top} Q ${cx} ${top + wave(1)} ${cx + w / 2} ${top} L ${cx + w / 2} ${top + h} Q ${cx} ${top + h + 14 * s} ${cx - w / 2} ${top + h} Z" fill="none" stroke="#0A1A30" stroke-width="${2.5}" />
      <text x="${cx}" y="${top + h * 0.74}" text-anchor="middle" font-family="Jost" font-weight="800" font-size="${100 * s}" fill="#FFFFFF" opacity="${k.toFixed(2)}">7</text>
      <line x1="${cx - w / 2}" y1="${top - 4 * s}" x2="${cx - w / 2}" y2="${top + h + 40 * s}" stroke="#6B4A2B" stroke-width="${7 * s}" stroke-linecap="round"/>
      <line x1="${cx + w / 2}" y1="${top - 4 * s}" x2="${cx + w / 2}" y2="${top + h + 40 * s}" stroke="#6B4A2B" stroke-width="${7 * s}" stroke-linecap="round"/></g>`;
  }

  Lesson.add({
    id: 's7',
    lines: [
      'Let’s sum up.',
      { text: 'To multiply decimals, first estimate the answer.', hold: 0.4 },
      { text: 'Then leave out the points, and multiply the whole numbers.', hold: 0.4 },
      { text: 'Count the decimal places in the question.', hold: 0.3 },
      { text: 'Give the answer the same number of decimal places.', hold: 0.4 },
      { text: 'Then check that it is close to your estimate.', hold: 0.8 },
      { text: 'Omar’s banner is ready. Go, team!', hold: 1.3 },
    ],
    draw(t, S) {
      const tR = [
        S.said('first estimate'),
        S.said('Then leave out'),
        S.said('Count the decimal'),
        S.said('Give the answer'),
        S.said('Then check'),
      ];
      const tReady = S.said('Omar’s banner'),
        tGo = S.said('Go, team');
      const kc = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([2.4, 1.6, -4.6], [2.8, 1.5, -4.0], kc),
        tgt: mix([2.4, 1.6, 2.0], [2.8, 1.55, 2.0], kc),
        fov: 44,
        cx: 500,
        cy: 450,
      });
      const b = Cast.blink(t, 3.1, 0.4);
      const up = t > tReady;
      const pose = up
        ? {
            ...Cast.pose('celebrate'),
            face: t > tGo ? 'laughing' : 'proud',
            blink: b,
            bob: t > tGo ? -Math.abs(Math.sin((t - tGo) * 7)) * 14 : 0,
          }
        : { ...Cast.pose('stand'), face: 'listening', blink: b, turn: 20 };
      const om = Critters.omar(C, 3.1, 0.4, pose, 1.45);
      const cat = Cat.at(C, 4.2, 0.2, 0.5, t, {
        state: 'sit',
        flip: true,
        hop: t > tGo ? Math.abs(Math.sin((t - tGo) * 7)) * 30 : 0,
        tilt: -8,
      });
      let s = Pl.street(C, t, { gold: true });
      s += W3.paint([...Pl.stand(C, t), Pl.scale(C, 0.75, 1.95, '', 0, t), om, cat]);
      s += `<rect width="1920" height="1080" fill="#E9A86A" opacity="0.12"/>`;
      s += banner(om, ease.back(prog(t, tReady + 0.2, 0.6)));
      const g = HUD.C;
      const step = (i, label, segs) => ({
        a: tR[i],
        size: 44,
        gap: i ? 30 : 14,
        segs: [[`${i + 1}  ${label}  `, g.brass], ...segs],
      });
      s += HUD.card(t, {
        a: 0.6,
        x: 1010,
        y: 60,
        w: 870,
        title: `Multiplying decimals: ${o.a} × ${o.b}`,
        rows: [
          step(0, 'Estimate', [[`${o.ea} × ${o.eb} = ${o.est}`, g.white]]),
          step(1, 'Multiply', [[`${o.A} × ${o.B} = ${o.whole}`, g.white]]),
          step(2, 'Count', [
            [`${o.dpA} + ${o.dpB} = ${o.dp}`, SKY],
            [' places', g.white],
          ]),
          step(3, 'Place the point', [
            [o.raw.split('.')[0], g.white],
            ['.', g.brass],
            [o.raw.split('.')[1], SKY],
          ]),
          step(4, 'Check', [[`${o.ans} is close to ${o.est}`, g.successInk]]),
        ],
      });
      s += HUD.timedPill(t, 1300, 890, 'Go, team!', tGo, { tone: 'brass', size: 60 });
      return s;
    },
  });
})();
