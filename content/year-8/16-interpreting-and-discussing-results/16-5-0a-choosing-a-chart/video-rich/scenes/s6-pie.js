// Scene 6, question four: what share of all the votes did football get? The 54 votes stand round a
// circle: 18 of 54 is one third, 120 degrees; then 80, 60, 100. A pie chart shows the parts of a whole.
(() => {
  const W = Work;
  const C = Charts;
  const { P, by, ink, g, frac } = St;
  const CX = 640,
    CY = 530,
    R = 330;
  // The order round the circle: football first, from the top; then the others.
  const ORDER = [2, 0, 1, 3];
  const COL = [C.SLICE[2], C.SLICE[0], C.SLICE[1], C.SLICE[3]];
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tQ = S.said('What share'),
        tNot = S.said('Now we do not'),
        tBig = S.said('We ask how big'),
        t54 = S.said('There are fifty-four'),
        t18 = S.said('Football got eighteen'),
        tPut = S.said('Put all'),
        tFull = S.said('The full circle'),
        t360 = S.said('three hundred and sixty degrees'),
        tFr = S.said('Eighteen out of'),
        tThird = S.said('one third So'),
        tSo = S.said('So football gets'),
        t120 = S.said('That is one hundred'),
        tCh = S.said('Chess gets'),
        t80 = S.said('eighty degrees'),
        tDr = S.said('Drama gets'),
        t60 = S.said('sixty Robotics'),
        tRo = S.said('Robotics gets'),
        t100 = S.said('one hundred Add'),
        tAdd = S.said('Add them up'),
        tSum = S.said('Three hundred and sixty Now'),
        tSee = S.said('Now you can'),
        tThis = S.said('This is a pie chart'),
        tJob = S.said('Its job is'),
        tOmar = S.said('So Omar');
      let s = Board.board(t);
      s += HUD.timedPill(t, 960, 100, 'What share of all the votes did football get?', tQ, {
        tone: 'dark',
        size: 56,
      });
      s += g(
        W.fadeIn(t, tNot) * (1 - W.fadeIn(t, t54 - 0.2, 0.4)),
        HUD.timedPill(t, 960, 380, 'How many?', tNot, { tone: 'red', size: 84 }) +
          `<path d="M 730 ${420} L 1190 340" stroke="${W.RED_D}" stroke-width="12" stroke-linecap="round"/>` +
          HUD.timedPill(t, 960, 600, 'How big a part of the whole?', tBig, {
            tone: 'green',
            size: 80,
          }),
      );
      // the 54 votes: first in rows, then round the circle
      const u = K.ease.io(K.prog(t, tPut + 0.2, 1.4));
      let dots = '';
      let n = 0;
      ORDER.forEach((c, j) => {
        for (let v = 0; v < D.total[c]; v++, n++) {
          const [x1, y1] = C.pt(CX, CY, R + 34, ((n + 0.5) * 360) / 54);
          const x0 = 300 + (n % 18) * 40,
            y0 = 420 + Math.floor(n / 18) * 90;
          const on = j === 0 && t > t18;
          dots += `<circle cx="${K.lerp(x0, x1, u).toFixed(1)}" cy="${K.lerp(y0, y1, u).toFixed(1)}" r="15" fill="${on ? COL[0] : '#BBD9F0'}" stroke="${W.INK}" stroke-width="3.5"/>`;
        }
      });
      s += g(W.fadeIn(t, t54), dots);
      s += g(
        W.fadeIn(t, tPut + 1.2),
        `<circle cx="${CX}" cy="${CY}" r="${R}" fill="#FFFFFF" stroke="${W.INK}" stroke-width="5"/>`,
      );
      const open = [tSo + 0.2, t80 - 0.3, t60 - 0.3, t100 - 0.3];
      s += g(
        W.fadeIn(t, tSo),
        C.pie(
          CX,
          CY,
          R,
          ORDER.map((c) => D.total[c]),
          { cols: COL, k: (i) => K.ease.io(K.prog(t, open[i], 0.8)) },
        ),
      );
      const say = [t120, t80, t60, t100];
      let from = 0;
      ORDER.forEach((c, j) => {
        const [x, y] = C.pt(CX, CY, R * 0.6, from + D.angles[c] / 2);
        s += g(
          W.fadeIn(t, open[j] + 0.6),
          HUD.T(x, y - 8, D.clubs[c], { size: 44 }) +
            g(W.fadeIn(t, say[j]), HUD.T(x, y + 48, `${D.angles[c]}°`, { size: 54 })),
        );
        from += D.angles[c];
      });
      // the full turn
      s += g(
        W.fadeIn(t, tFull) * (1 - W.fadeIn(t, tFr)),
        `<path d="M ${CX} ${CY - 130} A 130 130 0 1 1 ${CX - 22} ${CY - 128}" fill="none" stroke="${W.BRASS_D}" stroke-width="10" stroke-linecap="round"/>` +
          g(W.fadeIn(t, t360), HUD.T(CX, CY + 26, '360°', { size: 78, fill: W.BRASS_D })),
      );
      const PX = 1500;
      const pill = (at, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at, { tone, size, out });
      s += pill(t54, tFr - 0.1, 270, '54 votes', 'sky', 68);
      s += pill(t18, tFr - 0.1, 400, 'football: 18', 'brass', 60);
      s += frac(t, tFr, PX - 120, 330, '18', '54', { size: 92, out: tAdd - 0.1 });
      s += ink(t, tThird, PX - 20, 330, '=', { j: 1, size: 92, out: tAdd - 0.1 });
      s += frac(t, tThird, PX + 100, 330, '1', '3', { size: 92, fill: W.GREEN_D, out: tAdd - 0.1 });
      s += ink(t, t120, PX, 540, '360° ÷ 3 = 120°', {
        j: 1,
        size: 68,
        anchor: 'middle',
        out: tAdd - 0.1,
      });
      s += ink(t, tAdd, PX, 290, '120 + 80 + 60 + 100', {
        j: 1,
        size: 62,
        anchor: 'middle',
        out: tThis - 0.1,
      });
      s += ink(t, tSum, PX, 380, '= 360° ✓', {
        j: 1,
        size: 78,
        anchor: 'middle',
        fill: W.GREEN_D,
        out: tThis - 0.1,
      });
      s += pill(tSee, tThis - 0.1, 520, 'Football: one third', 'brass', 58);
      s += pill(tThis, null, 290, 'Pie chart', 'dark', 84);
      s += pill(tJob, null, 440, 'the parts of one whole', 'brass', 54);
      s += Board.kid(
        t,
        'omar',
        by(t, [
          [0, P('stand', 'listening', -15)],
          [tThis, P('cheer', 'excited', -15)],
          [tOmar, P('thumbsUp', 'happy', -15)],
        ]),
        { x: 1700, a: t54, h: 270 },
      );
      return s;
    },
  });
})();
