// Scene 4, do it with me: percentages, so the whole wheel is 100%. Not mango from mango, then the
// other way round: open from not open.
(() => {
  const W = Work;
  const { ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const p = D.pct;
      const tWhole = S.said('So the whole wheel'),
        tJ = S.said('At the juice'),
        tM = S.said('thirty-five percent'),
        tAsk = S.said('What is the probability of not'),
        tWhat = S.said('What do we take'),
        tLift = S.said('Thirty-five percent.', tWhat),
        tCalc = S.said('One hundred take away'),
        tAns = S.said('So not mango'),
        tOther = S.said('Now the other way'),
        tSl = S.said('The probability that the big'),
        tEight = S.said('eight percent'),
        tAsk2 = S.said('What is the probability that it'),
        tKnow = S.said('This time we know'),
        tFill = S.said('But open and'),
        tTake = S.said('So take the slice'),
        tCalc2 = S.said('One hundred take away eight'),
        tAns2 = S.said('The slide is open with'),
        tBoth = S.said('The rule works');
      const second = t > tSl - 0.3;
      let s = Board.board(t, { label: 'Do it with me' });
      s += Wheel.draw({
        x: 500,
        y: 500,
        r: 300,
        w: second ? D.slide : D.juice,
        size: second ? 46 : 38,
        lift: (n) =>
          n === 'mango' ? Wheel.up(t, tLift) : n === 'not open' ? Wheel.up(t, tTake) : 0,
        text: (n) =>
          ({
            mango: t > tJ ? (t > tM ? ['mango', p(35)] : ['mango']) : null,
            'not mango': t > tAsk ? (t > tAns ? ['not mango', p(65)] : ['not mango', '?']) : null,
            'not open': t > tSl ? (t > tEight ? ['not open', p(8)] : ['not open']) : null,
            open: t > tAsk2 ? (t > tAns2 ? ['open', p(92)] : ['open', '?']) : null,
          })[n],
        ring: (n) =>
          (n === 'mango' && t > tWhat && t < tLift) || (n === 'not open' && t > tKnow && t < tFill)
            ? W.BRASS_D
            : (n === 'not mango' && t > tAns && t < tOther) || (n === 'open' && t > tAns2)
              ? W.GREEN_D
              : null,
        hub:
          (t > tWhole && t < tLift) || (t > tFill && t < tTake)
            ? ['whole', '100%', W.fadeIn(t, t > tOther ? tFill : tWhole)]
            : null,
      });
      const X = 960;
      const o = { out: tOther - 0.1 };
      s += ink(t, tWhole, X, 200, 'whole wheel  =  100%', { ...J(56, W.GREEN_D), out: tBoth });
      s += ink(t, tM, X, 310, `P(mango)  =  ${p(35)}`, { ...J(76), ...o });
      s += ink(t, tAsk, X, 460, 'P(not mango)  =  ?', { ...J(76, W.SKY_D), out: tCalc - 0.1 });
      s += ink(t, tCalc, X, 460, `P(not mango)  =  100% − ${p(35)}`, { ...J(70), ...o });
      s += ink(t, tAns - 0.6, X, 590, `=  ${p(D.juice.not('mango'))}`, {
        ...J(104, W.GREEN_D),
        ...o,
      });
      s += HUD.timedPill(t, 1290, 730, 'What do we take away?', tWhat, {
        tone: 'brass',
        size: 48,
        out: tLift,
      });
      s += ink(t, tEight, X, 310, `P(not open)  =  ${p(8)}`, J(76));
      s += ink(t, tAsk2, X, 460, 'P(open)  =  ?', { ...J(76, W.SKY_D), out: tCalc2 - 0.1 });
      s += ink(t, tCalc2, X, 460, `P(open)  =  100% − ${p(8)}`, J(76));
      s += ink(t, tAns2, X, 590, `=  ${p(D.slide.not('not open'))}`, J(104, W.GREEN_D));
      s += HUD.timedPill(t, 1330, 760, 'event  ⇄  not event', tBoth, { tone: 'green', size: 60 });
      return s;
    },
  });
})();
