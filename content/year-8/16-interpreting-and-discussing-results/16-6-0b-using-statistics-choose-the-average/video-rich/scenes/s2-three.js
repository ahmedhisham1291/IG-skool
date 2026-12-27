// Scene 2: three kinds of average. The mode 50 comes twice, the median 70 is in the middle, the mean is
// 700 / 7 = 100.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const X = (i) => 180 + i * 200,
    Y = 690;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const n = [
          'Fifty Fifty',
          'Fifty Sixty',
          'Sixty',
          'Seventy Eighty',
          'Eighty',
          'Ninety',
          'And three hundred',
        ].map((p) => S.said(p)),
        t3 = S.said('There are three'),
        tMo = S.said('The first one'),
        tOf = S.said('That is the value'),
        tTw = S.said('Fifty comes'),
        tM50 = S.said('So the mode'),
        tMum = S.said("That is Mum's"),
        tMe = S.said('The second one'),
        tMid = S.said('That is the middle'),
        tL = S.said('Three friends on this'),
        tR = S.said('three friends on that'),
        t70 = S.said('and seventy'),
        tEs = S.said("That is Eslam's"),
        tMn = S.said('The third one'),
        tAdd = S.said('Add up'),
        t700 = S.said('Seven hundred'),
        tSh = S.said('Share it'),
        t100 = S.said('One hundred each'),
        tAy = S.said("That is Aya's"),
        tAsk = S.said('So always');
      let s = Board.board(t);
      const q1 = t > tMo && t < tMe,
        q2 = t > tMe && t < tMn,
        q3 = t > tMn;
      D.inOrder.forEach((v, i) => {
        const k = W.fadeIn(t, n[i] - 0.2);
        const hot = (q1 && t > tTw && v === 50) || (q2 && t > t70 && i === 3) || (q3 && t > t100);
        const quiet =
          (q1 && t > tTw && v !== 50) || (q2 && ((t > tL && i < 3) || (t > tR && i > 3)));
        const shared = q3 && t > tSh;
        const val = shared ? (t > t100 ? '100' : '') : String(v);
        s += `<g opacity="${(k * (quiet ? 0.4 : 1)).toFixed(3)}">${Draw.friend(X(i), Y, 1, i)}`;
        if (val)
          s += `<rect x="${X(i) - 82}" y="${Y + 24}" width="164" height="96" rx="18" fill="${hot ? '#BFE8D8' : '#FFFDF5'}" stroke="#0A1A30" stroke-width="5"/>${HUD.T(X(i), Y + 92, val, { size: 62 })}`;
        s += '</g>';
      });
      s += g(
        W.fadeIn(t, tL) * (q2 ? 1 : 0),
        `<path d="M 90 ${Y + 160} H 660" stroke="${W.SKY_D}" stroke-width="10" stroke-linecap="round"/>${HUD.T(375, Y + 218, '3 friends', { size: 50, fill: W.SKY_D })}`,
      );
      s += g(
        W.fadeIn(t, tR) * (q2 ? 1 : 0),
        `<path d="M 900 ${Y + 160} H 1470" stroke="${W.SKY_D}" stroke-width="10" stroke-linecap="round"/>${HUD.T(1185, Y + 218, '3 friends', { size: 50, fill: W.SKY_D })}`,
      );
      const pill = (a, out, x, y, txt, tone, size = 58) =>
        HUD.timedPill(t, x, y, txt, a, { tone, size, out });
      s += pill(0.5, t3 - 0.1, 800, 130, 'the seven friends, in order', 'dark', 56);
      s += pill(t3, tMo - 0.1, 800, 130, '3 kinds of average', 'dark', 72);
      s += pill(tMo, tMe - 0.1, 380, 120, '1. the mode', 'dark', 66);
      s += pill(tOf, tMe - 0.1, 1060, 120, 'comes most often', 'brass');
      s += pill(tM50, tMe - 0.1, 380, 270, 'mode = 50', 'green', 70);
      s += pill(tMum, tMe - 0.1, 1000, 270, 'Mum’s answer', 'sky', 54);
      s += pill(tMe, tMn - 0.1, 380, 120, '2. the median', 'dark', 66);
      s += pill(tMid, tMn - 0.1, 1060, 120, 'the middle, in order', 'brass');
      s += pill(t70, tMn - 0.1, 380, 270, 'median = 70', 'green', 70);
      s += pill(tEs, tMn - 0.1, 1000, 270, 'Eslam’s answer', 'sky', 54);
      s += pill(tMn, tAsk - 0.1, 380, 120, '3. the mean', 'dark', 66);
      s += pill(tAdd, t700 - 0.1, 1060, 120, 'add up all the money', 'brass');
      s += pill(t700, tSh - 0.1, 1060, 120, 'total: 700 pounds', 'brass');
      s += pill(tSh, tAsk - 0.1, 1060, 120, '700 ÷ 7 = 100', 'brass', 62);
      s += pill(t100, tAsk - 0.1, 380, 270, 'mean = 100', 'green', 70);
      s += pill(tAy, tAsk - 0.1, 1000, 270, 'Aya’s answer', 'sky', 54);
      s += pill(tAsk, null, 800, 170, 'Which average do you mean?', 'dark', 72);
      s += Board.kid(
        t,
        'aya',
        by(t, [
          [0, P('point', 'explaining', -20)],
          [tAy, P('cheer', 'happy', -10)],
          [tAsk, P('stand', 'happy', -10)],
        ]),
        {
          x: 1720,
          a: 0.4,
          h: 320,
        },
      );
      return s;
    },
  });
})();
