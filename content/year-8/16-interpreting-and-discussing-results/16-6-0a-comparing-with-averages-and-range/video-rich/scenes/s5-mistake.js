// Scene 5, the mistake: comparing totals, 84 and 65, when one played seven games and the other five. Compare
// the means: 84 / 7 = 12, 65 / 5 = 13.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tCom = S.said('He compared'),
        t84 = S.said('Eighty-four is'),
        tTr = S.said('That is true'),
        tBut = S.said('But he had'),
        tIf = S.said('If you play'),
        t100 = S.said('If Hadeer'),
        tHuge = S.said('she would'),
        tSo = S.said('So when'),
        tNev = S.said('never compare'),
        tMn = S.said('Compare the'),
        tDv = S.said('Divide each'),
        d1 = S.said('Eighty-four divided'),
        d2 = S.said('Sixty-five divided'),
        tFair = S.said('Then it is'),
        tCare = S.said('And be careful'),
        w1 = S.said('The mean tells'),
        w2 = S.said('The range tells'),
        tDo = S.said('Do not mix');
      let s = Board.board(t);
      const fair = K.ease.io(K.prog(t, tFair, 1));
      // the balance: down on the side of the greater number
      const tilt = K.lerp(W.fadeIn(t, t84, 0.9) * 9, -5, fair);
      const off = 1 - W.fadeIn(t, tCare - 0.2);
      const pan = (dx, name, top, sub, col) => {
        const y = 330 + Math.sin((tilt * Math.PI) / 180) * dx;
        const x = 640 + dx;
        return (
          `<path d="M ${x} ${y.toFixed(1)} L ${x - 130} ${(y + 190).toFixed(1)} H ${x + 130} Z" fill="none" stroke="${W.INK}" stroke-width="6"/>` +
          `<path d="M ${x - 160} ${(y + 190).toFixed(1)} H ${x + 160} Q ${x + 120} ${(y + 250).toFixed(1)} ${x} ${(y + 250).toFixed(1)} Q ${x - 120} ${(y + 250).toFixed(1)} ${x - 160} ${(y + 190).toFixed(1)} Z" fill="${W.BRASS}" stroke="${W.INK}" stroke-width="6"/>` +
          HUD.T(x, y + 168, top, { size: 104, fill: col }) +
          HUD.T(x, y + 330, name, { size: 56 }) +
          HUD.T(x, y + 394, sub, { size: 46, fam: 'Inter', weight: 500, fill: W.INK2 })
        );
      };
      const games = t > tBut;
      s += g(
        off * W.fadeIn(t, tCom),
        `<path d="M 640 330 V 860 M 540 870 H 740" stroke="${W.INK}" stroke-width="16" stroke-linecap="round"/>` +
          `<path d="M ${640 - 380} ${(330 - Math.sin((tilt * Math.PI) / 180) * 380).toFixed(1)} L ${640 + 380} ${(330 + Math.sin((tilt * Math.PI) / 180) * 380).toFixed(1)}" stroke="${W.INK}" stroke-width="16" stroke-linecap="round"/>` +
          pan(
            -380,
            'Hadeer',
            fair > 0.5 ? '13' : '65',
            games ? '5 games' : 'total',
            fair > 0.5 ? W.GREEN_D : W.INK,
          ) +
          pan(
            380,
            'Eslam',
            fair > 0.5 ? '12' : '84',
            games ? '7 games' : 'total',
            fair > 0.5 ? W.GREEN_D : W.INK,
          ),
      );
      const at = (x, a, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, x, y, txt, a, { tone, size, out });
      s += at(640, t84, tBut - 0.1, 130, '84 > 65', 'sky', 70);
      s += at(640, tBut, tIf - 0.1, 130, 'two more games', 'red', 62);
      s += at(640, tIf, t100 - 0.1, 130, 'more games, more points', 'brass', 56);
      s += at(640, t100, tHuge - 0.1, 130, '100 games?', 'brass', 64);
      s += at(640, tHuge, tSo - 0.1, 130, 'a huge total!', 'red', 64);
      s += at(640, tNev, tMn - 0.1, 130, 'never compare totals', 'red', 62);
      s += at(640, tMn, tFair - 0.1, 130, 'compare the means', 'green', 64);
      s += at(640, tFair, tCare - 0.3, 130, 'now it is fair', 'green', 66);
      const pill = (a, out, y, txt, tone, size = 54) => at(1530, a, out, y, txt, tone, size);
      s += pill(0.6, tDv - 0.1, 130, 'Eslam’s speech', 'dark', 56);
      s += pill(tTr, tBut - 0.1, 270, 'true!', 'green', 60);
      s += pill(tDv, tCare - 0.3, 130, 'total ÷ games', 'dark', 58);
      s += pill(d1, tCare - 0.3, 280, '84 ÷ 7 = 12', 'sky', 62);
      s += pill(d2, tCare - 0.3, 420, '65 ÷ 5 = 13', 'sky', 62);
      // two words, two jobs
      s += at(660, tCare, null, 130, 'two words, two jobs', 'dark', 62);
      s += at(660, w1, null, 330, 'mean → who scores more on average', 'green', 56);
      s += at(660, w2, null, 510, 'range → who is more consistent', 'sky', 58);
      s += at(660, tDo, null, 700, 'do not mix them up', 'red', 58);
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('present', 'proud', -10)],
          [tBut, P('think', 'thinking', -15)],
          [tNev, P('stand', 'surprised', -10)],
          [tFair, P('stand', 'happy', -10)],
        ]),
        { x: 1660, a: 0.4, h: 380 },
      );
      s += Board.kid(t, 'aya', P('point', 'explaining', -20), { x: 1390, a: tSo, h: 370 });
      return s;
    },
  });
})();
