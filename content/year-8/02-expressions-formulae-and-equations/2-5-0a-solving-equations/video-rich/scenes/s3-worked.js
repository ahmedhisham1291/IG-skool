// Scene 3, fully worked: 3x + 4 = 19. Take 4 from both sides (the 4 kg weights leave both pans),
// 3x = 15; divide both sides by 3 (each pan splits into three coloured groups, two groups leave
// each side), x = 5; check by substituting: 3 × 5 + 4 = 15 + 4 = 19.
(() => {
  const E = D.dates;
  Lesson.add({
    id: 's3',
    lines: [
      'Now let’s solve it, one step at a time.',
      'Here is our equation. Three x plus four equals nineteen.',
      'We want x on its own.',
      'First, undo the plus four.',
      { text: 'Take four from both sides.', hold: 1.4 },
      'On the left, three x plus four, take four, leaves three x.',
      'On the right, nineteen take four is fifteen.',
      { text: 'So three x equals fifteen.', hold: 0.6 },
      'Next, undo the times three.',
      'Three x means three times x, so divide both sides by three.',
      { text: 'Split each side into three equal groups.', hold: 1.3 },
      { text: 'Keep one group on each side.', hold: 1.4 },
      { text: 'Fifteen divided by three is five, so x equals five.', hold: 0.8 },
      'Now check it: put five in place of x.',
      'Three times five is fifteen.',
      'Fifteen plus four is nineteen.',
      { text: 'It balances! One bag weighs five kilograms.', hold: 1.0 },
      { text: 'Notice the order. We undid the plus four first, then the times three.', hold: 1.0 },
    ],
    draw(t, S) {
      const { ease, prog } = K;
      const tHere = S.said('Here is our equation'),
        tOwn = S.said('We want x'),
        tTake = S.said('Take four from both'),
        tLeft = S.said('On the left'),
        tRight = S.said('On the right'),
        tSo15 = S.said('So three x equals'),
        tNext = S.said('Next, undo'),
        tDiv = S.said('divide both sides by three'),
        tSplit = S.said('Split each side'),
        tKeep = S.said('Keep one group'),
        tOne = S.said('Fifteen divided by three'),
        tX5 = S.said('so x equals five'),
        tCheck = S.said('Now check it'),
        tPut = S.said('put five in place'),
        tT = S.said('Three times five'),
        tP = S.said('Fifteen plus four'),
        tBal = S.said('It balances'),
        tOrder = S.said('Notice the order');
      const C = Shot.cam('close', 'stall', ease.io(prog(t, 0, S.dur)));
      const g = HUD.C;
      const off4 = Shot.leave(t, tTake + 0.4);
      const grp = (i) => (i === 0 ? 1 : Shot.leave(t, tKeep + 0.5 + (i - 1) * 0.5));
      const left = [
        ...Shot.bags(E.a, 'dates').map((it) => ({ ...it, p: grp(it.g) })),
        { kind: 'w', m: E.b, p: off4 },
      ];
      let gi = 0;
      const right = E.right.map((m, i) => {
        if (i === 3) return { kind: 'w', m, p: off4 };
        const g0 = gi++;
        return { kind: 'w', m, g: g0, p: grp(g0) };
      });
      const groups = ease.out(prog(t, tSplit, 0.6));
      const b = Cast.blink(t, 3.2, 0.5);
      let pose;
      if (t < tTake) pose = { ...Cast.pose('present'), face: 'explaining', blink: b };
      else if (t < tNext) pose = { ...Cast.pose('point'), face: 'happy', blink: b };
      else if (t < tOne) pose = { ...Cast.pose('count'), face: 'thinking', blink: b };
      else if (t < tCheck) pose = { ...Cast.pose('thumbsUp'), face: 'proud', blink: b };
      else if (t < tBal) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tOrder) pose = { ...Cast.pose('celebrate'), face: 'laughing', blink: b };
      else pose = { ...Cast.pose('point'), face: 'explaining', blink: b };
      const sh = Shot.stall(C, t, {
        balance: { left, right, unit: E.x, groups },
        omar: pose,
        cat: { mode: 'sleep' },
      });
      let s = sh.svg;
      const { L, R } = sh.bal.pans;
      let lt = ['3x + 4', tHere],
        rt = ['19', tHere];
      if (t >= tLeft) lt = ['3x', tLeft];
      if (t >= tRight) rt = ['15', tRight];
      if (t >= tKeep + 1.6)
        [lt, rt] = [
          ['x', tKeep + 1.6],
          ['5', tKeep + 1.6],
        ];
      s += HUD.timedPill(t, L.x, L.bottom + 52, lt[0], lt[1], { size: 42 });
      s += HUD.timedPill(t, R.x, R.bottom + 52, rt[0], rt[1], { size: 42 });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, 'x on its own', tOwn, {
        tone: 'brass',
        size: 42,
        out: tTake,
      });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, '3 equal groups', tSplit + 0.3, {
        tone: 'sky',
        size: 42,
        out: tOne,
      });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, '1 bag = 5 kg', tOne, {
        tone: 'green',
        size: 44,
        out: tCheck,
      });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, 'Undo + 4, then undo × 3', tOrder + 0.4, {
        tone: 'brass',
        size: 40,
      });
      s += Work.card(t, {
        a: tHere,
        x: 1310,
        y: 40,
        w: 570,
        eqX: 300,
        title: 'Solve it, one move per line',
        rows: [
          { a: tHere + 0.4, L: '3x + 4', R: '19' },
          { a: tTake, op: ['− 4', '− 4'], tone: 'sky', label: 'both sides' },
          { a: tSo15, L: '3x', R: '15' },
          { a: tDiv, op: ['÷ 3', '÷ 3'], tone: 'sky', label: 'both sides' },
          {
            a: tX5,
            L: 'x',
            R: [['5', t >= tX5 + 0.5 ? g.successInk : g.white]],
            ring: tX5 + 0.5,
            ringL: 'x',
          },
          { a: tCheck, rule: true },
          { a: tPut, note: 'Check: put x = 5 back in', colour: g.brass, size: 32 },
          { a: tT, L: '3 × 5 + 4', R: '15 + 4', size: 50 },
          { a: tP, L: '', R: '19', size: 50, check: true, markAt: tBal },
        ],
      });
      return s;
    },
  });
})();
