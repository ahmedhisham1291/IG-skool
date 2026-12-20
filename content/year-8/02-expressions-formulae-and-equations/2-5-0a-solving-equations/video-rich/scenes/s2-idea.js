// Scene 2, the idea: an equation is a balance. The bags are x, so the pans say 3x + 4 = 19.
// Taking 4 kg off one side only tips the scale; taking 4 kg off both sides keeps it level.
(() => {
  const E = D.dates;
  Lesson.add({
    id: 's2',
    lines: [
      'An equation is like this balance.',
      'The equals sign means both sides weigh the same.',
      'We call the weight of one bag x.',
      'So three bags weigh three x.',
      'With the four-kilogram weight, the left side is three x plus four.',
      'The right side is nineteen.',
      { text: 'So three x plus four equals nineteen.', hold: 0.8 },
      { text: 'Take the four kilograms off the left side only.', hold: 1.2 },
      { text: 'The scale tips!', hold: 0.6 },
      'The two sides are not equal any more.',
      { text: 'Put it back.', hold: 1.2 },
      { text: 'Now take four kilograms off both sides.', hold: 1.1 },
      { text: 'The scale stays level.', hold: 0.8 },
      { text: 'Whatever you do to one side, do the same to the other side.', hold: 1.2 },
    ],
    draw(t, S) {
      const { ease, prog } = K;
      const tEq = S.said('An equation is'),
        tSign = S.said('The equals sign'),
        tX = S.said('We call the weight'),
        tThree = S.said('So three bags'),
        tLeftSide = S.said('the left side is three'),
        tRightSide = S.said('The right side is'),
        tSo = S.said('So three x plus four equals'),
        tTake = S.said('Take the four kilograms'),
        tTips = S.said('The scale tips'),
        tNot = S.said('The two sides are not'),
        tBack = S.said('Put it back'),
        tBoth = S.said('Now take four kilograms off both'),
        tStays = S.said('The scale stays'),
        tWhat = S.said('Whatever you do');
      const C = Shot.cam('stall', 'close', ease.io(prog(t, 0, S.dur)));
      const g = HUD.C;
      // the 4 kg on the left: off at tTake + 1, back at tBack + 0.3, off again with the right one
      const pL4 =
        Math.min(Shot.leave(t, tTake + 0.9), 1) +
        Shot.arrive(t, tBack + 0.3, 0.8) -
        (1 - Shot.leave(t, tBoth + 1.0));
      const pR4 = Shot.leave(t, tBoth + 1.0);
      const left = [
        ...Shot.bags(E.a, 'dates'),
        { kind: 'w', m: E.b, p: Math.max(0, Math.min(1, pL4)) },
      ];
      const right = Shot.weights(E.right).map((it, i) => (i === 3 ? { ...it, p: pR4 } : it));
      const b = Cast.blink(t, 3.3, 1.1);
      let pose;
      if (t < tX) pose = { ...Cast.pose('present'), face: 'explaining', blink: b };
      else if (t < tTake) pose = { ...Cast.pose('point'), face: 'happy', blink: b };
      else if (t < tBack) pose = { ...Cast.pose('shrug'), face: 'surprised', blink: b };
      else if (t < tStays) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else pose = { ...Cast.pose('thumbsUp'), face: 'proud', blink: b };
      const tipK = t > tTake + 1.2 && t < tBack + 0.8;
      const sh = Shot.stall(C, t, {
        balance: { left, right, unit: E.x },
        omar: pose,
        cat: { mode: tipK ? 'startle' : 'sleep' },
      });
      let s = sh.svg;
      const { L, R } = sh.bal.pans;
      // the side labels under the pans
      let lt = '3 bags + 4 kg',
        la = -1,
        tone = 'plain';
      if (t >= tThree) [lt, la] = ['3x', tThree];
      if (t >= tLeftSide) [lt, la] = ['3x + 4', tLeftSide];
      if (t >= tTake + 1.2) [lt, la, tone] = ['3x', tTake + 1.2, 'red'];
      if (t >= tBack + 0.8) [lt, la, tone] = ['3x + 4', tBack + 0.8, 'plain'];
      if (t >= tBoth + 1.4) [lt, la, tone] = ['3x + 4 − 4', tBoth + 1.4, 'sky'];
      s += HUD.timedPill(t, L.x, L.bottom + 52, lt, la, { size: 40, tone });
      let rt = '19 kg',
        ra = -1,
        rtone = 'plain';
      if (t >= tRightSide) [rt, ra] = ['19', tRightSide];
      if (t >= tBoth + 1.4) [rt, ra, rtone] = ['19 − 4', tBoth + 1.4, 'sky'];
      s += HUD.timedPill(t, R.x, R.bottom + 52, rt, ra, { size: 40, tone: rtone });
      // the bag is x
      if (t >= tX && t < tThree + 0.2) {
        const k = ease.out(prog(t, tX, 0.4)) * (1 - ease.out(prog(t, tThree, 0.3)));
        s += `<circle cx="${L.x - 0.2 * L.k}" cy="${L.y - 0.18 * L.k}" r="${0.2 * L.k}" fill="none" stroke="${g.brass}" stroke-width="6" opacity="${k}"/>`;
      }
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, '1 bag = x kg', tX + 0.3, {
        tone: 'brass',
        size: 42,
        out: tSo,
      });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, 'Not equal!', tTips, {
        tone: 'red',
        size: 44,
        out: tBack + 0.6,
      });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, 'Still level', tStays, {
        tone: 'green',
        size: 44,
        out: tWhat - 0.2,
      });
      if (sh.cat)
        s += HUD.bubble(
          t,
          tTips + 0.2,
          'Mrrow!',
          sh.cat.head.x + 30,
          sh.cat.head.y - 80,
          sh.cat.head.x,
          sh.cat.head.y,
          { size: 38, out: tBack + 0.6 },
        );
      const card = { x: 1310, y: 60, w: 570, eqX: 300, title: 'The balance as an equation' };
      s += Work.card(t, {
        ...card,
        a: tSign,
        out: tBack + 0.6,
        rows: [
          { a: tSign + 0.2, note: '=  means the same weight', colour: g.muted, size: 32 },
          { a: tSo, L: '3x + 4', R: '19' },
          { a: tTake + 1.2, op: ['− 4', null], tone: 'red', label: 'left only' },
          {
            a: tNot,
            L: '3x',
            R: '19',
            sign: '≠',
            signCol: g.dangerInk,
            colour: g.dangerInk,
            check: false,
            markAt: tNot + 0.4,
          },
        ],
      });
      s += Work.card(t, {
        ...card,
        a: tBack + 1.0,
        rows: [
          { a: tBack + 1.0, note: '=  means the same weight', colour: g.muted, size: 32 },
          { a: tBack + 1.0, L: '3x + 4', R: '19' },
          { a: tBoth + 1.4, op: ['− 4', '− 4'], tone: 'sky', label: 'both sides' },
          { a: tStays, note: 'still level: still equal', colour: g.successInk, size: 32 },
          { a: tWhat, rule: true },
          { a: tWhat + 0.2, note: 'Do the same', colour: g.brass, size: 40 },
          { a: tWhat + 0.6, note: 'to both sides.', colour: g.brass, size: 40 },
        ],
      });
      return s;
    },
  });
})();
