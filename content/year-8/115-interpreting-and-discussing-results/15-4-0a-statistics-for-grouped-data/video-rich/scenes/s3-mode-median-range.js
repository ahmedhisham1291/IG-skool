// Scene 3, in the book's order: the modal class interval (greatest frequency 8: 4 <= d < 8), the
// class where the median lies (20 / 2 = 10: between the 10th and 11th, both in the second class)
// and the estimate of the range (16 - 0 = 16 minutes).
(() => {
  const W = Work;
  const { P, by, ink, g } = St;
  const B = D.bus;
  const L = Plank({ x: 120, y: 750, w: 1010, d: B, b: 56, tall: 260 });
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tMode = S.said('First, the mode'),
        tOnly = S.said('We only have'),
        tMost = S.said('So which class'),
        tG = S.said('Look for the'),
        t8 = S.said('It is eight'),
        tSo = S.said('So four to'),
        tModal = S.said('is the modal'),
        tMed = S.said('Next, the median'),
        t20 = S.said('There are twenty'),
        tHalf = S.said('Twenty divided'),
        t10 = S.said('is ten.', tHalf),
        tBet = S.said('So the median'),
        tCount = S.said('Count along'),
        t3 = S.said('The first three'),
        t4 = S.said('The fourth to'),
        tBoth = S.said('So the tenth'),
        tLies = S.said('The median lies'),
        tRan = S.said('Next, the range'),
        tBig = S.said('The delays could'),
        tSmall = S.said('and as small'),
        tSub = S.said('Sixteen minus'),
        t16 = S.said('is sixteen minutes', tSub),
        tEst = S.said('That is an estimate'),
        tWhat = S.said('An estimate is');
      let s = Board.board(t, { label: 'The old route: 20 mornings' });
      s += StatCard(
        t,
        1210,
        110,
        'Old route',
        W.SKY_D,
        W.SKY_L,
        [
          ['Modal class interval', B.label[B.modal], tModal, t > tModal && t < tMed],
          ['Median lies in', B.label[B.medianIn[0]], tLies + 0.8, t > tLies && t < tRan],
          ['Estimate of range', `${B.range} minutes`, tEst, t > tEst],
          ['Estimate of mean', '', 1e9],
        ],
        { w: 640 },
      );
      // the blocks: piles over the plank, then one line in order, then piles again
      const u = K.ease.io(K.prog(t, tMed + 0.6, 1.4)) * (1 - K.ease.io(K.prog(t, tRan, 1)));
      s += L.plank(1 - u, 1 - u);
      const line = (r) => [118 + r * 53, 470];
      s += L.blocks(
        (i, j, r) => {
          const a = L.pile(i, j),
            b = line(r);
          return [
            K.lerp(a[0], b[0], u),
            K.lerp(a[1], b[1], u) - Math.sin(Math.PI * u) * 40 * (r % 2),
          ];
        },
        () => 1,
        {
          txt: (i, j, r) => (u > 0.95 && t > tCount + r * 0.08 ? String(r + 1) : ''),
          ring: (i, j, r) => {
            if (i === B.modal && t > tG && t < tMed) return W.GREEN_D;
            if (t > tBet && t < tRan && (r === 9 || r === 10)) return W.GREEN_D;
            return null;
          },
        },
      );
      const brace = (at, r0, r1, txt, col) =>
        g(
          W.fadeIn(t, at) * u,
          `<path d="M ${line(r0)[0] - 26} 520 v 22 H ${line(r1)[0] + 26} v -22" fill="none" stroke="${col}" stroke-width="6"/>` +
            HUD.T((line(r0)[0] + line(r1)[0]) / 2, 600, txt, { size: 42, fill: col }),
        );
      s +=
        brace(t3, 0, 2, '1st class', W.SKY_D) +
        brace(t4, 3, 10, '2nd class: 4th to 11th', W.BRASS_D);
      s += g(
        W.fadeIn(t, tBig),
        `<circle cx="${L.X(16)}" cy="768" r="40" fill="none" stroke="${W.GREEN_D}" stroke-width="7"/>`,
      );
      s += g(
        W.fadeIn(t, tSmall),
        `<circle cx="${L.X(0)}" cy="768" r="40" fill="none" stroke="${W.GREEN_D}" stroke-width="7"/>`,
      );
      const J = (at, y, txt, p = {}) => ink(t, at, 90, y, txt, { j: 1, size: 54, ...p });
      s += J(tMode, 180, 'Mode: the most common value', { out: tMed });
      s += J(tMost, 260, 'Which class has the most mornings?', {
        size: 48,
        fill: W.INK2,
        out: tMed,
      });
      s += J(tG, 350, 'Greatest frequency:', { out: tMed });
      s += J(t8, 350, String(B.freq[B.modal]), { out: tMed, fill: W.GREEN_D }).replace(
        /x="90(\.0)?"/,
        `x="${(110 + HUD.tw('Greatest frequency:', 54)).toFixed(1)}"`,
      );
      s += J(tMed, 180, 'Median: the middle value, in order', { out: tRan });
      s += St.sum(
        t,
        90,
        265,
        [
          [tHalf, `${B.n} ÷ 2`],
          [t10, `= ${B.places[0]}`],
        ],
        { size: 54, out: tRan },
      );
      s += J(tBet, 345, 'halfway between the 10th and the 11th', {
        size: 50,
        fill: W.GREEN_D,
        out: tRan,
      });
      s += J(tBoth, 720, 'Both are in the second class.', { fill: W.BRASS_D, out: tRan });
      s += J(tLies, 800, `The median lies in ${B.label[1]}.`, { fill: W.GREEN_D, out: tRan });
      s += J(tRan, 180, 'Range: how spread out', {});
      s += St.sum(
        t,
        90,
        280,
        [
          [tSub, `${B.high} − ${B.low}`],
          [t16, `= ${B.range} minutes`, W.GREEN_D],
        ],
        { size: 66 },
      );
      s += J(tWhat, 380, 'Estimate: a sensible, close answer', { size: 48, fill: W.BRASS_D });
      s += Board.kid(
        t,
        'nadeen',
        by(t, [
          [0, P('point', 'explaining', -25)],
          [tMed, P('count', 'determined', -25)],
          [tRan, P('point', 'happy', -25)],
        ]),
        { x: 1720, a: 0.4 },
      );
      return s;
    },
  });
})();
