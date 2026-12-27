// Scene 5: three of the ten packets hold more than thirty crisps, 30%. Then a diagram with no key: nine
// values and the longest row can still be seen, the mean cannot be found.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const X = 230,
    Y = 280,
    RH = 170;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tC = S.said('Count them'),
        o = [S.said('Thirty-three thirty-five'), S.said('thirty-five and'), S.said('sixty')],
        tCare = S.said('Careful'),
        tSo = S.said('So three'),
        tTen = S.said('Three tenths'),
        tPer = S.said('is thirty per'),
        tNow = S.said('Now look at'),
        tMis = S.said('Something is'),
        tNo = S.said('There is no'),
        t25 = S.said('What does two'),
        m1 = S.said('Maybe twenty-five'),
        m2 = S.said('Maybe two hundred'),
        tCan = S.said('We cannot know'),
        tMean = S.said('So we cannot'),
        tBut = S.said('But we can'),
        tLv = S.said('We can count'),
        t9 = S.said('so we know'),
        tRow = S.said('And we can'),
        tKey = S.said('The key is'),
        tWo = S.said('But without');
      let s = Board.board(t);
      const one = 1 - W.fadeIn(t, tNow - 0.2);
      let a = '';
      D.crisps.forEach((v, i) => {
        const k = K.pop(t, 0.3 + i * 0.08, 0.3);
        const j = D.over.indexOf(v);
        const hot = j > -1 && t > o[j];
        const care = v === 30 && t > tCare && t < tSo;
        a += Draw.bag(
          210 + (i % 5) * 235,
          300 + Math.floor(i / 5) * 360,
          (hot ? 0.54 : 0.5) * k,
          v,
          { small: true, fill: hot ? '#5FC79B' : care ? '#F08D7E' : '#E9DFC8' },
        );
      });
      const pill = (at, out, x, y, txt, tone, size = 54) =>
        HUD.timedPill(t, x, y, txt, at, { tone, size, out });
      a += pill(0.6, null, 1560, 130, 'More than 30?', 'dark', 64);
      a += pill(tCare, tSo - 0.1, 1560, 280, '30 is not more than 30', 'red', 46);
      a += pill(tSo, null, 1560, 290, '3 out of 10', 'brass', 64);
      a += St.frac(t, tTen, 1410, 490, 3, 10, { size: 96 });
      a += pill(tPer, null, 1620, 460, '= 30%', 'green', 84);
      s += g(one, a);
      // the diagram with no key
      const mark = (r, c) => {
        if (t > t25 && t < tMean && r === 1 && c === 1) return '#F6DC98';
        if (t > tLv && t < tRow) return '#DCEBF7';
        return t > tRow && r === 1 ? '#BFE8D8' : null;
      };
      const hotStem = (r) => (t > t25 && t < tMean && r === 1 ? '#F6DC98' : null);
      let b = StemLeaf({ x: X, y: Y, rh: RH, stems: D.lostStems, rows: D.lost, mark, hotStem });
      if (t > tLv && t < tRow) {
        let n = 0;
        D.lost.forEach((row, r) =>
          row.forEach((_, c) => {
            n += 1;
            const at = tLv + 0.2 + n * 0.16;
            b += g(
              W.fadeIn(t, at, 0.15),
              HUD.T(X + RH + c * RH * 0.86 + 58, Y + r * RH - 82, String(n), {
                size: 34,
                fam: 'Inter',
                fill: W.INK2,
              }),
            );
          }),
        );
      }
      const wob = t > tNo && t < t25 ? 6 * Math.sin((t - tNo) * 9) : 0;
      b += g(
        W.fadeIn(t, tMis),
        `<g transform="translate(${wob.toFixed(1)} 0)"><rect x="170" y="760" width="560" height="120" rx="20" fill="#FDF3F2" stroke="${W.RED_D}" stroke-width="6" stroke-dasharray="18 14"/>${HUD.T(450, 842, t > tNo ? 'no key!' : '?', { size: 66, fill: W.RED_D })}</g>`,
      );
      b += pill(t25, tMean - 0.1, 1430, 150, '2 | 5  means … ?', 'dark', 64);
      b += pill(m1, tMean - 0.1, 1430, 300, '25 ?', 'brass', 66);
      b += pill(m2, tMean - 0.1, 1430, 430, '250 ?', 'brass', 66);
      b += pill(tCan, tMean - 0.1, 1430, 570, 'we cannot know', 'red', 58);
      b += pill(tMean, tKey - 0.1, 1430, 150, 'the mean: we cannot find it', 'red', 52);
      b += pill(tBut, tLv - 0.1, 1430, 300, 'but we can say something', 'brass', 52);
      b += pill(tLv, t9 - 0.1, 1430, 300, 'count the leaves', 'sky', 58);
      b += pill(t9, tKey - 0.1, 1430, 300, '9 values', 'green', 66);
      b += pill(tRow, tKey - 0.1, 1430, 440, 'the longest row: stem 2', 'green', 56);
      b += pill(tKey, null, 1430, 200, 'a small key', 'brass', 66);
      b += pill(tWo, null, 1430, 350, 'no key, no meaning', 'red', 66);
      s += g(W.fadeIn(t, tNow), b);
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, P('point', 'thinking', -20)],
          [tPer, P('cheer', 'happy', -15)],
          [tNow, P('think', 'puzzled', -15)],
          [tNo, P('shrug', 'surprised', 0)],
          [tBut, P('point', 'happy', -20)],
          [tKey, P('stand', 'explaining', -15)],
        ]),
        { x: 1700, a: 0.4, h: 260 },
      );
      return s;
    },
  });
})();
