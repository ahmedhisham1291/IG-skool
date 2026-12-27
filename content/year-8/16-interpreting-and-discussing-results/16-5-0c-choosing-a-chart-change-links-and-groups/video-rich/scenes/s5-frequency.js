// Scene 5, slide three: how long is lunch? Thirty blocks fall into four boxes of five minutes (3, 12,
// 10, 5) and become bars that touch. A frequency diagram shows continuous data in groups.
(() => {
  const W = Work;
  const { P, by, ink, g } = St;
  const G = Plot({
    x: 230,
    y: 770,
    w: 1010,
    h: 600,
    x0: 0,
    x1: 20,
    y0: 0,
    y1: 14,
    xt: [0, 5, 10, 15, 20],
    yt: [0, 2, 4, 6, 8, 10, 12],
    across: 'Time, t (minutes)',
    up: 'Frequency (students)',
  });
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tQ = S.said('How long do'),
        tM = S.said('Time is measured'),
        t30 = S.said('Thirty different'),
        tRem = S.said('Do you remember'),
        tGr = S.said('We group'),
        tCo = S.said('Then we count'),
        n = ['Three Twelve', 'Twelve Ten', 'Ten Five', 'Five Time'].map((p) => S.said(p)),
        tTouch = S.said('Time is measured so the bars'),
        tShape = S.said('Now we can see'),
        tMost = S.said('Most students'),
        tThis = S.said('This is a frequency'),
        tJob = S.said('Its job is');
      let s = Board.board(t);
      s += HUD.timedPill(t, 730, 90, '3. How long is lunch?', tQ, { tone: 'dark', size: 60 });
      const bars = W.fadeIn(t, tTouch);
      let a = g(bars, G.ys(1) + G.up(1)) + G.across(W.fadeIn(t, tRem)) + G.xs(W.fadeIn(t, tRem));
      a += g(
        W.fadeIn(t, tQ + 0.5) * (1 - W.fadeIn(t, t30 - 0.1, 0.4)),
        Draw.soup(720, 760, 1.5, t) + HUD.T(720, 230, '? minutes', { size: 90, fill: W.BRASS_D }),
      );
      // thirty blocks: first a loose cloud, then in their boxes
      const slot = G.X(5) - G.X(0),
        bh = 600 / 14;
      let b = '',
        i = 0;
      D.lunch.forEach((v, c) => {
        for (let r = 0; r < v; r++, i++) {
          const j = (i * 11) % 30;
          const u = K.ease.io(K.prog(t, tGr + 0.2 + j * 0.045, 0.9));
          const x0 = 300 + (j % 10) * 96,
            y0 = 250 + Math.floor(j / 10) * 110;
          const w = K.lerp(78, slot - 8, u),
            h = K.lerp(64, bh - 5, u),
            x = K.lerp(x0, G.X(c * 5 + 2.5), u),
            y = K.lerp(y0, 770 - r * bh - 3, u);
          b += `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="7" fill="#BBD9F0" stroke="${W.INK}" stroke-width="3.5"/>`;
        }
      });
      a += g(W.fadeIn(t, t30) * (1 - bars), b);
      for (let c = 0; c < 4; c++)
        a += g(
          W.fadeIn(t, tGr) * (1 - bars),
          `<path d="M ${G.X(c * 5) + 3} 190 V 770 H ${G.X(c * 5 + 5) - 3} V 190" fill="none" stroke="${W.BRASS_D}" stroke-width="7"/>`,
        );
      const hot = t > tMost && t < tThis;
      a += g(
        bars,
        D.lunch
          .map((v, c) =>
            G.bar(c * 5, c * 5 + 5, v, 1, hot && (c === 1 || c === 2) ? '#F0C96A' : '#BBD9F0'),
          )
          .join(''),
      );
      D.lunch.forEach((v, c) => {
        a += g(
          W.fadeIn(t, n[c]),
          HUD.T(G.X(c * 5 + 2.5), G.Y(v) - 20, String(v), { size: 66, fill: W.SKY_D }),
        );
      });
      s += a;
      const PX = 1570;
      const pill = (at, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at, { tone, size, out });
      s += pill(tM, tRem - 0.1, 240, 'Time is measured', 'sky', 56);
      s += pill(t30, tRem - 0.1, 370, '30 different numbers', 'red', 50);
      s += pill(tRem, tGr - 0.1, 240, 'blocks and boxes', 'brass', 58);
      s += pill(tGr, tCo - 0.1, 240, 'classes of 5 minutes', 'dark', 50);
      s += pill(tCo, tTouch - 0.1, 240, 'Count each class', 'dark', 58);
      s += pill(tTouch, tShape - 0.1, 240, 'The bars touch', 'dark', 62);
      s += pill(tShape, tThis - 0.1, 240, 'Now we see the shape', 'sky', 50);
      s += pill(tMost, tThis - 0.1, 370, 'most: 5 to 15 minutes', 'brass', 50);
      s += pill(tThis, null, 240, 'Frequency diagram', 'dark', 58);
      s += pill(tJob, null, 370, 'continuous data', 'brass', 56);
      s += ink(t, tJob + 1, PX, 470, 'in groups', { j: 1, size: 56, anchor: 'middle' });
      s += Board.kid(
        t,
        'rehab',
        by(t, [
          [0, P('think', 'thinking', -20)],
          [tShape, P('point', 'happy', -20)],
        ]),
        { x: 1760, a: 0.6, h: 250 },
      );
      return s;
    },
  });
})();
