// Scene 7, your turn: Yassin's chess game, win 0.4 and draw 0.25. Four probabilities, a 5-second
// pause, then the four answers one by one, each shown on the wheel.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const C = D.chess,
        d = D.dec;
      const tY = S.said('Yassin plays'),
        tWin = S.said('The probability that he wins'),
        tDraw = S.said('The probability that he draws'),
        tFind = S.said('Find the probability'),
        tPause = S.said('work them out') + 0.9,
        tReady = S.said('Ready'),
        a1 = S.said('Not win', tReady),
        a2 = S.said('Not draw', tReady),
        a3 = S.said('Lose', a2),
        a4 = S.said('Not lose', a3),
        tDone = S.said('Did you get');
      const gone = (n) =>
        t < a1
          ? 0
          : t < a2
            ? n === 'win'
              ? Wheel.up(t, a1 + 0.3, a2 - 0.8)
              : 0
            : t < a3
              ? n === 'draw'
                ? Wheel.up(t, a2, a3 - 0.8)
                : 0
              : t < a4
                ? n === 'lose'
                  ? 0
                  : Wheel.up(t, a3 + 0.6, a4 - 0.8)
                : n === 'lose'
                  ? Wheel.up(t, a4 + 0.3, tDone)
                  : 0;
      let s = Board.board(t, { label: 'Your turn' });
      s += Wheel.draw({
        x: 460,
        y: 560,
        r: 260,
        w: C,
        size: 46,
        lift: gone,
        text: (n) =>
          t < tY
            ? null
            : (n === 'win' && t > tWin) ||
                (n === 'draw' && t > tDraw) ||
                (n === 'lose' && t > a4 - 1)
              ? [n, d(C.of(n))]
              : [n],
      });
      s += ink(t, tWin, 90, 155, `P(win) = ${d(C.of('win'))}`, J(58));
      s += ink(t, tDraw, 500, 155, `P(draw) = ${d(C.of('draw'))}`, J(58));
      const X = 960;
      [
        ['P(not win)', S.said('not win', tFind), a1, `1 − ${d(40)}`, C.not('win')],
        ['P(not draw)', S.said('not draw', tFind), a2, `1 − ${d(25)}`, C.not('draw')],
        ['P(lose)', S.said('lose', tFind), a3, `1 − ${d(40)} − ${d(25)}`, C.not('win', 'draw')],
        ['P(not lose)', S.said('and not lose', tFind), a4, `1 − ${d(35)}`, C.not('lose')],
      ].forEach(([q, ask, a, calc, ans], i) => {
        const y = 255 + i * 165;
        s += ink(t, ask, X, y, q, J(64, W.SKY_D));
        s += ink(t, a + 1, X + 370, y, `=  ${calc}`, J(58));
        const next = [a2, a3, a4, tDone][i];
        s += ink(
          t,
          Math.max(a + 2, next - 1.6),
          X + 370,
          y + 76,
          `=  ${d(ans)}  ✓`,
          J(70, W.GREEN_D),
        );
      });
      s += HUD.pauseCard(t, tPause, 5, 1590, 620);
      s += Board.kid(
        t,
        'yassin',
        by(t, [
          [0, P('wave', 'happy', 25)],
          [tWin, P('think', 'thinking', 25)],
          [tDone, P('thumbsUp', 'proud', 25)],
        ]),
        { x: 790, y: 930, h: 250, a: tY, out: t < tDone ? tFind + 2 : null },
      );
      return s;
    },
  });
})();
