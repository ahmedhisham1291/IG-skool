// Scene 7, summary: the market at sunset with the lanterns lit, the balance level with one bag
// against 5 kg, and the five rules on the card.
(() => {
  const E = D.dates;
  Lesson.add({
    id: 's7',
    lines: [
      'Let’s sum up.',
      'An equation is like a balance. Both sides are equal.',
      'Whatever you do to one side, do the same to the other.',
      'Undo the steps one at a time, the last step first.',
      'Write one line for each move.',
      'Then check, by putting your answer back in.',
      { text: 'Next time, Omar meets equations with x on both sides.', hold: 0.6 },
      { text: 'See you then!', hold: 1.4 },
    ],
    draw(t, S) {
      const { ease, prog } = K;
      const tA = S.said('An equation is like'),
        tB = S.said('Whatever you do'),
        tC = S.said('Undo the steps'),
        tD = S.said('Write one line'),
        tE = S.said('Then check'),
        tNext = S.said('Next time'),
        tBye = S.said('See you then');
      const g = HUD.C;
      const C = Shot.cam('stall', 'close', ease.io(prog(t, 0, S.dur)) * 0.5);
      const b = Cast.blink(t, 3.3);
      const pose =
        t < tNext
          ? { ...Cast.pose('present'), face: 'explaining', blink: b }
          : { ...Cast.pose('wave'), face: 'happy', blink: b };
      const sh = Shot.stall(C, t, {
        gold: true,
        lit: 1,
        balance: { left: Shot.bags(1, 'dates'), right: [{ kind: 'w', m: E.x }], unit: E.x },
        omar: pose,
        cat: { mode: 'sleep' },
      });
      let s = sh.svg + '<rect width="1920" height="1080" fill="#F29E4C" opacity="0.1"/>';
      const { L, R } = sh.bal.pans;
      s +=
        HUD.pill(L.x, L.bottom + 50, 'x', 1, { size: 42 }) +
        HUD.pill(R.x, R.bottom + 50, '5', 1, { size: 42 });
      const rules = [
        [tA, 'An equation is a balance'],
        [tB, 'Same to both sides'],
        [tC, 'Undo the last step first'],
        [tD, 'One line per move'],
        [tE, 'Check: put it back in'],
      ];
      let card = '';
      const x0 = 1270,
        y0 = 60,
        w = 620;
      const k0 = ease.out(prog(t, 0.6, 0.6));
      const shown = rules.reduce((a, [ta]) => a + ease.out(prog(t, ta - 0.3, 0.4)), 0);
      const h = 100 + Math.max(0.4, shown) * 92;
      card += `<g opacity="${k0.toFixed(3)}"><rect x="${x0 + 6}" y="${y0 + 10}" width="${w}" height="${h}" rx="28" fill="${g.inkDeep}" opacity="0.3"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="28" fill="${g.ink}" stroke="#1F3A5E" stroke-width="2"/>`;
      card += HUD.T(x0 + 36, y0 + 60, 'Solving equations', {
        anchor: 'start',
        fam: 'Inter',
        weight: 500,
        size: 32,
        fill: g.muted,
      });
      rules.forEach(([a, txt], i) => {
        const k = K.pop(t, a, 0.45);
        if (k <= 0) return;
        const y = y0 + 140 + i * 92;
        card += `<g transform="translate(${x0 + 70},${y - 12}) scale(${k.toFixed(3)})">${HUD.ring(0, 0, 26, Math.min(1, (t - a) / 0.8), { w: 5 })}${HUD.T(0, 12, String(i + 1), { size: 32, fill: g.white })}</g>`;
        card += `<g opacity="${Math.min(1, k).toFixed(3)}">${HUD.T(x0 + 120, y, txt, { anchor: 'start', size: 40, fill: g.white })}</g>`;
      });
      s += card + '</g>';
      s += HUD.timedPill(t, (L.x + R.x) / 2, 118, 'Next: x on both sides', tNext + 0.3, {
        tone: 'brass',
        size: 42,
      });
      if (sh.om)
        s += HUD.bubble(
          t,
          tBye,
          'Bye!',
          sh.om.head.x + 30,
          sh.om.head.y - 170,
          sh.om.head.x + 10,
          sh.om.head.y - 50,
          { size: 46 },
        );
      return s;
    },
  });
})();
