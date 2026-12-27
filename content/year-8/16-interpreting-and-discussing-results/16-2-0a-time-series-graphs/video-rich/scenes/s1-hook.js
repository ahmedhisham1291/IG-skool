// Scene 1, hook: Noha's deal. If her screen time is going down she keeps her phone; if not, it goes in
// the drawer. She has six numbers on a list, and nobody can see from a list what is happening.
(() => {
  const W = Work;
  const { P, H, by, g } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tDeal = S.said('Her parents'),
        tIf = S.said('If her screen'),
        tKeep = S.said('she keeps'),
        tNot = S.said('If not'),
        tDraw = S.said('the phone goes'),
        tSo = S.said('So Noha writes'),
        at = ['Twenty-eight', 'Twenty-five', 'Twenty-six', 'Twenty-one', 'Eighteen', 'Sixteen'].map(
          (p) => S.said(p),
        ),
        tM = S.said('Her brother'),
        tD1 = S.said('Down Up Down'),
        tU = S.said('Up Down'),
        tD2 = S.said('Down He says'),
        tMix = S.said('it is all mixed'),
        tIs = S.said('Is it'),
        tHard = S.said('It is hard'),
        tT = S.said('Today we turn'),
        tSave = S.said('And we save');
      let s = Board.board(t);
      const open = K.ease.io(K.prog(t, tSave + 0.3, 0.8));
      const swing = 3 * Math.sin(t * 2.2);
      s +=
        Draw.phone(300, 560, 1.35, HUD.T(0, 20, '?', { size: 170, fill: W.SKY_D })) +
        g(
          W.fadeIn(t, tDeal),
          `<path d="M 300 24 V 116" stroke="#8C96A3" stroke-width="8"/><g transform="rotate(${swing.toFixed(2)} 300 100)">${Draw.lock(300, 214, 1, open)}</g>`,
        );
      const out = tSo - 0.2;
      s += HUD.timedPill(t, 1010, 150, 'The deal', tDeal, { tone: 'dark', size: 68, out });
      s += HUD.timedPill(t, 1010, 300, 'screen time going down', tIf, {
        tone: 'sky',
        size: 54,
        out,
      });
      s += HUD.timedPill(t, 1010, 415, 'she keeps her phone', tKeep, {
        tone: 'green',
        size: 54,
        out,
      });
      s += HUD.timedPill(t, 1010, 555, 'if not: the drawer', tNot, { tone: 'red', size: 54, out });
      s += g(
        W.fadeIn(t, tDraw) * (1 - W.fadeIn(t, out)),
        Draw.drawer(790, 630, 0.9, K.ease.io(K.prog(t, tDraw + 0.4, 0.9))),
      );
      // the list
      const list = W.fadeIn(t, tSo);
      s += g(
        list,
        `<path d="M 580 96 L 1130 84 L 1142 890 L 592 902 Z" fill="#0A1A30" opacity="0.12" transform="translate(8 10)"/><path d="M 580 96 L 780 90 L 960 98 L 1130 84 L 1136 470 L 1142 890 L 900 896 L 592 902 L 574 500 Z" fill="#FFFDF5" stroke="${W.INK}" stroke-width="4" stroke-linejoin="round"/><path d="M 574 516 L 760 506 L 1137 512" fill="none" stroke="#E4DEC9" stroke-width="4"/>`,
      );
      s += D.hours
        .map(
          (v, i) =>
            g(
              W.fadeIn(t, tSo + 0.4),
              HUD.T(628, 196 + i * 125, `week ${i + 1}`, {
                anchor: 'start',
                fam: 'Inter',
                weight: 500,
                size: 46,
                fill: W.INK2,
              }),
            ) +
            g(
              W.fadeIn(t, at[i], 0.25),
              HUD.T(1090, 200 + i * 125, `${v} hours`, { anchor: 'end', size: 64 }),
            ),
        )
        .join('');
      const arrow = (k, y, up) =>
        g(
          k * (1 - W.fadeIn(t, tT - 0.2)),
          `<path d="M 1200 ${up ? y + 40 : y - 40} V ${up ? y - 36 : y + 36} m -24 ${up ? 26 : -26} l 24 ${up ? -26 : 26} l 24 ${up ? 26 : -26}" fill="none" stroke="${up ? W.RED_D : W.GREEN_D}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`,
        );
      s += arrow(W.fadeIn(t, tD1, 0.25), 243, false);
      s += arrow(W.fadeIn(t, tU, 0.25), 368, true);
      s += arrow(W.fadeIn(t, tD2, 0.25), 493, false);
      s += HUD.bubble(t, tMix, 'It is all mixed up!', 1540, 330, 1690, 560, {
        size: 52,
        out: tT - 0.2,
      });
      s += HUD.timedPill(t, 1500, 150, 'What is happening?', tIs, {
        tone: 'dark',
        size: 58,
        out: tT - 0.2,
      });
      s += HUD.timedPill(t, 1500, 470, 'hard, with only a list', tHard, {
        tone: 'brass',
        size: 48,
        out: tT - 0.2,
      });
      s += HUD.timedPill(t, 1500, 200, 'a list → a picture', tT, { tone: 'dark', size: 62 });
      s += HUD.timedPill(t, 1500, 340, 'and we save a phone', tSave, { tone: 'green', size: 56 });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('stand', 'puzzled', -10)],
          [tDeal, P('think', 'puzzled', -20)],
          [tSo, H('pencil', 'determined', -20)],
          [tIs, P('shrug', 'puzzled', 10)],
          [tT, P('stand', 'happy', -10)],
          [tSave, P('cheer', 'happy', 0)],
        ]),
        { x: 1420, a: 0.4, h: 340, y: 930 },
      );
      s += Board.kid(
        t,
        'mahmoud',
        by(t, [
          [0, P('think', 'thinking', -20)],
          [tMix, P('shrug', 'puzzled', -10)],
          [tT, P('stand', 'happy', -10)],
        ]),
        { x: 1710, a: tM, h: 340, y: 930 },
      );
      return s;
    },
  });
})();
