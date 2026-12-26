// Scene 5, the common mistake: Omar says "not win" is "lose". The wheel shows draw is still
// there, so both slices come off: lose = 1 - 0.5 - 0.2 = 0.3, and not lose = 1 - 0.3 = 0.7.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const M = D.team,
        d = D.dec;
      const tTeam = S.said("Omar's team"),
        tWin = S.said('The probability that they win'),
        tDraw = S.said('The probability that they draw'),
        tSays = S.said('Omar says'),
        tHalf = S.said('That is zero point five'),
        tWrong = S.said('So we lose'),
        tLook = S.said('Look at the wheel'),
        tLift = S.said('Lift out the win'),
        tLeft = S.said('What is left'),
        tToo = S.said('but draw is there'),
        tMeans = S.said('Not win means'),
        tBoth = S.said('So take both'),
        tCalc = S.said('One take away zero point five, take'),
        tLose = S.said('The probability that they lose'),
        tNL = S.said('And not lose'),
        tOnly = S.said('Lift out only'),
        tC2 = S.said('One take away zero point three'),
        tAsk = S.said('Before you take');
      let s = Board.board(t, { label: 'A common mistake' });
      s += Wheel.draw({
        x: 500,
        y: 500,
        r: 300,
        w: M,
        size: 50,
        lift: (n) =>
          n === 'win'
            ? Wheel.up(t, tLift, tNL)
            : n === 'draw'
              ? Wheel.up(t, tBoth, tNL)
              : Wheel.up(t, tOnly),
        text: (n) =>
          t < tTeam
            ? null
            : n === 'win'
              ? t > tWin
                ? [n, d(M.of(n))]
                : [n]
              : n === 'draw'
                ? t > tDraw
                  ? [n, d(M.of(n))]
                  : [n]
                : t > tLose
                  ? [n, d(M.of(n))]
                  : [n],
        ring: (n) =>
          n === 'draw' && t > tToo && t < tBoth
            ? W.RED_D
            : n === 'lose' && t > tLose && t < tNL
              ? W.GREEN_D
              : n !== 'lose' && t > tC2
                ? W.GREEN_D
                : null,
      });
      const X = 980;
      s += ink(t, tSays, X, 220, 'Omar:', { size: 46, fill: W.INK2, out: tMeans });
      s += ink(t, tSays + 0.8, X, 320, `not win  =  1 − ${d(M.of('win'))}`, {
        ...J(72),
        out: tMeans,
      });
      s += ink(t, tHalf, X, 410, `=  ${d(M.not('win'))}`, { ...J(72), out: tMeans });
      s += ink(t, tWrong, X, 530, `lose  =  ${d(M.not('win'))}`, {
        ...J(84, W.RED_D),
        out: tMeans,
      });
      if (t > tLook && t < tMeans)
        s += `<path d="M ${X - 8} 504 H ${X + 400 * W.fadeIn(t, tLook, 0.5)}" stroke="${W.RED_D}" stroke-width="9" stroke-linecap="round"/>`;
      s += HUD.timedPill(t, 1290, 680, 'draw is still on the wheel!', tToo, {
        tone: 'red',
        size: 52,
        out: tMeans,
      });
      s += ink(t, tMeans, X, 200, 'not win  =  draw or lose', J(64, W.SKY_D));
      s += ink(t, tCalc, X, 350, `P(lose)  =  1 − ${d(M.of('win'))} − ${d(M.of('draw'))}`, J(68));
      s += ink(t, tLose - 1, X, 450, `=  ${d(M.not('win', 'draw'))}`, J(92, W.GREEN_D));
      s += ink(t, tC2, X, 610, `P(not lose)  =  1 − ${d(M.of('lose'))}`, J(68));
      s += ink(t, tC2 + 2.2, X, 710, `=  ${d(M.not('lose'))}`, J(92, W.GREEN_D));
      s += HUD.timedPill(t, 1240, 850, 'Ask: what is still on the wheel?', tAsk, {
        tone: 'brass',
        size: 52,
      });
      s += Board.kid(
        t,
        'omar',
        by(t, [
          [0, P('count', 'smug', -25)],
          [tLook, P('think', 'puzzled', -25)],
          [tToo, P('stand', 'oops', -25)],
        ]),
        { x: 1760, y: 925, h: 300, a: tSays, out: tMeans },
      );
      return s;
    },
  });
})();
