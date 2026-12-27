// Scene 5, the common mistake: a leaf alone means nothing. Six leaves are 5, but they are 15, 25, 25,
// 35, 35 and 35. The mode is 35; nobody got 5.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const STEMS = D.spellStems,
    ROWS = D.rows(D.spell, STEMS);
  const X = 240,
    Y = 260,
    RH = 150;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tTen = S.said('Ten students'),
        tThis = S.said('This is the diagram'),
        tKey = S.said('Three line five'),
        tQ = S.said('What is the mode'),
        tY = S.said('Yassir answers'),
        tFive = S.said('Five I can'),
        tSix = S.said('I can see'),
        tRight = S.said('He is right'),
        tAre = S.said('There are six'),
        tWho = S.said('But who got'),
        tNob = S.said('Nobody'),
        tDiff = S.said('Those leaves'),
        t15 = S.said('One of them'),
        t25 = S.said('Two of them'),
        t35 = S.said('And three of'),
        tSo = S.said('So the score'),
        tMode = S.said('The mode is thirty-five'),
        tAlone = S.said('A leaf without'),
        tAlways = S.said('Always read');
      let s = Board.board(t, { label: t < tTen ? 'A mistake that costs marks' : '' });
      const five = (r, c) => ROWS[r][c] === 5;
      const at = [t15, t25, t35];
      const COL = ['#F6DC98', '#CDE6F7', '#BFE8D8'];
      s += g(
        W.fadeIn(t, tThis - 0.3),
        StemLeaf({
          x: X,
          y: Y,
          rh: RH,
          stems: STEMS,
          rows: ROWS,
          hot: (r, c) => (t > tSix && t < tDiff && five(r, c) ? W.RED_D : null),
          mark: (r, c) => {
            if (!five(r, c)) return null;
            if (t > tSix && t < tDiff) return '#FBEAEA';
            if (t < tDiff) return null;
            if (t > tSo) return r === 2 ? COL[2] : null;
            return t > at[r] ? COL[r] : null;
          },
          hotStem: (r) =>
            t > tDiff && t < tSo && r < 3 && t > at[r]
              ? COL[r]
              : t > tSo && r === 2
                ? COL[2]
                : null,
        }),
      );
      s += StemLeaf.key(t, tKey, 180, 800, 'Key: 3 | 5 means 35 points', 50);
      [15, 25, 35].forEach((v, r) => {
        s += HUD.timedPill(
          t,
          1015,
          Y + r * RH - 24,
          `${v}${r ? `, ${r + 1} times` : ', once'}`,
          at[r],
          { tone: r === 2 && t > tSo ? 'green' : 'brass', size: 48 },
        );
      });
      const pill = (a, out, y, txt, tone, size = 56) =>
        HUD.timedPill(t, 1530, y, txt, a, { tone, size, out });
      s += pill(tTen, tThis - 0.1, 200, '10 students, a spelling test', 'dark', 44);
      s += pill(tQ, tMode - 0.1, 140, 'What is the mode?', 'dark', 60);
      s += HUD.bubble(t, tFive, 'Five!', 1430, 330, 1600, 560, { size: 80, out: tRight - 0.1 });
      s += pill(tAre, tDiff - 0.1, 270, 'yes, six fives', 'brass', 52);
      s += pill(tWho, tDiff - 0.1, 390, 'but who got 5 points?', 'red', 48);
      s += pill(tNob, tDiff - 0.1, 510, 'Nobody!', 'red', 66);
      s += pill(tDiff, tSo - 0.1, 270, 'different hooks', 'dark', 56);
      s += pill(tSo, tMode - 0.1, 270, 'most often: 35', 'green', 58);
      s += pill(tMode, tAlone - 0.1, 200, 'mode = 35, not 5', 'green', 62);
      s += pill(tAlone, null, 170, 'a leaf alone', 'dark', 60);
      s += pill(tAlone + 0.6, null, 285, 'means nothing', 'red', 60);
      s += pill(tAlways, null, 410, 'stem and leaf together', 'green', 50);
      s += Board.kid(
        t,
        'yassir',
        by(t, [
          [0, P('point', 'proud', -20)],
          [tWho, P('think', 'thinking', -20)],
          [tNob, P('stand', 'surprised', -20)],
          [tMode, P('stand', 'happy', -15)],
        ]),
        { x: 1650, a: tY, h: 340 },
      );
      return s;
    },
  });
})();
