// Scene 6, the common mistake: Youssef's boxes 0-5, 5-10, 10-15, 15-20 share their ends. The
// frequencies 7, 10, 5, 2 make 24, not 20: the blocks with 5, 10 and 15 stand in two boxes. Stop
// each box before the next one starts, and check the total.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, by, g } = St;
  const X0 = 150,
    STEP = 81,
    FLOOR = 640,
    BW = 66,
    BH = 72;
  const place = (v) => X0 + STEP * v;
  const COLS = ['#1C6FB7', '#B23434', '#0E7A5B', '#8A6A24'];
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tw = ['Zero to five', 'Five to ten', 'Ten to fifteen', 'Fifteen to twenty'].map((p) =>
          S.said(p),
        ),
        tf = ['Seven ten five', 'ten five and', 'five and two', 'two That makes'].map((p) =>
          S.said(p),
        ),
        t24 = S.said('twenty-four'),
        tBut = S.said('But there are'),
        tLook = S.said('Look at this'),
        tNum = S.said('Its number'),
        tFst = S.said('It fits in the first'),
        tSnd = S.said('It fits in the second'),
        tTwice = S.said('So Youssef counted'),
        t10 = S.said('Ten and fifteen have'),
        tStop = S.said('Stop the first'),
        tNext = S.said('and start the next'),
        tHome = S.said('Now five has'),
        tEv = S.said('Every value'),
        tChk = S.said('And always check');
      const fix = K.ease.io(K.prog(t, tStop + 0.4, 1));
      let s = Board.board(t, { label: t < tStop ? 'Youssef’s classes' : 'Put it right' });
      let a = `<path d="M 80 ${FLOOR} H 1840" stroke="${W.INK}" stroke-width="6" stroke-linecap="round"/>`;
      // the shared places, lit when they are the trouble
      [5, 10, 15].forEach((v, i) => {
        a += g(
          W.fadeIn(t, i ? t10 + (i - 1) * 0.6 : tLook) * (1 - fix),
          `<rect x="${place(v) - 40}" y="${FLOOR - 330}" width="80" height="330" fill="#F9DCDC"/>`,
        );
      });
      D.wrong.forEach(([p, q], c) => {
        const k = W.fadeIn(t, tw[c]);
        const hi =
          (c === 0 && t > tFst && t < tTwice) || (c === 1 && t > tSnd && t < tTwice);
        // two heights in turn, so that two boxes over one place can both be seen
        const h = K.lerp(c % 2 ? 236 : 316, 276, fix),
          pad = c % 2 ? 34 : 39;
        const xb = K.lerp(place(q) + pad, place(q - 1) + 37, fix),
          xa = K.lerp(place(p) - pad, place(p) - 37, fix);
        a += BL.box(xa, xb, FLOOR, h, k, COLS[c], { w: hi ? 17 : 9 });
        const cx = K.lerp((place(p) + place(q)) / 2, (place(p) + place(q - 1)) / 2, fix);
        a += g(
          k * (1 - W.fadeIn(t, tNext + 0.2)),
          HUD.T(cx, FLOOR - 344, `${p}–${q}`, { size: 62, fill: COLS[c] }),
        );
        a += g(
          W.fadeIn(t, tNext + 0.6),
          HUD.T(cx, FLOOR - 344, D.label(D.classes[c]), { size: 62, fill: W.GREEN_D }),
        );
      });
      for (let v = 0; v <= 20; v++)
        a += HUD.T(place(v), FLOOR + 54, String(v), { size: 42, fill: W.INK2 });
      D.pencils.forEach((v, i) => {
        const lit =
          t < tStop + 0.4 && ((i === 6 && t > tLook) || ((v === 10 || v === 15) && t > t10));
        const yb = FLOOR - 5 - BL.onPlace[i] * BH;
        a += BL.block(place(v), yb, BW, BH, v, { col: lit ? BL.GOLD : BL.COL });
        if (i === 6 && t > tLook && t < t10)
          a += `<circle cx="${place(v)}" cy="${yb - BH / 2}" r="58" fill="none" stroke="${W.RED_D}" stroke-width="10"/>`;
      });
      s += a;
      // the frequencies and their total
      const y = 850;
      const term = (n, c, k, col) =>
        g(
          k,
          HUD.T(400 + c * 190, y, String(n), { size: 96, fill: col }) +
            (c ? HUD.T(305 + c * 190, y - 6, '+', { size: 70, fill: W.INK2 }) : ''),
        );
      const old = 1 - W.fadeIn(t, tStop);
      D.wrongFreq.forEach((n, c) => (s += term(n, c, W.fadeIn(t, tf[c]) * old, COLS[c])));
      D.freq.forEach((n, c) => (s += term(n, c, W.fadeIn(t, tChk + c * 0.2), W.INK)));
      s += g(
        W.fadeIn(t, t24) * old,
        HUD.T(1150, y, `= ${D.sum(D.wrongFreq)}`, { size: 110, fill: W.RED_D }),
      );
      s += g(
        W.fadeIn(t, tChk + 0.9),
        HUD.T(1190, y, `= ${D.sum(D.freq)} ✓`, { size: 110, fill: W.GREEN_D }),
      );
      const right = (at, out, txt, size) =>
        HUD.timedPill(t, 1540, y - 34, txt, at, { tone: 'red', size, out });
      s += right(tBut, tTwice - 0.35, 'only 20 students!', 50);
      s += right(tTwice, tStop, 'counted twice!', 60);
      const top = (at, out, txt, tone, size = 58) =>
        HUD.timedPill(t, 1100, 128, txt, at, { tone, size, out: out && out - 0.35 });
      s += top(tNum, tFst, 'This block is a 5', 'brass');
      s += top(tFst, tSnd, 'It fits in 0–5 …', 'sky');
      s += top(tSnd, t10, '… and in 5–10 too!', 'red');
      s += top(t10, tStop, '10 and 15: the same problem', 'red', 52);
      s += top(tStop, tHome, 'Stop at 4, start the next at 5', 'dark', 54);
      s += top(tHome, tEv, '5 has only one home', 'green');
      s += top(tEv, null, 'Every value in exactly one class', 'dark', 54);
      s += Board.kid(
        t,
        'youssef',
        by(t, [
          [0, P('point', 'proud', 20)],
          [t24, P('stand', 'surprised', 20)],
          [tLook, P('think', 'puzzled', 20)],
          [tTwice, P('shrug', 'oops', 20)],
          [tStop, P('point', 'determined', 20)],
          [tHome, P('stand', 'happy', 20)],
        ]),
        { x: 160, a: 0.2, h: 205 },
      );
      return s;
    },
  });
})();
