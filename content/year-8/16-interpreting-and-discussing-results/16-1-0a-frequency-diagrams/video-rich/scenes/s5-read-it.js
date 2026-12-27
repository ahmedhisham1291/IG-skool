// Scene 5, read it together: the tallest bar (5 to 9); how many more (9 - 4 = 5); ten pencils or
// more (4 + 2 = 6); so 17 is not normal: only 2 students are in that bar.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, ink, g, sum } = St;
  const F = D.freq;
  const G = Bars({
    x: 230,
    y: 772,
    w: 960,
    h: 600,
    max: 10,
    step: 1,
    labels: D.classes.map(D.label),
    title: 'Pencils lost by 20 students',
    xTitle: 'Number of pencils lost',
    yTitle: 'Frequency (students)',
  });
  const X = 1270;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tWhat = S.said('What is normal'),
        tLook = S.said('Look for'),
        tIt = S.said('It is five to nine'),
        tMost = S.said('So the most common'),
        tMore = S.said('How many more'),
        tRead = S.said('Read both'),
        t9 = S.said('Nine and four'),
        t4 = S.said('and four', t9),
        tTake = S.said('Nine take away'),
        tIs5 = S.said('is five', tTake),
        tFive = S.said('Five more students'),
        t10 = S.said('How many students lost'),
        tWhich = S.said('Which bars'),
        tA = S.said('Ten to fourteen and'),
        tB = S.said('fifteen to nineteen', tA),
        tSum = S.said('Four plus two'),
        tIs6 = S.said('is six', tSum),
        tNorm = S.said('is seventeen normal'),
        tOnly = S.said('Only two'),
        tNo = S.said('So no'),
        tSp = S.said('He says');
      const until = (a, b) => W.fadeIn(t, a) * (b == null ? 1 : 1 - W.fadeIn(t, b));
      const gold = (i) =>
        (i === 1 && t > tLook + 0.6 && t < t10) ||
        (i === 2 && ((t > tMore + 2 && t < t10) || (t > tA && t < tNorm))) ||
        (i === 3 && ((t > tB && t < tNorm) || t > tOnly));
      let s = Board.board(t, {});
      s += G.all(F, (i) => (gold(i) ? BL.GOLD : BL.COL));
      s += G.read(1, F[1], until(t9, t10)) + G.read(2, F[2], until(t4, t10));
      s += G.read(2, F[2], until(tSum, tNorm)) + G.read(3, F[3], until(tSum + 0.5, tNorm));
      s += G.read(3, F[3], until(tOnly));
      const q = (at, out, y, txt, o = {}) =>
        ink(t, at, X, y, txt, { j: 1, size: 54, out: out && out - 0.25, ...o });
      const muted = { size: 50, fill: W.INK2 };
      s += q(tWhat, tMore, 210, 'What is normal?', { size: 68 });
      s += q(tLook, tMore, 320, 'Find the tallest bar.', muted);
      s += HUD.timedPill(t, 1530, 450, '5–9 pencils', tIt, {
        tone: 'brass',
        size: 78,
        out: tMore - 0.3,
      });
      s += q(tMost, tMore, 600, 'the most common answer', muted);
      s += q(tMore, t10, 200, 'How many more students', { size: 48 });
      s += q(tMore + 1.6, t10, 268, 'in 5–9 than in 10–14?', { size: 48 });
      s += q(tRead, t10, 380, 'Read both bars.', muted);
      s += sum(
        t,
        X,
        530,
        [
          [t9, `${F[1]}`, W.BRASS_D],
          [S.said('take away', tTake), '−'],
          [t4, `${F[2]}`, W.BRASS_D],
          [tIs5, `= ${F[1] - F[2]}`, W.GREEN_D],
        ],
        { size: 110, out: t10 - 0.25 },
      );
      s += q(tFive, t10, 640, '5 more students', { fill: W.GREEN_D });
      s += q(t10, tNorm, 200, 'How many students lost', { size: 48 });
      s += q(t10 + 1, tNorm, 268, '10 pencils or more?', { size: 48 });
      s += q(tWhich, tNorm, 370, 'Which bars?', muted);
      s += HUD.timedPill(t, 1380, 470, '10–14', tA, { tone: 'brass', size: 60, out: tNorm - 0.3 });
      s += HUD.timedPill(t, 1660, 470, '15–19', tB, { tone: 'brass', size: 60, out: tNorm - 0.3 });
      s += sum(
        t,
        X,
        650,
        [
          [tSum, `${F[2]} + ${F[3]}`],
          [tIs6, `= ${F[2] + F[3]}`, W.GREEN_D],
        ],
        { size: 110, out: tNorm - 0.25 },
      );
      s += q(tNorm, null, 210, 'Is 17 normal?', { size: 72 });
      s += HUD.timedPill(t, 1530, 340, 'only 2 students in this bar', tOnly, {
        tone: 'brass',
        size: 44,
      });
      s += HUD.timedPill(t, 1530, 470, 'No: most lose far fewer', tNo, { tone: 'dark', size: 50 });
      s += HUD.bubble(t, tSp, 'I am special!', 1420, 620, 1620, 720, { size: 54 });
      s += Board.kid(
        t,
        'eslam',
        t < tSp ? P('think', 'thinking', -10) : P('armsFolded', 'proud', -10),
        { x: 1690, a: tNorm, h: 250 },
      );
      const small = { x: 1770, h: 215 };
      s += Board.kid(t, 'youssef', P('point', 'explaining', -20), {
        ...small,
        a: 0.4,
        out: t10 - 0.3,
      });
      s += Board.kid(t, 'hadeer', P('point', 'explaining', -20), {
        ...small,
        a: t10 + 0.2,
        out: tNorm - 0.4,
      });
      return s;
    },
  });
})();
