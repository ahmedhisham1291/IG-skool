// Scene 3, worked fully: the notation P( ), not gold = 1 - 0.15 = 0.85 with a check, the same for
// green, then the rule for any event A, one line per move beside the wheel.
(() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const F = D.fair,
        d = D.dec;
      const tP = S.said('Capital P means'),
        tEv = S.said('The event goes'),
        tSays = S.said('So this says'),
        tWhole = S.said('Now start with'),
        tLift = S.said('Lift out the gold'),
        tTake = S.said('One take away'),
        tAns = S.said('So the probability of not gold'),
        tCheck = S.said("Let's check"),
        tBack = S.said('Put the slice back'),
        tSum = S.said('Zero point one five plus'),
        tFull = S.said('The wheel is full'),
        tGreen = S.said('Now try green'),
        tPg = S.said('zero point three'),
        tLg = S.said('Lift out the green'),
        tTg = S.said('One take away zero point three'),
        tAg = S.said('So the probability of not green'),
        tAll = S.said('It works for every'),
        tA = S.said('Call the event'),
        tDash = S.said('A with a small'),
        tRule = S.said('The probability of not A');
      let s = Board.board(t, { label: 'Worked example' });
      s += Wheel.draw({
        x: 500,
        y: 500,
        r: 300,
        w: F,
        size: 44,
        lift: (n) =>
          n === 'gold' ? Wheel.up(t, tLift, tBack) : n === 'green' ? Wheel.up(t, tLg, tAll) : 0,
        text: (n) => (n === 'gold' || (n === 'green' && t > tPg) ? [n, d(F.of(n))] : [n]),
        ring: (n) =>
          (n === 'gold' && t > tSays && t < tWhole) || (n === 'green' && t > tPg && t < tLg)
            ? W.BRASS_D
            : null,
        hub:
          t > tWhole && t < tLift
            ? ['whole', '1', W.fadeIn(t, tWhole)]
            : t > tAns && t < tBack
              ? ['not gold', d(F.not('gold')), W.fadeIn(t, tAns)]
              : t > tFull && t < tLg
                ? ['whole', '1', W.fadeIn(t, tFull)]
                : t > tAg && t < tAll
                  ? ['not green', d(F.not('green')), W.fadeIn(t, tAg)]
                  : null,
      });
      const X = 960;
      // the notation, then the gold working
      const o1 = { out: tGreen - 0.1 };
      const kp = W.fadeIn(t, tP) * (1 - W.fadeIn(t, tGreen - 0.1, 0.35));
      if (kp > 0)
        s += `<g opacity="${kp.toFixed(3)}"><text x="${X}" y="210" font-family="Jost" font-weight="600" font-size="104" fill="${W.INK}"><tspan fill="${W.SKY_D}">P</tspan>${t > tEv ? `<tspan>(</tspan><tspan fill="${W.BRASS_D}">gold</tspan><tspan>)</tspan>` : ''}${t > S.said('zero point one five') ? `<tspan> = ${d(F.of('gold'))}</tspan>` : ''}</text></g>`;
      s += ink(t, tP, X, 285, 'P means "the probability of"', {
        size: 40,
        fill: W.SKY_D,
        out: tWhole,
      });
      s += ink(t, tEv, X, 340, 'the event goes in brackets', {
        size: 40,
        fill: W.BRASS_D,
        out: tWhole,
      });
      s += ink(t, tWhole, X, 350, 'whole wheel  =  1', { ...J(64), ...o1 });
      s += ink(t, tTake, X, 480, `P(not gold)  =  1 − ${d(F.of('gold'))}`, { ...J(72), ...o1 });
      s += ink(t, tAns - 1.2, X, 590, `=  ${d(F.not('gold'))}`, { ...J(100, W.GREEN_D), ...o1 });
      s += ink(t, tSum, X, 740, `Check:  ${d(F.of('gold'))} + ${d(F.not('gold'))} = 1  ✓`, {
        ...J(60, W.GREEN_D),
        ...o1,
      });
      s += ink(t, tCheck, X, 670, 'Put the slice back.', { size: 40, fill: W.INK2, ...o1 });
      // green
      const o2 = { out: tAll - 0.1 };
      s += ink(t, tPg, X, 260, `P(green)  =  ${d(F.of('green'))}`, { ...J(84), ...o2 });
      s += ink(t, tTg, X, 430, `P(not green)  =  1 − ${d(F.of('green'))}`, { ...J(72), ...o2 });
      s += ink(t, tAg - 1, X, 550, `=  ${d(F.not('green'))}`, { ...J(100, W.GREEN_D), ...o2 });
      // the rule
      s += ink(t, tAll, X, 220, 'For every event:', { size: 52 });
      s += ink(t, tA, X, 340, 'A   is the event', J(66, W.BRASS_D));
      s += ink(t, tDash, X, 440, 'A′   means not A', J(66, W.SKY_D));
      const k = W.fadeIn(t, tRule);
      if (k > 0)
        s += `<g opacity="${k.toFixed(3)}"><rect x="${X - 20}" y="540" width="860" height="200" rx="28" fill="#E3F6EF" stroke="${W.GREEN_D}" stroke-width="5"/>${HUD.T(X + 410, 672, 'P(A′) = 1 − P(A)', { size: 96, fill: W.GREEN_D })}</g>`;
      return s;
    },
  });
})();
