// Scene 6, two mistakes on the tray of two dice: counting the eleven totals (Hadeer), and seeing
// 1 and 2 as the same box as 2 and 1 (Eslam). Paint the dice and the two boxes are clear.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { eq, die, group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tSays = S.said('She said there'),
        tEach = S.said('so each one'),
        tLook = S.said('But look at the'),
        t7 = S.said('Seven fills'),
        t12 = S.said('Twelve fills'),
        tNever = S.said('So we never'),
        tBox = S.said('We count the boxes'),
        tB = S.said('Here is another'),
        tE = S.said('Suppose Eslam'),
        t12a = S.said('One and two,'),
        tOne = S.said('One box'),
        tAgain = S.said('But look again'),
        tA1 = S.said('There is one and two'),
        tA2 = S.said('And there is two'),
        tDiff = S.said('The first dice'),
        tPaint = S.said('Paint one'),
        tBlue = S.said('and one blue'),
        tTwo = S.said('So a total of three'),
        tF = S.said('Two out of'),
        tL = S.said('one eighteenth');
      let s = Board.board(t, { label: 'Common mistakes' });
      s += Camp.tray(t, {
        a: -1,
        paint: t > tPaint,
        cell: (a, b) => {
          const sum = a + b;
          if (t < tB) {
            const g = sum === 7 && t > t7,
              r = sum === 12 && t > t12;
            return {
              text: sum,
              size: 60,
              fill: g ? '#CDEBDD' : r ? '#F0C4C0' : null,
              ring: g ? W.GREEN_D : r ? W.RED_D : null,
            };
          }
          const one = a === 1 && b === 2 && t > t12a,
            two = a === 2 && b === 1 && t > tA2;
          return {
            text: sum,
            size: 60,
            fill: one || two ? '#F3DF83' : null,
            ring: one || two ? W.BRASS_D : null,
          };
        },
      });
      const X = 1060,
        out = tB - 0.1;
      s += ink(t, tSays, X, 180, 'Hadeer:', { size: 46, fill: W.INK2, out });
      s += ink(t, tSays + 0.6, X, 275, '11 totals', { ...J(78), out });
      s += eq(t, tEach, X, 400, ['P(each)  =', ['1', '11']], { size: 84, fill: W.RED_D, out });
      if (t > tLook && t < out)
        s += `<path d="M ${X - 6} 402 H ${X + 520 * W.fadeIn(t, tLook, 0.5)}" stroke="${W.RED_D}" stroke-width="9" stroke-linecap="round"/>`;
      s += ink(t, t7, X, 570, 'total 7:  6 boxes', {
        ...J(70, W.GREEN_D),
        ans: S.said('six', t7),
        out,
      });
      s += ink(t, t12, X, 665, 'total 12:  1 box', { ...J(70, W.RED_D), out });
      s += HUD.timedPill(t, 1410, 810, 'Count the boxes, not the totals', tBox, {
        tone: 'green',
        size: 50,
        out,
      });
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('count', 'smug', -25)],
          [tLook, P('think', 'puzzled', -25)],
          [t12, P('shrug', 'surprised', -25)],
        ]),
        { x: 1735, y: 640, h: 300, a: tSays, out: tNever },
      );
      // the second mistake
      s += ink(t, tE, X, 180, 'Eslam wants a total of 3.', J(64));
      s += ink(t, t12a, X, 290, '“1 and 2. One box.”', { ...J(64, W.RED_D), out: tA1 });
      const pair = (a, y, n, m) =>
        group(
          vis(t, a),
          die(X + 60, y, 110, n, t > tPaint ? { fill: '#C23B3B' } : {}) +
            die(X + 200, y, 110, m, t > tPaint ? { fill: '#1C6FB7' } : {}) +
            HUD.T(X + 300, y + 22, `first ${n}, second ${m}`, { anchor: 'start', size: 56 }),
        );
      s += pair(tA1, 320, 1, 2);
      s += pair(tA2, 470, 2, 1);
      s += ink(t, tDiff, X, 610, 'Two different dice: two different boxes', {
        size: 40,
        fill: W.INK2,
      });
      s += ink(t, tTwo, X, 715, 'total 3:  2 boxes', J(70));
      s += eq(t, tF, X, 840, ['P(3)  =', ['2', '36']], { size: 84 });
      s += eq(t, tL, X + 420, 840, ['=', ['1', '18']], { size: 84, fill: W.GREEN_D });
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('point', 'smug', -25)],
          [tAgain, P('think', 'puzzled', -25)],
        ]),
        { x: 1740, y: 925, h: 320, a: tE, out: tA1 - 0.1 },
      );
      return s;
    },
  });
})();
