// Scene 7: the summary with the five copies, then Hana's new chart with the total in the middle, and the cat.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const t1 = S.said('If you know'),
        tF = S.said('Find the fraction'),
        tB = S.said('and build'),
        tS = S.said('If the number'),
        tD = S.said('double the angle'),
        tOnly = S.said('But only if'),
        tP = S.said('And when the'),
        tH = S.said('Hana made'),
        tM = S.said('This time'),
        tC = S.said('The cat is');
      let s = Board.board(t);
      const off = 1 - W.fadeIn(t, tH - 0.1);
      let a = '';
      for (let i = 0; i < 5; i++) {
        const at = i === 0 ? 0.4 : tB + i * 0.3;
        const [x, y] = Pie.at(400, 485, 190, i * 72 + 36);
        a += g(
          W.fadeIn(t, at),
          Pie.wedge(400, 485, 300, i * 72, (i + 1) * 72, i ? '#CDE4F5' : '#8EC5EE') +
            HUD.T(x, y + 26, '12', { size: 72 }),
        );
      }
      s += g(off, a);
      const pill = (at, y, txt, tone, size = 52) =>
        HUD.timedPill(t, 1290, y, txt, at, { tone, size, out: tH - 0.1 });
      s += pill(t1, 120, 'one sector + its number → the total', 'dark', 50);
      s += pill(tF, 260, 'find the fraction, build the whole', 'sky', 50);
      s += pill(tS, 420, 'the same number in two charts:', 'brass', 50);
      s += pill(tD, 540, 'double the angle, half the total', 'green', 50);
      s += pill(tOnly, 660, 'only if the number is the same!', 'red', 50);
      s += pill(tP, 810, 'percentages: the whole circle is 100%', 'brass', 48);
      // the new chart, with its total in the middle
      const on = W.fadeIn(t, tH);
      s += g(
        on,
        `<rect x="42" y="26" width="1836" height="916" fill="#F4EFE6"/><rect x="42" y="800" width="1836" height="142" fill="#D9BC8F"/><rect x="170" y="70" width="800" height="700" fill="#FFFFFF" stroke="#0A1A30" stroke-width="6"/>` +
          Pie.chart({
            cx: 570,
            cy: 420,
            r: 300,
            angles: D.pizza.angles,
            text: (i) => ['cheese', 'chicken', ['vege-', 'tables']][i],
            size: 46,
          }) +
          g(
            W.fadeIn(t, tM + 0.8),
            `<circle cx="570" cy="420" r="92" fill="#FFFFFF" stroke="#0A1A30" stroke-width="6"/>${HUD.T(570, 412, 'total', { size: 44 })}${HUD.T(570, 474, '60', { size: 66, fill: W.GREEN_D })}`,
          ),
      );
      s += g(on, Draw.cat(1180, 880, 1.1, { look: t > tC ? -6 : 0 }));
      s += g(
        W.fadeIn(t, tC),
        `<ellipse cx="1330" cy="230" rx="190" ry="120" fill="#FFFFFF" stroke="#0F2542" stroke-width="6"/><circle cx="1240" cy="380" r="20" fill="#FFFFFF" stroke="#0F2542" stroke-width="6"/><circle cx="1212" cy="428" r="12" fill="#FFFFFF" stroke="#0F2542" stroke-width="6"/>${HUD.T(1330, 220, 'how do I eat', { size: 46 })}${HUD.T(1330, 276, 'the middle?', { size: 46 })}`,
      );
      s += Board.kid(
        t,
        'hana',
        by(t, [
          [0, P('present', 'happy', -15)],
          [tC, P('handsOnHips', 'smug', -10)],
        ]),
        {
          x: 1640,
          a: tH,
          h: 500,
          y: 930,
        },
      );
      return s;
    },
  });
})();
