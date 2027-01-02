// Scene 5, the question to ask before drawing: can the same thing come again? Juices: yes, three
// branches and then three. Cards: no, four branches and then only three.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { eq, group, vis, tile } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tCan = S.said('Can the same'),
        tStand = S.said('The juice stand'),
        names = [S.said('Mango,', tStand), S.said('guava', tStand), S.said('lemon', tStand)],
        tPick = S.said('Ahmed closes'),
        tTom = S.said('Tomorrow'),
        tAg = S.said('Can mango'),
        tYes = S.said('Yes.'),
        tDiv = S.said('So every path'),
        tThen = S.said('and then three again'),
        t33 = S.said('Three times three'),
        tQ = S.said('What is the probability of lemon'),
        tMean = S.said('At least once means'),
        hit = {
          ML: S.said('Mango, lemon', tMean),
          GL: S.said('Guava, lemon', tMean),
          LM: S.said('Lemon, mango', tMean),
          // each from the end of the path before it: "Mango, lemon. Guava, lemon." also holds these words
          LG: S.said('Lemon, guava', S.end('Lemon, mango', tMean)),
          LL: S.said('lemon, lemon', S.said('And lemon', tMean)),
        },
        t5 = S.said('Five paths'),
        t59 = S.said('Five ninths'),
        tC = S.said('Now Noha has'),
        cs = [S.said('Two,', tC), S.said('three,', tC), S.said('five', tC), S.said('nine', tC)],
        tTake = S.said('She takes one'),
        tFive = S.said('Say she takes'),
        tCan5 = S.said('Can the five'),
        tNo = S.said('No.', tCan5),
        tFour = S.said('So first there'),
        tOnly = S.said('Then only three'),
        t43 = S.said('Four times three'),
        tSame = S.said('Same kind');
      let s = Board.board(t, { label: 'Before you draw' });
      s += HUD.timedPill(t, 960, 125, 'Can the same thing come again?', tCan, {
        tone: 'brass',
        size: 58,
      });
      if (t < tC) {
        // the three juices, then the tree
        const k = vis(t, tStand, tDiv - 0.1);
        const word = [
          ['mango', Club.JUICE.M],
          ['guava', Club.JUICE.G],
          ['lemon', Club.JUICE.L],
        ];
        const pick = t > tPick + 1.3 ? 0 : -1;
        s += group(
          k,
          word
            .map(([w, col], i) =>
              group(
                vis(t, names[i]),
                (pick === i
                  ? `<rect x="${720 + i * 330}" y="300" width="260" height="440" rx="28" fill="#FBF1D9" stroke="${W.BRASS_D}" stroke-width="6"/>`
                  : '') +
                  Club.juice(850 + i * 330, 620, 230, col) +
                  HUD.T(850 + i * 330, 710, w, { size: 62 }),
              ),
            )
            .join(''),
        );
        s += ink(t, tTom, 1180, 840, 'Tomorrow: choose again.', {
          ...J(60, W.SKY_D),
          anchor: 'middle',
          out: tDiv - 0.1,
        });
        s += Board.kid(
          t,
          'ahmed',
          by(t, [
            [0, { ...P('point', 'happy', 25), blink: 1 }],
            [tTom, P('think', 'thinking', 25)],
            [tYes, P('thumbsUp', 'happy', 25)],
          ]),
          { x: 440, y: 900, h: 440, a: tPick, out: tDiv - 0.1 },
        );
        s += HUD.timedPill(t, 1560, 125, 'Yes', tYes, { tone: 'green', size: 58 });
        const key = (p) => p.join('');
        s +=
          Tree.draw(t < tDiv ? -1 : t, {
            paths: D.juice,
            x0: 110,
            xs: [330, 600],
            y: 226,
            gap: 82,
            r: 34,
            size: 42,
            fill: (v) => Club.JUICE[v],
            at: (lv) => (lv ? tThen : tDiv + 0.3),
            lit: (p) => (hit[key(p)] && t > hit[key(p)] ? W.GREEN_D : null),
            out: {
              x: 720,
              w: 290,
              size: 42,
              text: (p) => p.map((v) => ({ M: 'mango', G: 'guava', L: 'lemon' })[v]).join(', '),
              at: (p, i) => t33 + i * 0.1,
            },
          }).replace(/^/, t < tDiv ? '<g display="none">' : '<g>') + '</g>';
        const X = 1130;
        s += ink(t, t33, X, 300, '3 × 3 = 9 outcomes', { ...J(68), ans: S.said('is nine', t33) });
        s += ink(t, tQ, X, 440, 'P(lemon at least once)', J(64, W.SKY_D));
        s += ink(t, tMean, X, 520, 'one time, or two times', { size: 48 });
        s += eq(t, t5, X, 670, ['=', ['5', '9']], { size: 104, fill: t > t59 ? W.GREEN_D : W.INK });
        return s;
      }
      // the four cards
      const mv = K.ease.io(K.prog(t, tFive + 0.4, 0.8));
      const small = K.ease.io(K.prog(t, tFour - 0.3, 0.7));
      ['2', '3', '5', '9'].forEach((n, i) => {
        const five = n === '5';
        const x = K.lerp(790 + i * 220, 1230 + i * 150, small),
          y = K.lerp(420, 300, small) + (five ? mv * K.lerp(300, 170, small) : 0);
        const sz = K.lerp(170, 116, small);
        s += group(
          vis(t, cs[i]),
          tile(x, y, sz, sz * 1.3, n, {
            size: sz * 0.72,
            fill: five && mv > 0 ? '#F3DF83' : '#FBF1D9',
            ring: five && mv > 0 ? W.BRASS_D : null,
          }),
        );
      });
      s += ink(t, tTake, 1120, 620, 'take one, keep it, take another', {
        size: 50,
        anchor: 'middle',
        out: tFive,
      });
      s += ink(t, tFive + 0.5, 1120, 880, 'in her hand', {
        size: 50,
        anchor: 'middle',
        fill: W.BRASS_D,
        out: tFour - 0.2,
      });
      s += HUD.timedPill(t, 1560, 125, 'No', tNo, { tone: 'red', size: 58 });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('stand', 'happy', 25)],
          [tTake, P('present', 'happy', 25)],
          [tCan5, P('think', 'thinking', 25)],
        ]),
        { x: 400, y: 900, h: 440, a: tC + 0.2, out: tFour - 0.1 },
      );
      if (t > tFour - 0.1)
        s += Tree.draw(t, {
          paths: D.cards,
          x0: 110,
          xs: [360, 680],
          y: 208,
          gap: 62,
          r: 27,
          size: 38,
          fill: () => '#FBF1D9',
          at: (lv) => (lv ? tOnly : tFour + 0.2),
          lit: (p) => (p[0] === '5' && t < t43 ? W.BRASS_D : null),
          out: {
            x: 790,
            w: 150,
            size: 42,
            text: (p) => p.join(', '),
            at: (p, i) => t43 + i * 0.07,
          },
        });
      const X = 1130;
      s += ink(t, t43, X, 690, '4 × 3 = 12 outcomes', {
        ...J(68, W.GREEN_D),
        ans: S.said('is twelve', t43),
      });
      s += ink(t, tSame, X, 800, 'same kind of tree,', { size: 50 });
      s += ink(t, tSame + 1, X, 865, 'one branch fewer', { size: 50 });
      return s;
    },
  });
})();
