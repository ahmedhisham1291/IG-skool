// Scene 6, your turn: five bags of dates and a 3 kg weight balance 38 kg, so 5x + 3 = 38.
// A real 5-second pause, then: take 3 from both sides, 5x = 35; divide both sides by 5, x = 7;
// check 5 × 7 + 3 = 35 + 3 = 38. Then the cat jumps on a pan to be weighed too.
(() => {
  const E = D.turn;
  const CAT_KG = 4;
  Lesson.add({
    id: 's6',
    lines: [
      'Your turn.',
      'Five bags of dates and a three-kilogram weight balance thirty-eight kilograms.',
      'Solve five x plus three equals thirty-eight.',
      { text: 'Pause the video now, and work it out.', hold: 5.0 },
      'Ready?',
      { text: 'First, take three from both sides.', hold: 0.8 },
      'Thirty-eight take away three is thirty-five, so five x equals thirty-five.',
      'Then divide both sides by five.',
      'Thirty-five divided by five is seven, so x equals seven.',
      'Check: five times seven is thirty-five, and thirty-five plus three is thirty-eight.',
      { text: 'One bag weighs seven kilograms.', hold: 0.6 },
      { text: 'Oh! The cat wants to be weighed too.', hold: 2.6 },
    ],
    draw(t, S) {
      const { ease, prog, lerp } = K;
      const tFive = S.said('Five bags of dates'),
        tSolve = S.said('Solve five x'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready?'),
        tTake = S.said('First, take three'),
        t35 = S.said('so five x equals'),
        tDiv = S.said('Then divide'),
        tX7 = S.said('so x equals seven'),
        tCheck = S.said('Check: five times'),
        tPlus = S.said('and thirty-five plus'),
        tOne = S.said('One bag weighs'),
        tCat = S.said('Oh! The cat');
      const g = HUD.C;
      const C = Shot.cam('stall', 'close', ease.io(prog(t, tReady, 6)));
      const off3 = Shot.leave(t, tTake + 0.4);
      const appear = (i) => Shot.arrive(t, tFive + 0.4 + i * 0.22);
      const left = [
        ...Shot.bags(E.a, 'dates').map((it, i) => ({ ...it, p: appear(i) })),
        { kind: 'w', m: E.b, p: off3 * appear(5) },
      ];
      const right = E.right.map((m, i) => ({
        kind: 'w',
        m,
        p: (i === 4 ? off3 : 1) * appear(6 + i),
      }));
      // the cat: on its crate, then a jump onto the right pan
      const jump = ease.io(prog(t, tCat + 0.3, 0.9));
      const landed = jump >= 1;
      const b = Cast.blink(t, 3.1, 0.3);
      let pose;
      if (t < tPause) pose = { ...Cast.pose('present'), face: 'explaining', blink: b };
      else if (t < tReady) pose = { ...Cast.pose('write'), face: 'thinking', blink: b };
      else if (t < tOne) pose = { ...Cast.pose('point'), face: 'happy', blink: b };
      else if (t < tCat) pose = { ...Cast.pose('thumbsUp'), face: 'proud', blink: b };
      else pose = { ...Cast.pose('stand'), face: landed ? 'laughing' : 'surprised', blink: b };
      const sh = Shot.stall(C, t, {
        balance: {
          left,
          right,
          unit: E.x,
          extra: { R: CAT_KG * (landed ? 1 : 0) * ease.out(prog(t, tCat + 1.2, 0.3)) },
        },
        omar: pose,
        cat:
          jump > 0 ? null : { mode: t > tCat - 0.6 ? 'sit' : 'sleep', blink: Cast.blink(t, 2.5) },
      });
      let s = sh.svg;
      const { L, R } = sh.bal.pans;
      if (jump > 0) {
        const from = C.P(1.55, 0.32, 0.9),
          kFrom = (C.F * 0.42) / from.z / 140,
          kTo = (R.k * 0.42) / 140;
        const x = lerp(from.x, R.x + 0.1 * R.rx, jump),
          y = lerp(from.y, R.y, jump) - Math.sin(jump * Math.PI) * 160;
        const k = lerp(kFrom, kTo, jump);
        s += `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${k.toFixed(4)})">${Critters.catSvg(t, { mode: landed ? 'sit' : 'startle', blink: Cast.blink(t, 2.5) })}</g>`;
        if (landed)
          s += HUD.bubble(
            t,
            tCat + 1.4,
            'Meow! How much?',
            R.x + 40,
            R.y - 0.75 * R.k,
            R.x + 10,
            R.y - 0.4 * R.k,
            { size: 40 },
          );
      }
      let lt = ['5x + 3', tSolve],
        rt = ['38', tSolve];
      if (t >= t35)
        [lt, rt] = [
          ['5x', t35],
          ['35', t35],
        ];
      s += HUD.timedPill(t, L.x, L.bottom + 52, lt[0], lt[1], { size: 42 });
      s += HUD.timedPill(t, R.x, R.bottom + 52, rt[0], rt[1], { size: 42, out: tCat });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, '1 bag = ? kg', tSolve, {
        tone: 'brass',
        size: 44,
        out: tReady,
      });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, '1 bag = 7 kg', tOne, {
        tone: 'green',
        size: 44,
        out: tCat + 1.2,
      });
      s += Work.card(t, {
        a: tSolve,
        x: 1310,
        y: 40,
        w: 570,
        eqX: 300,
        title: 'Your turn',
        titleCol: g.brass,
        rows: [
          { a: tSolve + 0.2, L: '5x + 3', R: `${E.c}` },
          { a: tTake, op: ['− 3', '− 3'], tone: 'sky', label: 'both sides' },
          { a: t35, L: '5x', R: `${E.afterUndo}` },
          { a: tDiv, op: ['÷ 5', '÷ 5'], tone: 'sky', label: 'both sides' },
          {
            a: tX7,
            L: 'x',
            R: [[`${E.x}`, t >= tX7 + 0.5 ? g.successInk : g.white]],
            ring: tX7 + 0.5,
            ringL: 'x',
          },
          { a: tCheck, rule: true },
          { a: tCheck + 0.1, L: `5 × ${E.x} + 3`, R: `${E.a * E.x} + 3`, size: 50 },
          { a: tPlus, L: '', R: `${E.check}`, size: 50, check: true, markAt: tPlus + 1.6 },
        ],
      });
      s += HUD.pauseCard(t, tPause, S.lines[3].end - tPause, 1595, 500);
      return s;
    },
  });
})();
