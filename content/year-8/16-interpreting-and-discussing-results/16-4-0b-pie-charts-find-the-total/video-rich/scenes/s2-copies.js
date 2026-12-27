// Scene 2, the idea: five copies of the 72 degree sector fill the circle, so the total is 5 x 12 = 60.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const t72 = S.said('seventy-two'),
        t12 = S.said('And it stands'),
        tCopy = S.said('Copy this'),
        tPut = S.said('Put the copy'),
        n = ['One two', 'two three', 'three four', 'four five', 'five The'].map((p) =>
          S.said(p, tPut),
        ),
        tFull = S.said('The circle is'),
        t5 = S.said('Five times seventy-two'),
        tSo = S.said('So the cheese'),
        tEv = S.said('And every copy'),
        t512 = S.said('Five times twelve'),
        t60 = S.said('is sixty', t512),
        tTot = S.said('So the total'),
        tWe = S.said('We found'),
        tId = S.said('That is the whole'),
        tIf = S.said('If you know');
      let s = Board.board(t);
      const CX = 560,
        CY = 485,
        R = 360;
      s += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="#F5F7FA" stroke="#AEBBCB" stroke-width="5" stroke-dasharray="16 14"/>`;
      for (let i = 4; i >= 0; i--) {
        const a = i === 0 ? 0.3 : n[i] - 0.25;
        if (t < a) continue;
        const turn = i === 0 ? 0 : (K.ease.io(K.prog(t, a, 0.45)) - 1) * 72;
        const [tx, ty] = Pie.at(CX, CY, R * 0.62, i * 72 + 36);
        s += `<g transform="rotate(${turn.toFixed(2)} ${CX} ${CY})">${Pie.wedge(CX, CY, R, i * 72, (i + 1) * 72, i === 0 ? '#8EC5EE' : t > tSo && t < tEv ? '#EEF2F7' : '#CDE4F5')}</g>`;
        const txt =
          t > tEv
            ? '12'
            : i === 0
              ? t > t12 && t < tCopy
                ? '12'
                : t > t72 && t < n[0]
                  ? '72°'
                  : '1'
              : String(i + 1);
        s += g(
          W.fadeIn(t, a + 0.3, 0.2),
          HUD.T(tx, ty + 30, i === 0 && t < t72 ? 'cheese' : txt, {
            size: i === 0 && t < t72 ? 60 : 84,
          }),
        );
      }
      const pill = (a, out, y, txt, tone, size = 60) =>
        HUD.timedPill(t, 1420, y, txt, a, { tone, size, out });
      s += pill(t72, tCopy - 0.1, 160, 'cheese: 72°', 'sky');
      s += pill(t12, tCopy - 0.1, 310, '12 people', 'sky');
      s += pill(tCopy, tFull - 0.1, 160, 'copy, and turn', 'brass');
      s += pill(tFull, tSo - 0.1, 160, 'the circle is full!', 'green');
      s += pill(t5, tSo - 0.1, 310, '5 × 72° = 360°', 'brass', 64);
      s += pill(tSo, tId - 0.1, 160, 'cheese = 1/5 of the circle', 'sky', 54);
      s += pill(tEv, tId - 0.1, 310, 'every copy: 12 people', 'brass', 54);
      s += pill(t512, t60 - 0.1, 460, '5 × 12', 'green', 74);
      s += pill(t60, tId - 0.1, 460, '5 × 12 = 60', 'green', 74);
      s += pill(tTot, tId - 0.1, 610, 'total: 60 pizzas', 'dark', 62);
      s += pill(tId, null, 200, 'know one piece …', 'sky', 66);
      s += pill(tIf + 1.2, null, 370, '… build the whole circle', 'green', 60);
      s += Board.kid(
        t,
        'hana',
        by(t, [
          [0, P('point', 'happy', -20)],
          [tFull, P('cheer', 'happy', -10)],
          [tSo, P('point', 'explaining', -20)],
          [tWe, P('cheer', 'happy', -10)],
          [tId, P('stand', 'happy', -15)],
        ]),
        { x: 1780, a: 0.4, h: 260 },
      );
      return s;
    },
  });
})();
