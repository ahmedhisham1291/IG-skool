// Scene 1, hook: a pie chart of the bean plant's weeks. When did the plant grow the fastest? The pie
// cannot tell, however you turn your head.
(() => {
  const W = Work;
  const { P, by, ink, g } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tFour = S.said('There are four'),
        tFirst = S.said('The first one'),
        tSun = S.said('Every Sunday'),
        tPie = S.said('Rehab made a pie'),
        t1 = S.said('Week one is'),
        t5 = S.said('Week five is'),
        tH = S.said('Hussein asks'),
        tQ = S.said('when did our'),
        tL = S.said('Rehab turns'),
        tR = S.said('Then to the right'),
        tC = S.said("She can't"),
        tO = S.said('Omar smiles'),
        tB = S.said('The bean plant knows'),
        tW = S.said('Which chart can'),
        tT = S.said('Today we find');
      let s = Board.board(t, { label: t < tFirst ? 'The evening before assembly' : '' });
      const cards = W.fadeIn(t, tFour) * (1 - W.fadeIn(t, tFirst - 0.1, 0.4));
      s += g(
        cards,
        [0, 1, 2, 3]
          .map((i) =>
            g(
              W.fadeIn(t, tFour + 0.2 + i * 0.25),
              `<rect x="${430 + (i % 2) * 560}" y="${140 + Math.floor(i / 2) * 300}" width="500" height="250" rx="22" fill="#F5F7FA" stroke="${W.INK}" stroke-width="5"/>` +
                HUD.T(680 + (i % 2) * 560, 295 + Math.floor(i / 2) * 300, `Slide ${i + 1}`, {
                  size: 84,
                }),
            ),
          )
          .join(''),
      );
      const plant = W.fadeIn(t, tFirst) * (1 - W.fadeIn(t, tPie - 0.2, 0.4));
      s += g(
        plant,
        Draw.plant(960, 850, 1.7, 40 + 160 * K.ease.io(K.prog(t, tFirst, 4))) +
          HUD.T(960, 130, 'Our class bean plant', { size: 76 }) +
          `<rect x="1240" y="250" width="56" height="600" rx="8" fill="#F0C96A" stroke="${W.INK}" stroke-width="5"/>` +
          Array.from(
            { length: 12 },
            (_, i) =>
              `<path d="M 1240 ${300 + i * 45} h ${i % 2 ? 18 : 30}" stroke="${W.INK}" stroke-width="4"/>`,
          ).join('') +
          HUD.timedPill(t, 410, 430, 'measured every Sunday', tSun, { tone: 'sky', size: 52 }),
      );
      // the pie of the weeks
      const COL = ['#DDEFD9', '#C4E2BD', '#A9D6A5', '#86C281', '#5DAE5B'];
      const all = D.sum(D.bean);
      let p = Charts.pie(620, 540, 300, D.bean, { cols: COL });
      let from = 0;
      D.bean.forEach((v, i) => {
        const d = (v / all) * 360,
          [x, y] = Charts.pt(620, 540, i < 2 ? 350 : 200, from + d / 2);
        const hot = (i === 0 && t > t1 && t < t5) || (i === 4 && t > t5 && t < tH);
        p += HUD.T(x, y + 14, i < 2 ? String(i + 1) : `week ${i + 1}`, {
          size: hot ? 58 : 42,
          fill: W.INK,
        });
        from += d;
      });
      s += g(W.fadeIn(t, tPie), p);
      const pill = (at, out, y, txt, tone, size = 56) =>
        HUD.timedPill(t, 1420, y, txt, at, { tone, size, out });
      s += pill(t1, tH - 0.1, 240, 'week 1: a tiny slice', 'sky');
      s += pill(t5, tH - 0.1, 370, 'week 5: a big slice', 'green');
      s += pill(tQ, null, 200, 'When did it grow the fastest?', 'dark', 54);
      s += ink(t, tC, 1420, 340, 'The pie can’t tell us.', {
        size: 50,
        fill: W.INK2,
        anchor: 'middle',
        out: tW - 0.1,
      });
      s += g(
        W.fadeIn(t, tB) * (1 - W.fadeIn(t, tW - 0.1)),
        HUD.T(1420, 440, '...', { size: 90, fill: W.GREEN_D }),
      );
      s += pill(tW, tT - 0.1, 350, 'Which chart can?', 'red', 60);
      s += pill(tT, null, 350, 'Today we find out', 'brass', 60);
      const h = { h: 330, y: 930 };
      s += Board.kid(t, 'rehab', P('point', 'proud', -15), {
        x: 1130,
        a: tPie,
        out: tH - 0.3,
        h: 300,
      });
      s += Board.kid(t, 'hussein', P('think', 'puzzled', -15), { x: 1180, a: tH, ...h });
      s += Board.kid(
        t,
        'rehab',
        by(t, [
          [0, P('stand', 'puzzled', 0)],
          [tL, P('think', 'puzzled', -35)],
          [tR, P('think', 'puzzled', 35)],
          [tC, P('shrug', 'puzzled', 0)],
          [tT, P('stand', 'happy', 0)],
        ]),
        { x: 1450, a: tH, ...h },
      );
      s += Board.kid(t, 'omar', P('stand', 'happy', -10), { x: 1720, a: tO, ...h });
      return s;
    },
  });
})();
