// Scene 6, Eslam's mistakes, seen with the boxes: the last pin on the edge of its stack (40, the
// start of the class) moves to the midpoint 45; a curve is a string that is not tight; and 18
// orders did not all take exactly 45 minutes. Then counted data: 10 to 19 has the midpoint 14.5.
(() => {
  const W = Work;
  const B = Boxes;
  const { P, H, by, ink, g, sum } = St;
  const M = D.mega,
    C = D.goals;
  const G = Plot({
    x: 1050,
    y: 800,
    w: 770,
    h: 640,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency (orders)',
  });
  const [, lastV] = M.points[3],
    [start, end] = M.classes[3];
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tPuts = S.said('He puts the'),
        tBring = S.said('Bring back'),
        tEdge = S.said('His pin is'),
        tStart = S.said('Forty is only'),
        tMove = S.said('Move the pin'),
        t45 = S.said('forty-five', tMove),
        tCurve = S.said('Then he joins'),
        tBut = S.said('But the string'),
        tUse = S.said('Use straight'),
        tNow = S.said('Now he says'),
        tDid = S.said('Did they'),
        tNo = S.said('No.', tDid),
        tWe = S.said('We only know'),
        tFrom = S.said('from forty to'),
        tOne = S.said('One extra'),
        tMsg = S.said('like the goals'),
        tFor = S.said('For ten to'),
        tAdd = S.said('add the two', tFor),
        t29 = S.said('Twenty-nine'),
        tHalf = S.said('Half of that'),
        t145 = S.said('fourteen point'),
        tNot = S.said('You cannot'),
        tOnly = S.said('It only tells');
      const k1 = 1 - W.fadeIn(t, tOne - 0.2, 0.4);
      let s = Board.board(t, { label: t < tOne ? 'Eslam draws Mega Grill' : 'Counted data' });
      if (k1 > 0) {
        const m = K.lerp(start, M.mids[3], K.ease.io(K.prog(t, tMove + 0.3, 0.9)));
        const pts = [...M.points.slice(0, 3), [m, lastV]];
        const loose = W.fadeIn(t, tCurve + 0.4, 0.6) * (1 - K.ease.io(K.prog(t, tBut + 0.6, 0.6)));
        let a = G.band(start, end, W.fadeIn(t, tNo)) + G.axes();
        a += g(
          W.fadeIn(t, tBring) * (1 - W.fadeIn(t, tCurve)),
          B.stacks(G, M, (i) => B.landing(t, tBring + i * 0.12, M.freq[i], 0.8), B.MEGA),
        );
        a += g(
          W.fadeIn(t, tPuts + 0.6),
          B.string(G, pts, 1, { bend: -90 * loose, col: loose > 0.3 ? W.RED_D : W.BRASS_D }),
        );
        a += B.unknown(G, t, M.classes[3], M.freq[3], W.fadeIn(t, tNo + 0.3), 0);
        M.points.slice(0, 3).forEach(([p, v]) => (a += B.pin(G, p, v, 1, { col: W.BRASS_D })));
        a += B.pin(G, m, lastV, K.pop(t, tPuts), {
          col: t < t45 ? W.RED_D : W.GREEN_D,
          needle: W.fadeIn(t, tBring) * (1 - W.fadeIn(t, tCurve)),
        });
        a += G.ring(
          m,
          lastV,
          W.fadeIn(t, tEdge) * (1 - W.fadeIn(t, tCurve)),
          t < t45 ? W.RED_D : W.GREEN_D,
        );
        a += HUD.timedPill(t, G.X(40) - 130, G.Y(lastV) - 10, 'above 40', tPuts + 0.4, {
          tone: 'red',
          size: 44,
          out: tMove,
        });
        a += HUD.timedPill(t, G.X(40) - 130, G.Y(lastV) - 10, 'above 45', t45, {
          tone: 'green',
          size: 44,
          out: tCurve,
        });
        const L = (at, y, txt, o = {}) => ink(t, at, 90, y, txt, { j: 1, size: 60, ...o });
        a += L(tPuts, 190, 'The last point: above 40?', { out: tCurve });
        a += L(tEdge, 310, '✗  The pin is on the edge', { fill: W.RED_D, out: tCurve });
        a += L(tEdge + 0.8, 382, 'of the stack.', { fill: W.RED_D, out: tCurve });
        a += L(tStart, 470, `${start} is only the start of ${M.labels[3]}`, {
          size: 50,
          out: tCurve,
        });
        a += L(tMove, 555, '✓  Put it in the middle:', { fill: W.GREEN_D, out: tCurve });
        a += L(t45, 640, `${M.mids[3]} minutes`, { fill: W.GREEN_D, size: 72, out: tCurve });
        a += L(tCurve, 190, 'Join with a curve?', { out: tNow });
        a += L(tBut, 310, 'The string is pulled tight.', { out: tNow });
        a += L(tUse, 430, '✓  Straight lines', { fill: W.GREEN_D, size: 72, out: tNow });
        a += HUD.timedPill(t, 480, 200, `“${M.freq[3]} orders took`, tNow, {
          tone: 'plain',
          size: 60,
        });
        a += HUD.timedPill(
          t,
          480,
          310,
          `exactly ${M.mids[3]} minutes!”`,
          S.said('took exactly', tNow),
          { tone: 'plain', size: 60 },
        );
        a += ink(t, tDid, 480, 450, 'Did they?', { anchor: 'middle', j: 1, size: 72, out: tNo });
        a += L(tNo, 450, 'No!', { fill: W.RED_D, size: 72 });
        a += L(S.said('The point stands'), 540, 'One point, the whole class.', { size: 56 });
        a += L(tWe, 640, 'We only know:', { size: 56 });
        a += L(tFrom, 720, 'from 40 to under 50 minutes', { size: 56, fill: W.GREEN_D });
        a += Board.kid(
          t,
          'eslam',
          by(t, [
            [0, H('pencil', 'happy', 25)],
            [tEdge, P('stand', 'oops', 25)],
            [tMove, H('pencil', 'determined', 25)],
            [tCurve, H('pencil', 'happy', 25)],
            [tBut, P('stand', 'oops', 25)],
            [tNow, P('point', 'smug', 25)],
            [tDid, P('think', 'puzzled', 25)],
            [tNo, P('shrug', 'oops', 25)],
          ]),
          { x: 160, a: 0.2 },
        );
        s += g(k1, a);
      }
      const k2 = W.fadeIn(t, tOne);
      if (k2 > 0) {
        const X = (v) => 960 + (v - C.mid) * 164;
        let a = ink(t, tMsg, 960, 190, 'Goals scored in a season', {
          anchor: 'middle',
          j: 1,
          size: 76,
        });
        a += ink(t, tOne + 0.2, 960, 420, 'One extra: data that is counted', {
          anchor: 'middle',
          j: 1,
          size: 84,
          out: tMsg - 0.1,
        });
        for (let v = C.from; v <= C.to; v++) {
          const on = t > tFor && (v === C.from || v === C.to);
          a += g(
            W.fadeIn(t, tMsg + 0.6 + (v - C.from) * 0.1),
            `<rect x="${X(v) - 66}" y="270" width="132" height="132" rx="18" fill="${on ? W.BRASS_L : '#F5F7FA'}" stroke="${on ? W.BRASS_D : W.LINE}" stroke-width="5"/>` +
              HUD.T(X(v), 360, String(v), { size: 68, fill: on ? W.BRASS_D : W.INK }),
          );
        }
        a += sum(
          t,
          560,
          590,
          [
            [tAdd, `${C.from} + ${C.to}`],
            [t29, `= ${C.sum}`],
          ],
          { size: 84 },
        );
        a += sum(
          t,
          560,
          710,
          [
            [tHalf, `${C.sum} ÷ 2`],
            [t145, `= ${C.mid}`, W.BRASS_D],
          ],
          { size: 84 },
        );
        a += g(
          W.fadeIn(t, t145),
          `<path d="M 960 500 V 422 m -20 26 l 20 -26 l 20 26" fill="none" stroke="${W.BRASS_D}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
        );
        a += ink(t, tNot, 960, 820, 'Half a goal? Not possible!', {
          anchor: 'middle',
          j: 1,
          size: 56,
          fill: W.RED_D,
        });
        a += ink(t, tOnly, 960, 896, `${C.mid} goals only says where the point goes.`, {
          anchor: 'middle',
          j: 1,
          size: 52,
          fill: W.GREEN_D,
        });
        a += Board.kid(
          t,
          'youssef',
          by(t, [
            [0, P('stand', 'happy', 25)],
            [tNot, P('shrug', 'puzzled', 25)],
          ]),
          { x: 160, a: tFor },
        );
        s += g(k2, a);
      }
      return s;
    },
  });
})();
