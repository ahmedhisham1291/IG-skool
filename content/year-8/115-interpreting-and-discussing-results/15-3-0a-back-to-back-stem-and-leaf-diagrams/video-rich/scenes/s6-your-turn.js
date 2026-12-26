// Scene 6, your turn, exam style [6]: sit-ups in one minute, nine students in each class. (a)
// medians 24 and 33 (the 5th value); (b) ranges 35 - 18 = 17 and 44 - 22 = 22; (c) Class Q did more
// on average, Class P was more consistent.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const A = D.classP,
    B = D.classQ;
  const X = Stem({
    cx: 480,
    y: 290,
    rh: 100,
    size: 72,
    step: 74,
    stems: [1, 2, 3, 4],
    left: A,
    right: B,
    head: 52,
  });
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tTwo = S.said('Two classes'),
        tNine = S.said('There are nine'),
        qa = S.said('Part a'),
        qb = S.said('Part b'),
        qc = S.said('Part c'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready?'),
        aa = S.said('Part a.', tReady),
        tFifth = S.said('so the median is the fifth', aa),
        tP = S.said('Class P', aa),
        tP24 = S.said('is twenty-four', aa),
        tQ = S.said('Class Q', aa),
        tQ33 = S.said('is thirty-three', aa),
        ab = S.said('Part b.', tReady),
        bP = S.said('Class P', ab),
        b17 = S.said('is seventeen', ab),
        bQ = S.said('Class Q', ab),
        b22 = S.said('is twenty-two', bQ),
        ac = S.said('Part c.', tReady),
        cAvg = S.said('so on average', ac),
        cP = S.said('Class P has', ac),
        cCon = S.said('so its results', ac),
        tThis = S.said('This time'),
        tLap = S.said('For lap times'),
        tChk = S.said('Always check');
      let s = Board.board(t, { label: 'Your turn: exam style' });
      s += X.frame(t, tTwo);
      // count from the smallest to the fifth leaf
      const fifth = A.middle[0] - 1;
      const count = (r, from, gap) =>
        r > fifth || t < from + r * gap ? null : r === fifth ? W.GREEN_D : W.BRASS;
      const ends = (r, d) => (r === 0 || r === d.n - 1 ? W.GREEN_D : null);
      const at = () => tTwo + 0.3;
      s += X.leaves(t, 'left', {
        at,
        hl: (r) =>
          t > tP && t < tQ ? count(r, tP + 0.6, 0.35) : t > bP && t < bQ ? ends(r, A) : null,
      });
      s += X.leaves(t, 'right', {
        at,
        hl: (r) =>
          t > tQ && t < ab ? count(r, tQ + 0.2, 0.2) : t > bQ && t < ac ? ends(r, B) : null,
      });
      s += ink(t, tTwo + 0.4, 480, 700, 'Sit-ups in one minute', {
        anchor: 'middle',
        size: 44,
        fill: W.INK2,
      });
      s += ink(t, tTwo + 0.8, 90, 780, 'Key, Class P:  8 | 1 means 18 sit-ups', {
        size: 38,
        fill: W.SKY_D,
      });
      s += ink(t, tTwo + 0.8, 90, 838, 'Key, Class Q:  2 | 2 means 22 sit-ups', {
        size: 38,
        fill: W.BRASS_D,
      });
      // the questions
      const k = 1 - W.fadeIn(t, aa - 0.1, 0.4);
      if (k > 0) {
        const part = (when, l, y, txt) =>
          ink(t, when, 960, y, `(${l})`, { size: 46, fill: W.INK2 }) +
          ink(t, when, 1040, y, txt, { size: 42 }) +
          ink(t, when, 1830, y, '[2]', { anchor: 'end', size: 44, fill: W.INK2 });
        let b = ink(t, tTwo + 0.4, 960, 170, 'Two classes: how many sit-ups?', { j: 1, size: 56 });
        b += ink(t, tNine, 960, 260, `${A.n} students in each class`, { j: 1, size: 56 });
        b += part(qa, 'a', 370, 'Find the median for each class.');
        b += part(qb, 'b', 460, 'Work out the range for each class.');
        b += part(qc, 'c', 550, 'Compare the two classes.');
        b += HUD.pauseCard(t, tPause + 0.6, tReady - tPause - 1.2, 1390, 770);
        s += g(k, b);
      }
      // the answers
      const J = (when, y, txt, size = 54, fill = W.INK, x = 1050) =>
        ink(t, when, x, y, txt, { j: 1, size, fill });
      const tag = (when, y, l) => ink(t, when, 960, y, `(${l})`, { size: 46, fill: W.INK2 });
      s +=
        tag(aa, 150, 'a') + J(tFifth, 152, `${A.n} values: the median is the ${A.middle[0]}th`, 50);
      s +=
        J(tP24, 218, `Class P: ${A.median} sit-ups`, 54, W.SKY_D) +
        J(tQ33, 284, `Class Q: ${B.median} sit-ups`, 54, W.BRASS_D);
      s += tag(ab, 380, 'b');
      s +=
        J(bP, 382, `Class P: ${A.max} − ${A.min}`, 54, W.SKY_D) +
        J(b17, 382, `= ${A.range} sit-ups`, 54, W.SKY_D, 1510);
      s +=
        J(bQ, 448, `Class Q: ${B.max} − ${B.min}`, 54, W.BRASS_D) +
        J(b22, 448, `= ${B.range} sit-ups`, 54, W.BRASS_D, 1510);
      s += tag(ac, 544, 'c');
      s +=
        J(ac + 0.6, 546, 'Q has the higher median:', 50) +
        J(cAvg, 608, 'more sit-ups, on average.', 54, W.BRASS_D);
      s +=
        J(cP, 692, 'P has the smaller range:', 50) + J(cCon, 754, 'more consistent.', 54, W.SKY_D);
      s += HUD.timedPill(t, 1390, 860, 'Sit-ups: higher is better', tThis, {
        tone: 'green',
        size: 50,
        out: tLap,
      });
      s += HUD.timedPill(t, 1390, 860, 'Lap times: higher is slower', tLap, {
        tone: 'red',
        size: 50,
        out: tChk,
      });
      s += HUD.timedPill(t, 1390, 860, 'What do the numbers mean?', tChk, {
        tone: 'dark',
        size: 52,
      });
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, P('count', 'determined', -25)],
          [ab, H('pencil', 'happy', -25)],
        ]),
        { x: 1790, a: aa, out: ac },
      );
      s += Board.kid(t, 'yassir', H('stopwatch', 'explaining', -25), { x: 1790, a: tTwo, out: qa });
      return s;
    },
  });
})();
