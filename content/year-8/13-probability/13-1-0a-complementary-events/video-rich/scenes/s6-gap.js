// Scene 6: a table that adds up to 80%. The gap on the wheel is the other colours, so not yellow
// is 100% - 15% = 85%, not red and pink added.
(() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const B = D.balloons,
        p = D.pct;
      const T3 = [
        ['red', S.said('Red')],
        ['yellow', S.said('Yellow')],
        ['pink', S.said('Pink')],
      ];
      const tAdd = S.said('Add them up'),
        tE = S.said('Eighty percent'),
        tLess = S.said('That is less'),
        tGap = S.said('There is a gap'),
        tOther = S.said('The box has other'),
        tAsk = S.said('So what is the'),
        tDont = S.said("Don't add"),
        tBecause = S.said('because the gap'),
        tLift = S.said('Lift yellow'),
        tCalc = S.said('One hundred take away');
      const seen = (n) => T3.find(([m]) => m === n);
      let s = Board.board(t, { label: 'Some slices are not in the table' });
      s += Wheel.draw({
        x: 500,
        y: 500,
        r: 300,
        w: {
          slices: B.slices.map((c) => ({
            ...c,
            col:
              c.n === 'other colours'
                ? t > tOther
                  ? c.col
                  : '#FFFFFF'
                : t > seen(c.n)[1]
                  ? c.col
                  : '#FFFFFF',
          })),
        },
        size: 44,
        lift: (n) => (n === 'yellow' ? Wheel.up(t, tLift) : 0),
        text: (n) =>
          n === 'other colours'
            ? t > tOther
              ? ['other', 'colours']
              : t > tGap
                ? ['gap']
                : null
            : t > seen(n)[1]
              ? [n, p(B.of(n))]
              : null,
        ring: (n) =>
          n === 'other colours' && ((t > tGap && t < tAsk) || (t > tBecause && t < tLift))
            ? W.RED_D
            : n !== 'yellow' && t > tCalc
              ? W.GREEN_D
              : null,
      });
      // the table
      const X = 980;
      const k = W.fadeIn(t, 0.3);
      s += `<g opacity="${k.toFixed(3)}"><rect x="${X}" y="130" width="780" height="180" rx="16" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="3"/><path d="M ${X} 220 h 780 M ${X + 260} 130 v 180 M ${X + 520} 130 v 180" stroke="${W.LINE}" stroke-width="3"/></g>`;
      T3.forEach(([n, a], i) => {
        s += ink(t, a, X + 130 + i * 260, 192, n, { anchor: 'middle', ...J(52) });
        s += ink(t, a + 0.3, X + 130 + i * 260, 284, p(B.of(n)), {
          anchor: 'middle',
          ...J(56, W.SKY_D),
        });
      });
      s += ink(t, tAdd, X, 410, `${p(35)} + ${p(15)} + ${p(30)}`, { ...J(64), out: tAsk });
      s += ink(t, tE, X, 510, `=  ${p(100 - B.of('other colours'))}`, {
        ...J(84, W.RED_D),
        out: tAsk,
      });
      s += ink(t, tLess, X + 290, 510, 'less than 100%', { ...J(56, W.RED_D), out: tAsk });
      s += HUD.timedPill(t, 1370, 650, 'The box has other colours too', tOther, {
        tone: 'sky',
        size: 52,
        out: tAsk,
      });
      s += ink(t, tAsk, X, 430, 'P(not yellow)  =  ?', { ...J(76, W.SKY_D), out: tCalc - 0.1 });
      s += ink(t, tDont, X, 560, `${p(35)} + ${p(30)}   ✗   the gap is left out`, {
        ...J(52, W.RED_D),
        out: tCalc - 0.1,
      });
      s += ink(t, tCalc, X, 430, `P(not yellow)  =  100% − ${p(15)}`, J(62));
      s += ink(
        t,
        S.said('eighty-five percent') - 0.2,
        X,
        560,
        `=  ${p(B.not('yellow'))}`,
        J(110, W.GREEN_D),
      );
      return s;
    },
  });
})();
