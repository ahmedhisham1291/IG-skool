// Scene 1, hook: the alarm rings and Eslam stays in bed. Twelve friends measure how long it takes
// to get up. Hadeer's 4.5 minutes fits in neither of the old boxes 0–4 and 5–9.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, by, ink, g } = St;
  const FLOOR = 760;
  const X = (v) => 270 + v * 150;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tAgain = S.said('It rings again'),
        tLeg = S.said('One leg'),
        tBack = S.said('Then it goes back'),
        tYou = S.said('Youssef wants'),
        tHow = S.said('How long'),
        tTw = S.said('Twelve friends'),
        tStart = S.said('It starts with'),
        tStop = S.said('It stops when'),
        tHad = S.said('Hadeer gets up'),
        t45 = S.said('four and a half', tHad),
        tLast = S.said('Last time'),
        tB0 = S.said('Zero to four'),
        tB1 = S.said('Five to nine'),
        tSo = S.said('So where does'),
        tN1 = S.said('Four and a half is'),
        tN2 = S.said('It is not in the second'),
        tNo = S.said('She has no'),
        tDo = S.said('What can we'),
        tToday = S.said('Today we find');
      let s = Board.board(t, {
        label: t < tYou ? 'Early in the morning' : t < tLast ? '' : 'The boxes from last time',
      });
      const ring = t < 2.4 || (t > tAgain && t < tLeg + 1) ? 1 : 0;
      const u =
        K.ease.io(K.prog(t, tLeg + 0.3, 0.9)) * (1 - K.ease.io(K.prog(t, tBack + 0.3, 0.7)));
      const noise = () =>
        ring
          ? [0, 1, 2]
              .map(
                (i) =>
                  `<path d="M ${1690 + i * 34} ${380 - i * 26} q 34 60 0 120" fill="none" stroke="${W.BRASS_D}" stroke-width="9" stroke-linecap="round" opacity="${0.35 + 0.65 * Math.abs(Math.sin(t * 6 + i))}"/>`,
              )
              .join('')
          : '';
      s += g(
        1 - W.fadeIn(t, tYou - 0.2, 0.4),
        Draw.bed(760, 850, 1.35, t) +
          Draw.leg(900, 698, 0.8, u) +
          Draw.alarm(1560, 460, 1.25, t, ring) +
          `<path d="M 1440 612 H 1680 V 640 H 1440 Z M 1470 640 V 850 M 1650 640 V 850" fill="#A8713A" stroke="#0A1A30" stroke-width="7" stroke-linejoin="round"/>` +
          noise() +
          HUD.T(400, 300, 'Eslam', { size: 60, fill: W.INK2 }) +
          HUD.bubble(t, 2.6, 'Zzz...', 420, 420, 440, 540, { size: 56, out: tLeg }),
      );
      // the question and the stopwatch
      s += g(
        W.fadeIn(t, tYou) * (1 - W.fadeIn(t, tLast - 0.2, 0.4)),
        HUD.timedPill(t, 960, 150, 'How long does it take to get up?', tHow, {
          tone: 'dark',
          size: 72,
        }) +
          g(W.fadeIn(t, tTw), Draw.watch(960, 520, 1.5, t - tTw)) +
          HUD.timedPill(t, 960, 790, '12 friends', tTw, { tone: 'sky', size: 64 }) +
          HUD.timedPill(t, 460, 400, 'Start: the alarm', tStart, { tone: 'green', size: 54 }) +
          HUD.timedPill(t, 1450, 400, 'Stop: both feet on the floor', tStop, {
            tone: 'red',
            size: 48,
          }) +
          HUD.bubble(t, t45, '4.5 minutes', 1330, 580, 1560, 690, { size: 60 }),
      );
      s += Board.kid(t, 'youssef', P('think', 'thinking', 20), {
        x: 380,
        a: tYou,
        out: tLast - 0.4,
        h: 380,
        y: 910,
      });
      s += Board.kid(t, 'hadeer', P('stand', 'happy', -10), {
        x: 1660,
        a: tHad - 0.2,
        out: tLast - 0.4,
        h: 380,
        y: 930,
      });
      // the two old boxes, and a block with no home
      let a = `<path d="M 120 ${FLOOR} H 1800" stroke="${W.INK}" stroke-width="6" stroke-linecap="round"/>`;
      for (let v = 0; v <= 9; v++)
        a += HUD.T(X(v), FLOOR + 62, String(v), { size: 50, fill: W.INK2 });
      const box = (c, at, no) =>
        BL.box(X(c * 5) - 62, X(c * 5 + 4) + 62, FLOOR, 250, W.fadeIn(t, at), W.BRASS_D, {
          fill: t > no && t < no + 2.2 ? '#FBEAEA' : 'none',
        }) +
        g(W.fadeIn(t, at), HUD.T(X(c * 5 + 2), FLOOR + 150, c ? '5–9' : '0–4', { size: 74 })) +
        g(
          W.fadeIn(t, no + 0.4),
          HUD.T(X(c * 5 + 2), FLOOR - 80, 'no', { size: 110, fill: W.RED_D }),
        );
      a += box(0, tB0, tN1) + box(1, tB1, tN2);
      const x45 =
        X(4.5) +
        (K.ease.io(K.prog(t, tN2, 0.7)) * 90 - K.ease.io(K.prog(t, tN1, 0.7)) * 90) *
          (1 - W.fadeIn(t, tNo - 0.1, 0.5));
      const hop = 14 * Math.sin(Math.max(0, t - tSo) * 3);
      a += BL.block(x45, 380 + hop, 150, 130, 4.5, { size: 72, k: W.fadeIn(t, tSo), col: BL.GOLD });
      a += ink(t, tSo, X(4.5) + 120, 330, '?', { j: 1, size: 120, fill: W.BRASS_D });
      s += g(W.fadeIn(t, tLast), a);
      s += HUD.timedPill(t, 960, 140, 'No box for 4.5!', tNo, {
        tone: 'red',
        size: 72,
        out: tDo - 0.1,
      });
      s += HUD.timedPill(t, 960, 140, 'What can we do?', tDo, {
        tone: 'dark',
        size: 72,
        out: tToday - 0.1,
      });
      s += HUD.timedPill(t, 960, 140, 'Today we find out', tToday, { tone: 'brass', size: 72 });
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('think', 'puzzled', -10)],
          [tNo, P('shrug', 'oops', -10)],
          [tToday, P('pointUp', 'excited', -10)],
        ]),
        { x: 1730, a: tSo - 0.3, h: 270, y: 480 },
      );
      return s;
    },
  });
})();
