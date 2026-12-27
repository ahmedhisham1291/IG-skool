// Scene 4, slide two: do taller students jump further? One dot for each student (Hussein: 152, 175).
// The dots mostly go up, not always: a scatter graph shows if two measurements go together.
(() => {
  const W = Work;
  const { P, by, ink, g } = St;
  const G = Plot({
    x: 250,
    y: 770,
    w: 1000,
    h: 600,
    x0: 135,
    x1: 172,
    y0: 140,
    y1: 205,
    xt: [140, 145, 150, 155, 160, 165, 170],
    yt: [150, 160, 170, 180, 190, 200],
    across: 'Height (cm)',
    up: 'Long jump (cm)',
  });
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tQ = S.said('Do taller'),
        tTwo = S.said('For each student'),
        tHei = S.said('The height'),
        tJu = S.said('and the long'),
        tTake = S.said('Take Hussein'),
        t152 = S.said('one hundred and fifty-two'),
        t175 = S.said('one hundred and seventy-five'),
        tAc = S.said('Go across'),
        tUp = S.said('Go up'),
        tDot = S.said('Put one dot'),
        tHu = S.said('That dot is'),
        tRest = S.said('Now one dot'),
        t8 = S.said('Eight students'),
        tLook = S.said('Look at the dots'),
        tGo = S.said('They mostly'),
        tSo = S.said('So in this'),
        tNot = S.said('Not always'),
        tThat = S.said('This student is'),
        tThis = S.said('This is a scatter'),
        tJob = S.said('Its job is');
      let s = Board.board(t);
      s += HUD.timedPill(t, 760, 90, '2. Do taller students jump further?', tQ, {
        tone: 'dark',
        size: 56,
      });
      let a = G.ys(W.fadeIn(t, tJu)) + G.across(W.fadeIn(t, tHei)) + G.up(W.fadeIn(t, tJu));
      a += G.xs(W.fadeIn(t, tHei)) + G.zig(W.fadeIn(t, tJu));
      const [hx, hy] = D.jumps[3];
      const guide = 1 - W.fadeIn(t, tRest);
      const u1 = K.ease.io(K.prog(t, tAc, 0.9)),
        u2 = K.ease.io(K.prog(t, tUp, 0.9));
      if (u1 > 0)
        a += g(
          guide,
          `<path d="M 250 770 H ${K.lerp(250, G.X(hx), u1)}" stroke="${W.BRASS}" stroke-width="14"/>` +
            (u2 > 0
              ? `<path d="M ${G.X(hx)} 770 V ${K.lerp(770, G.Y(hy), u2)}" stroke="${W.BRASS}" stroke-width="10"/>`
              : ''),
        );
      a += g(
        W.fadeIn(t, tGo) * (1 - W.fadeIn(t, tNot)),
        `<path d="M ${G.X(139)} ${G.Y(162)} L ${G.X(162)} ${G.Y(202)} m -34 2 l 34 -2 l -8 34" fill="none" stroke="${W.GREEN_D}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>`,
      );
      let k = 0;
      D.jumps.forEach((p, i) => {
        const me = i === 3,
          at = me ? tDot : tRest + 0.3 + k++ * 0.25;
        const pair = t > tNot && t < tThis && (i === 1 || i === 2);
        a += G.dot(
          p,
          K.pop(t, at, 0.4),
          pair ? '#F0C96A' : me ? '#C8504F' : '#3E86BD',
          pair ? 24 : 18,
        );
      });
      a += g(
        W.fadeIn(t, tHu) * guide,
        HUD.T(G.X(hx) + 34, G.Y(hy) + 14, 'Hussein', { size: 50, anchor: 'start' }),
      );
      s += a;
      const PX = 1575;
      const pill = (at, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at, { tone, size, out });
      s += pill(tTwo, tTake - 0.1, 240, '2 numbers each', 'dark', 60);
      s += pill(tHei, tTake - 0.1, 370, 'the height', 'sky', 58);
      s += pill(tJu, tTake - 0.1, 490, 'the long jump', 'brass', 58);
      s += pill(tTake, tRest - 0.1, 220, 'Hussein', 'dark', 66);
      s += pill(t152, tRest - 0.1, 350, 'height: 152 cm', 'sky', 56);
      s += pill(t175, tRest - 0.1, 470, 'jump: 175 cm', 'brass', 56);
      s += pill(tRest, tLook - 0.1, 240, '1 student = 1 dot', 'dark', 56);
      s += pill(t8, tLook - 0.1, 370, '8 students, 8 dots', 'sky', 54);
      s += pill(tLook, tGo - 0.1, 240, 'left to right?', 'dark', 60);
      s += pill(tGo, tNot - 0.1, 240, 'mostly up', 'green', 68);
      s += ink(t, tSo, PX, 370, 'taller students', { size: 48, anchor: 'middle', out: tNot - 0.1 });
      s += ink(t, tSo + 0.5, PX, 434, 'mostly jump further', {
        size: 48,
        anchor: 'middle',
        out: tNot - 0.1,
      });
      s += pill(tNot, tThis - 0.1, 240, 'Not always!', 'red', 64);
      s += ink(t, tThat, PX, 370, '148 cm: jumps 160', {
        j: 1,
        size: 50,
        anchor: 'middle',
        out: tThis - 0.1,
      });
      s += ink(t, tThat + 1, PX, 440, '145 cm: jumps 165', {
        j: 1,
        size: 50,
        anchor: 'middle',
        out: tThis - 0.1,
      });
      s += pill(tThis, null, 240, 'Scatter graph', 'dark', 72);
      s += pill(tJob, null, 380, 'do 2 things go together?', 'brass', 43);
      s += Board.kid(
        t,
        'hussein',
        by(t, [
          [0, P('stand', 'happy', -15)],
          [tTake, P('wave', 'happy', -15)],
          [tRest, P('point', 'happy', -15)],
        ]),
        { x: 1730, a: tTwo, h: 290 },
      );
      return s;
    },
  });
})();
