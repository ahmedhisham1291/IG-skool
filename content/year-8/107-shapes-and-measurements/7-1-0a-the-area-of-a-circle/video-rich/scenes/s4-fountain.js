// Scene 4, a fully worked example: the fountain floor, radius 3 m. A = π × 3² = π × 9 = 9π m²;
// with the π button 28.274… ≈ 28.3 m² (1 d.p.). One square metre shown; then the tiles go in.
(() => {
  const { ease, prog, mix, pop } = K;
  const F = D.fountain,
    R = F.r;
  const A = -0.38;

  // the calculator, drawn flat in the corner under the card
  function calculator(t, a, text, x, y) {
    const k = pop(t, a, 0.5);
    if (k <= 0.001) return '';
    const g = HUD.C;
    let keys = '';
    const labels = ['7', '8', '9', 'π', '4', '5', '6', '×', '1', '2', '3', '='];
    labels.forEach((l, i) => {
      const kx = -150 + (i % 4) * 100,
        ky = 20 + Math.floor(i / 4) * 52;
      const hot = (l === 'π' || l === '=') && t > a + 0.4;
      keys += `<rect x="${kx - 40}" y="${ky - 20}" width="80" height="42" rx="12" fill="${hot ? g.brass : '#24476F'}"/>${HUD.T(kx, ky + 11, l, { size: 30, fill: hot ? g.ink : '#fff' })}`;
    });
    return `<g transform="translate(${x},${y}) scale(${k.toFixed(3)})">
      <rect x="-216" y="-112" width="432" height="300" rx="28" fill="${g.inkDeep}" opacity="0.3" transform="translate(6,8)"/>
      <rect x="-216" y="-112" width="432" height="300" rx="28" fill="#1B355A" stroke="${g.brass}" stroke-width="3"/>
      <rect x="-190" y="-90" width="380" height="80" rx="14" fill="#DDEFD9"/>
      ${HUD.T(176, -34, text, { anchor: 'end', size: 40, fill: g.ink, fam: 'Inter', weight: 600 })}${keys}</g>`;
  }

  Lesson.add({
    id: 's4',
    lines: [
      'Back to the fountain.',
      { text: 'Its radius is three metres.', hold: 0.4 },
      'First, write the rule: A equals pi r squared.',
      'Put in the radius: pi times three squared.',
      'Three squared means three times three, which is nine.',
      { text: 'So the area is nine pi square metres.', hold: 0.6 },
      'That is the answer in terms of pi.',
      'To get a number, use the pi button on your calculator.',
      'Pi times nine is twenty-eight point two seven four, and so on.',
      { text: 'To one decimal place, that is twenty-eight point three square metres.', hold: 0.6 },
      'Area is in square units.',
      {
        text: 'The workers need about twenty-eight point three square metres of tiles.',
        hold: 2.2,
      },
    ],
    draw(t, S) {
      const tR = S.said('Its radius'),
        tRule = S.said('First, write'),
        tPut = S.said('Put in'),
        tSq = S.said('Three squared'),
        tExact = S.said('So the area is nine'),
        tTerms = S.said('in terms of pi'),
        tBtn = S.said('use the pi button'),
        tVal = S.said('Pi times nine'),
        tRound = S.said('To one decimal'),
        tUnit = S.said('Area is in'),
        tWork = S.said('The workers need');
      const C = W3.cam({
        pos: mix([0.0, 7.6, -9.6], [0.0, 8.0, -8.6], ease.io(prog(t, 0, S.dur))),
        tgt: [0.2, 0, 0.6],
        fov: 42,
        cx: 640,
        cy: 520,
      });
      const tiles = ease.io(prog(t, tWork + 0.4, 3.0));
      let s = Places.club(C, t);
      const font = Round.fountain(C, R, { t, water: 0, spray: 0, tiles });
      const b = Cast.blink(t, 3.0);
      let pose;
      if (t < tRule) pose = { ...Cast.pose('point'), face: 'happy', blink: b, turn: 20 };
      else if (t < tBtn) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tWork) pose = { ...Cast.pose('stand'), face: 'listening', blink: b, turn: 20 };
      else pose = { ...Cast.pose('celebrate'), face: 'laughing', blink: b };
      const om = Critters.omar(C, -3.2, -3.4, pose, 1.6);
      s += W3.paint([
        ...Places.clubProps(C, t),
        font,
        om,
        Places.tileStack(C, 4.4, -2.0, 7 - Math.round(tiles * 6)),
      ]);
      // the radius, 3 m
      const Y = 0.62;
      const kR = ease.io(prog(t, tR, 0.9)) * (1 - ease.io(prog(t, tWork, 0.5)));
      if (kR > 0) {
        const pts = [
          [0, Y, 0],
          [R * Math.cos(A) * kR, Y, R * Math.sin(A) * kR],
        ];
        s +=
          C.line(
            pts,
            'stroke="#C9A35B" stroke-width="22" stroke-linecap="round" opacity="0.35" filter="url(#glow)"',
          ) + C.line(pts, 'stroke="#C9A35B" stroke-width="9" stroke-linecap="round"');
        const p = C.P(R * 0.55 * Math.cos(A) + 0.2, Y, R * 0.55 * Math.sin(A) - 0.55);
        s += HUD.pill(p.x, p.y, `${R} m`, pop(t, tR + 0.5) * (1 - ease.io(prog(t, tWork, 0.5))), {
          ...HUD.tones.brass,
          size: 44,
        });
      }
      // one square metre on the floor
      const kU = ease.out(prog(t, tUnit, 0.5)) * (1 - ease.io(prog(t, tWork, 0.4)));
      if (kU > 0) {
        s += C.quad(
          -1.5,
          0.5,
          -0.5,
          1.5,
          `fill="#C9A35B" opacity="${(0.5 * kU).toFixed(2)}" stroke="#8A6A24" stroke-width="5"`,
          0.03,
        );
        const p = C.P(-1, 0.03, 1);
        s += HUD.pill(
          p.x,
          p.y - 60,
          '1 m²',
          pop(t, tUnit + 0.3) * (1 - ease.io(prog(t, tWork, 0.4))),
          { ...HUD.tones.brass, size: 40 },
        );
      }
      // the working card
      const g = HUD.C;
      const done = t >= tRound;
      s += HUD.card(t, {
        a: tRule,
        x: 1320,
        y: 36,
        w: 560,
        title: 'Area of the fountain floor',
        big: { text: done ? `${F.d1} m²` : 'A = πr²', colour: g.brass, a: done ? tRound : tRule },
        rows: [
          {
            a: tPut,
            size: 42,
            segs: [
              ['A = π × ', g.white],
              [`${R}²`, g.brass],
            ],
          },
          {
            a: tSq + 1.6,
            size: 42,
            segs: [
              ['= π × ', g.white],
              [`${F.sq}`, g.brass],
            ],
          },
          {
            a: tExact,
            size: 42,
            segs: [
              ['= ', g.muted],
              [`${F.exact} m²`, '#7CC4F2'],
            ],
          },
          {
            a: tVal,
            size: 42,
            segs: [
              ['= ', g.muted],
              [F.shown, g.white],
            ],
          },
          {
            a: tRound,
            size: 42,
            segs: [
              ['≈ ', g.muted],
              [`${F.d1} m²`, g.successInk],
              ['  (1 d.p.)', g.muted],
            ],
            ring: tRound + 0.6,
            ringX: HUD.tw('≈ ', 42),
            ringW: HUD.tw(`${F.d1} m²`, 42),
          },
        ],
      });
      s += HUD.timedPill(t, 1600, 600, 'in terms of π', tTerms + 0.4, {
        tone: 'sky',
        size: 34,
        out: tBtn,
      });
      s += calculator(t, tBtn + 0.3, t >= tVal ? String(F.value).slice(0, 11) : 'π × 9', 1600, 730);
      return s;
    },
  });
})();
