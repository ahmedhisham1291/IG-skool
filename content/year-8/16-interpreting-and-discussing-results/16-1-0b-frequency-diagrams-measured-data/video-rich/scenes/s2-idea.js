// Scene 2, the idea: counted numbers jump, measured time slides through everything in between
// (continuous data). Hadeer's block falls through the crack between the boxes 0–4 and 5–9; the boxes
// are pushed together, so one class ends exactly where the next begins, and the bars touch.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, ink, g } = St;
  const FLOOR = 700;
  const X = (v) => 210 + v * 150;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tZ = ['Zero', 'one', 'two', 'three'].map((w) => S.said(w)),
        tNot = S.said('Nothing in between'),
        tTime = S.said('Time is different'),
        tMe = S.said('We measure time'),
        t4 = S.said('It can be four'),
        t5 = S.said('It can be five'),
        tAny = S.said('It can be anything'),
        tData = S.said('Data that you'),
        tCont = S.said('continuous data'),
        tLook = S.said('Look at our'),
        tCr = S.said('There is a crack'),
        tFall = S.said('falls right'),
        tPush = S.said('So push'),
        tEnd = S.said('Now the first box'),
        tNext = S.said('and the next box'),
        tNoC = S.said('No crack'),
        tNoth = S.said('Nothing can fall'),
        tBig = S.said('That is the big'),
        tFor = S.said('For measured data'),
        tDi = S.said('So in the diagram');
      let s = Board.board(t);
      // counting: four pencils, one number each
      s += g(
        1 - W.fadeIn(t, tTime - 0.2, 0.4),
        HUD.timedPill(t, 960, 150, 'Pencils: we count', 0.9, { tone: 'sky', size: 72 }) +
          tZ
            .map((a, i) =>
              g(W.fadeIn(t, a), BL.block(480 + i * 320, 560, 200, 180, i, { size: 110 })),
            )
            .join('') +
          [0, 1, 2]
            .map((i) =>
              g(
                W.fadeIn(t, tNot + i * 0.2),
                `<path d="M ${612 + i * 320} 442 l 56 56 M ${668 + i * 320} 442 l -56 56" stroke="${W.RED_D}" stroke-width="12" stroke-linecap="round"/>`,
              ),
            )
            .join('') +
          ink(t, tNot, 960, 740, 'nothing in between', {
            size: 64,
            fill: W.INK2,
            anchor: 'middle',
          }),
      );
      // measuring: the pointer slides from 4 to 5 and passes everything in between
      const u = K.ease.io(K.prog(t, tAny + 0.1, 1.7));
      const v = 4 + u * 0.73;
      const px = 420 + (v - 4) * 1080;
      let m = `<path d="M 320 620 H 1620" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>`;
      for (let i = 0; i <= 10; i++)
        m += `<path d="M ${420 + i * 108} 620 v ${i % 10 ? 26 : 48}" stroke="${W.INK}" stroke-width="5"/>`;
      m += HUD.T(420, 736, '4', { size: 84 }) + HUD.T(1500, 736, '5', { size: 84 });
      const at5 = t > t5 && t < tAny - 0.1;
      const qx = at5 ? 1500 : px;
      m += g(
        W.fadeIn(t, t4),
        `<path d="M ${qx.toFixed(1)} 604 l -30 -56 h 60 Z" fill="${W.RED_D}"/>` +
          HUD.pill(qx, 470, `${at5 ? '5' : v === 4 ? '4' : v.toFixed(2)} min`, 1, {
            ...HUD.tones.red,
            size: 72,
          }),
      );
      s += g(
        W.fadeIn(t, tTime) * (1 - W.fadeIn(t, tLook - 0.2, 0.4)),
        m +
          HUD.timedPill(t, 960, 150, 'Time: we measure', tMe, {
            tone: 'sky',
            size: 72,
            out: tData - 0.1,
          }) +
          HUD.timedPill(t, 960, 150, 'Data you measure', tData, {
            tone: 'sky',
            size: 72,
          }) +
          HUD.timedPill(t, 960, 300, 'Continuous data', tCont, { tone: 'dark', size: 84 }) +
          ink(t, tAny, 960, 860, 'anything in between', {
            size: 60,
            fill: W.INK2,
            anchor: 'middle',
          }),
      );
      // the boxes, the crack, and the push
      const p = K.ease.io(K.prog(t, tPush + 0.3, 1.3));
      const e0 = K.lerp(X(4) + 40, X(5), p),
        b1 = K.lerp(X(5) - 40, X(5), p),
        a0 = K.lerp(X(0) - 40, X(0), p),
        e1 = K.lerp(X(9) + 40, X(10), p);
      const fall = K.ease.in(K.prog(t, tFall, 0.9));
      let q = `<path d="M 100 ${FLOOR} H ${e0.toFixed(1)} M ${b1.toFixed(1)} ${FLOOR} H 1820" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>`;
      for (let i = 0; i <= 10; i++) {
        const hot = i === 5 && t > tEnd && t < tNoC;
        q += HUD.T(X(i), FLOOR + 66, String(i), {
          size: hot ? 78 : 50,
          fill: hot ? W.RED_D : W.INK2,
        });
      }
      q +=
        BL.box(a0, e0, FLOOR, 270, 1, W.SKY_D, { w: 11 }) +
        BL.box(b1, e1, FLOOR, 270, 1, W.BRASS_D, { w: 11 });
      const name = (x, was, now, col) =>
        g(1 - p, HUD.T(x, FLOOR + 160, was, { size: 74, fill: col })) +
        g(p, HUD.T(x, FLOOR + 160, now, { size: 74, fill: col }));
      q += name(X(2.4), '0–4', '0 to 5', W.SKY_D) + name(X(7.4), '5–9', '5 to 10', W.BRASS_D);
      q += g(
        W.fadeIn(t, tCr) * (1 - W.fadeIn(t, tPush, 0.4)),
        `<path d="M ${X(4.5)} 470 V 612 M ${X(4.5) - 26} 580 L ${X(4.5)} 622 L ${X(4.5) + 26} 580" fill="none" stroke="${W.RED_D}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` +
          HUD.T(X(4.5) + 185, 500, 'a crack!', { size: 66, fill: W.RED_D }),
      );
      const back = K.pop(t, tNoC - 0.1, 0.5);
      q += BL.block(
        X(4.5),
        back > 0 ? FLOOR - 6 - (1 - back) * 260 : 380 + fall * 620,
        t < tPush && fall > 0 ? 66 : 120,
        104,
        4.5,
        {
          size: t < tPush && fall > 0 ? 36 : 58,
          col: BL.GOLD,
          k:
            back > 0
              ? back
              : W.fadeIn(t, S.said("Hadeer's block") - 0.3) * (1 - K.prog(t, tFall + 0.75, 0.2)),
        },
      );
      s += g(W.fadeIn(t, tLook) * (1 - W.fadeIn(t, tDi - 0.2, 0.4)), q);
      const top = (at, out, txt, tone, size = 64) =>
        HUD.timedPill(t, 960, 130, txt, at, { tone, size, out });
      s += top(tPush, tEnd - 0.1, 'Push the boxes together', 'brass');
      s += top(tEnd, tNext - 0.1, 'The first box ends at 5', 'sky');
      s += top(tNext, tNoC - 0.1, 'The next box starts at 5', 'brass');
      s += top(tNoC, tBig - 0.1, 'No crack: nothing falls out', 'green');
      s += top(tBig, tFor - 0.1, 'The big idea', 'dark', 80);
      s += g(
        W.fadeIn(t, tFor) * (1 - W.fadeIn(t, tDi - 0.2, 0.4)),
        `<rect x="240" y="70" width="1440" height="230" rx="28" fill="${W.INK}"/>` +
          HUD.T(960, 160, 'One class ends exactly', { size: 72, fill: '#FFFFFF' }) +
          HUD.T(960, 256, 'where the next one begins', { size: 72, fill: '#FFFFFF' }),
      );
      // the diagram that follows from it
      const D3 = [3, 5, 2];
      s += g(
        W.fadeIn(t, tDi),
        `<path d="M 480 800 H 1440 M 480 800 V 250" stroke="${W.INK}" stroke-width="7" fill="none"/>` +
          D3.map(
            (n, i) =>
              `<rect x="${480 + i * 300}" y="${800 - n * 95}" width="300" height="${n * 95}" fill="${BL.COL}" stroke="${W.INK}" stroke-width="5"/>`,
          ).join('') +
          HUD.timedPill(t, 960, 150, 'The bars touch', S.said('the bars touch'), {
            tone: 'dark',
            size: 84,
          }),
      );
      s += Board.kid(t, 'youssef', P('pointUp', 'happy', -10), { x: 1690, a: tDi, h: 330, y: 900 });
      return s;
    },
  });
})();
