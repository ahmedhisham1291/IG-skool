// Scene 5, the common mistake: on 4x + 8 = 32 Omar takes the 8 kg off the left side only,
// writes 4x = 32 and gets x = 8; the scale tips and the check gives 4 × 8 + 8 = 40, not 32.
// Put right: take 8 from both sides, 4x = 24, x = 6; check 4 × 6 + 8 = 24 + 8 = 32.
(() => {
  const E = D.oranges,
    Wr = D.wrong;
  Lesson.add({
    id: 's5',
    lines: [
      'Watch out for a common mistake.',
      'Four bags of oranges and an eight-kilogram weight balance thirty-two kilograms.',
      { text: 'So four x plus eight equals thirty-two.', hold: 0.6 },
      'Omar takes the eight kilograms off the left side.',
      { text: 'But he forgets the right side!', hold: 0.4 },
      { text: 'He writes four x equals thirty-two.', hold: 0.4 },
      { text: 'Look at the scale. It tips!', hold: 0.8 },
      'Then he divides by four, and gets x equals eight.',
      'Check: four times eight is thirty-two. Plus eight is forty.',
      { text: 'Forty is not thirty-two, so eight is wrong.', hold: 0.8 },
      'Let’s put it right.',
      { text: 'Take eight from both sides.', hold: 1.2 },
      'Thirty-two take away eight is twenty-four.',
      { text: 'So four x equals twenty-four.', hold: 0.4 },
      { text: 'Divide both sides by four, and x equals six.', hold: 0.6 },
      'Check: four times six is twenty-four.',
      { text: 'Twenty-four plus eight is thirty-two. Correct!', hold: 1.0 },
      { text: 'Always do the same to both sides, and always check.', hold: 1.2 },
    ],
    draw(t, S) {
      const { ease, prog } = K;
      const tFour = S.said('Four bags of oranges'),
        tSo = S.said('So four x plus eight'),
        tTakes = S.said('Omar takes the eight'),
        tForgets = S.said('But he forgets'),
        tWrites = S.said('He writes'),
        tTips = S.said('It tips'),
        tDivides = S.said('Then he divides'),
        tTimes = S.said('Check: four times eight'),
        tCheck = tTimes - 0.6,
        tForty = S.said('Plus eight is forty'),
        tWrong = S.said('Forty is not'),
        tRight = S.said('Let’s put it right'),
        tBoth = S.said('Take eight from both'),
        t24 = S.said('Thirty-two take away eight'),
        tSo24 = S.said('So four x equals twenty-four'),
        tDiv = S.said('Divide both sides by four'),
        tX6 = S.said('x equals six'),
        tC6 = S.said('Check: four times six'),
        tOk = S.said('Twenty-four plus eight'),
        tAlways = S.said('Always do the same');
      const g = HUD.C;
      const C = Shot.cam('stall', 'close', ease.io(prog(t, 0, S.dur)));
      const pL8 =
        Shot.leave(t, tTakes + 0.5) +
        Shot.arrive(t, tRight + 0.4) -
        (1 - Shot.leave(t, tBoth + 0.4));
      const pR8 = Shot.leave(t, tBoth + 0.4);
      const appear = (i) => Shot.arrive(t, tFour + 0.4 + i * 0.25);
      const left = [
        ...Shot.bags(E.a, 'oranges').map((it, i) => ({ ...it, p: appear(i) })),
        { kind: 'w', m: E.b, p: Math.max(0, Math.min(1, pL8)) * appear(4) },
      ];
      const right = E.right.map((m, i) => ({
        kind: 'w',
        m,
        p: (i === 3 ? pR8 : 1) * appear(5 + i),
      }));
      const b = Cast.blink(t, 3.0, 0.9);
      let pose;
      if (t < tTakes) pose = { ...Cast.pose('wave'), face: 'happy', blink: b };
      else if (t < tTips) pose = { ...Cast.pose('write'), face: 'proud', blink: b };
      else if (t < tDivides) pose = { ...Cast.pose('stand'), face: 'surprised', blink: b };
      else if (t < tCheck) pose = { ...Cast.pose('write'), face: 'proud', blink: b };
      else if (t < tRight)
        pose = { ...Cast.pose('shrug'), face: t >= tWrong ? 'oops' : 'confused', blink: b };
      else if (t < tOk) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else pose = { ...Cast.pose('thumbsUp'), face: 'proud', blink: b };
      const sh = Shot.stall(C, t, {
        balance: { left, right, unit: E.x },
        omar: pose,
        cat: { mode: 'sleep' },
      });
      let s = sh.svg;
      const { L, R } = sh.bal.pans;
      let lt = ['4x + 8', tSo, 'plain'],
        rt = ['32', tSo, 'plain'];
      if (t >= tTakes + 1) lt = ['4x', tTakes + 1, 'red'];
      if (t >= tForgets) rt = ['32', tForgets, 'red'];
      if (t >= tRight + 1)
        [lt, rt] = [
          ['4x + 8', tRight + 1, 'plain'],
          ['32', tRight + 1, 'plain'],
        ];
      if (t >= tBoth + 1)
        [lt, rt] = [
          ['4x', tBoth + 1, 'sky'],
          ['32 − 8', tBoth + 1, 'sky'],
        ];
      if (t >= t24) rt = ['24', t24, 'sky'];
      s += HUD.timedPill(t, L.x, L.bottom + 52, lt[0], lt[1], { size: 42, tone: lt[2] });
      s += HUD.timedPill(t, R.x, R.bottom + 52, rt[0], rt[1], { size: 42, tone: rt[2] });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, 'Not level!', tTips, {
        tone: 'red',
        size: 44,
        out: tRight + 1,
      });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, 'Level again', tBoth + 1.2, {
        tone: 'green',
        size: 44,
        out: tAlways,
      });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, 'Same to both sides, then check', tAlways + 0.2, {
        tone: 'brass',
        size: 40,
      });
      // the clonk of the right pan hitting low
      const ck = ease.out(prog(t, tTakes + 0.9, 0.3)) * (1 - ease.out(prog(t, tTakes + 2.2, 0.4)));
      if (ck > 0.01)
        s += `<g transform="translate(${R.x + R.rx + 30},${R.y + 40}) rotate(-8) scale(${ck.toFixed(3)})"><path d="M -70 -6 L -40 -40 L -10 -16 L 20 -50 L 34 -14 L 76 -26 L 50 10 L 80 34 L 30 30 L 10 60 L -14 28 L -62 40 L -40 8 Z" fill="#F2C94C" stroke="#0A1A30" stroke-width="4" stroke-linejoin="round"/>${HUD.T(4, 12, 'Clonk!', { size: 30, fill: '#0A1A30' })}</g>`;
      if (sh.om)
        s += HUD.bubble(
          t,
          tWrong + 0.4,
          'Oops!',
          sh.om.head.x + 270,
          sh.om.head.y + 170,
          sh.om.head.x + 70,
          sh.om.head.y + 20,
          { size: 46, out: tRight + 0.4 },
        );
      const card = { x: 1310, y: 40, w: 570, eqX: 300 };
      s += Work.card(t, {
        ...card,
        a: tSo,
        out: tRight,
        border: g.danger,
        title: 'Omar’s working',
        titleCol: g.dangerInk,
        rows: [
          { a: tSo + 0.2, L: '4x + 8', R: `${E.c}` },
          { a: tTakes + 1, op: ['− 8', null], tone: 'red', label: 'left only!' },
          { a: tWrites, L: '4x', R: `${E.c}`, colour: g.dangerInk },
          { a: tDivides + 1, L: 'x', R: `${Wr.x}`, colour: g.dangerInk },
          { a: tCheck, rule: true },
          { a: tCheck + 0.3, note: `Check: put x = ${Wr.x} back in`, colour: g.brass, size: 32 },
          { a: tTimes, L: `4 × ${Wr.x} + 8`, R: `${E.a * Wr.x} + 8`, size: 50 },
          { a: tForty, L: '', R: `${Wr.check}`, size: 50, check: false, markAt: tWrong },
          { a: tWrong + 0.5, note: `${Wr.check} is not ${E.c}`, colour: g.dangerInk, size: 34 },
        ],
      });
      s += Work.card(t, {
        ...card,
        a: tRight + 0.4,
        border: g.success,
        title: 'Put it right',
        titleCol: g.successInk,
        rows: [
          { a: tRight + 0.5, L: '4x + 8', R: `${E.c}` },
          { a: tBoth + 0.4, op: ['− 8', '− 8'], tone: 'sky', label: 'both sides' },
          { a: tSo24, L: '4x', R: `${E.afterUndo}` },
          { a: tDiv, op: ['÷ 4', '÷ 4'], tone: 'sky', label: 'both sides' },
          {
            a: tX6,
            L: 'x',
            R: [[`${E.x}`, t >= tX6 + 0.5 ? g.successInk : g.white]],
            ring: tX6 + 0.5,
            ringL: 'x',
          },
          { a: tC6, rule: true },
          { a: tC6 + 0.1, L: `4 × ${E.x} + 8`, R: `${E.a * E.x} + 8`, size: 50 },
          { a: tOk, L: '', R: `${E.check}`, size: 50, check: true, markAt: tOk + 1.6 },
        ],
      });
      return s;
    },
  });
})();
