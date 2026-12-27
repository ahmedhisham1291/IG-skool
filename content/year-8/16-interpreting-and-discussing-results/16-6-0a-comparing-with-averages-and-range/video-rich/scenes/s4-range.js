// Scene 4: the range, highest take away lowest. Hadeer 15 - 12 = 3, small: consistent. Eslam 22 - 4 = 18,
// large: varied.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const H = 28,
    Y = 790;
  const XH = (i) => 130 + i * 112,
    XE = (i) => 880 + i * 112;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tLook = S.said('Look at the'),
        tHs = S.said("Hadeer's towers"),
        tEs = S.said("Eslam's towers"),
        tMs = S.said('We can measure'),
        tHi = S.said('Take the highest'),
        tLo = S.said('and take away'),
        tRan = S.said('This is called'),
        h1 = S.said('For Hadeer'),
        h15 = S.said('fifteen take'),
        h3 = S.said('is three'),
        e1 = S.said('For Eslam'),
        e22 = S.said('twenty-two take'),
        e18 = S.said('is eighteen'),
        tSm = S.said('Three is a'),
        tCon = S.said('We say she'),
        tLa = S.said('Eighteen is a'),
        tVar = S.said('His scores are'),
        tKn = S.said('So now Aya'),
        k1 = S.said('Hadeer scores more'),
        k2 = S.said('And with');
      let s = Board.board(t);
      const side = (list, X, name, x0, x1, hi, lo, aHi, aLo, a) =>
        g(
          W.fadeIn(t, a),
          `<path d="M ${x0} ${Y + 3} H ${x1}" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>` +
            HUD.T((x0 + x1) / 2, Y + 140, name, { size: 54 }) +
            list
              .map((v, i) => {
                const mark = (i === hi && t > aHi) || (i === lo && t > aLo);
                return (
                  Draw.tower(X(i), Y, v, 92, H, mark ? () => '#F08D7E' : undefined) +
                  HUD.T(X(i), Y + 66, String(v), { size: 48, fill: mark ? W.RED_D : W.INK })
                );
              })
              .join(''),
        );
      s += side(D.hadeer, XH, 'Hadeer', 60, 760, 1, 0, h15, h15 + 0.8, 0.3);
      s += side(D.eslam, XE, 'Eslam', 810, 1620, 5, 0, e22, e22 + 0.9, 0.3);
      const line = (x0, x1, v) =>
        `<path d="M ${x0} ${Y - v * H} H ${x1}" stroke="${W.RED_D}" stroke-width="5" stroke-dasharray="16 12"/>`;
      s += g(
        W.fadeIn(t, h15),
        line(180, 730, 15) + line(80, 730, 12) + Draw.gap(700, Y - 12 * H, Y - 15 * H, W.RED_D),
      );
      s += g(
        W.fadeIn(t, e22),
        line(1390, 1600, 22) + line(840, 1600, 4) + Draw.gap(1580, Y - 4 * H, Y - 22 * H, W.RED_D),
      );
      const pill = (a, out, x, y, txt, tone, size = 54) =>
        HUD.timedPill(t, x, y, txt, a, { tone, size, out });
      s += pill(0.6, tLook - 0.1, 620, 90, 'the mean is not the whole story', 'dark', 50);
      s += pill(tHs, tMs - 0.1, 400, 90, 'nearly the same', 'green', 50);
      s += pill(tEs, tMs - 0.1, 1130, 90, 'up and down!', 'red', 50);
      s += pill(tMs, tHi - 0.1, 620, 90, 'measure it', 'brass', 56);
      s += pill(tHi, h1 - 0.1, 620, 90, 'highest', 'brass', 54);
      s += pill(tLo, h1 - 0.1, 900, 90, '− lowest', 'brass', 54);
      s += pill(tRan, h1 - 0.1, 1250, 90, '= the range', 'green', 60);
      s += pill(h15, h3 - 0.1, 400, 200, '15 − 12', 'sky', 54);
      s += pill(h3, null, 400, 200, '15 − 12 = 3', 'green', 54);
      s += pill(e22, e18 - 0.1, 1080, 95, '22 − 4', 'sky', 56);
      s += pill(e18, null, 1080, 95, '22 − 4 = 18', 'green', 56);
      s += pill(tSm, tKn - 0.1, 400, 95, 'small range', 'sky', 50);
      s += pill(tCon, tKn - 0.1, 400, 302, 'consistent', 'green', 50);
      s += pill(tLa, tKn - 0.1, 1450, 60, 'large range', 'sky', 44);
      s += pill(tVar, tKn - 0.1, 1205, 220, 'varied', 'red', 50);
      s += pill(k1, null, 400, 95, 'more on average', 'green', 48);
      s += pill(k2, null, 400, 302, 'and consistent', 'green', 48);
      s += Board.kid(
        t,
        'aya',
        by(t, [
          [0, P('point', 'thinking', -20)],
          [tMs, P('point', 'explaining', -20)],
          [tKn, P('cheer', 'happy', -10)],
        ]),
        { x: 1760, a: 0.4, h: 300 },
      );
      return s;
    },
  });
})();
