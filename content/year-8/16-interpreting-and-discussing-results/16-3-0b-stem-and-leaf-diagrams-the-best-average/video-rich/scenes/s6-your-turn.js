// Scene 6, your turn [4 marks]: the heights of eight players. (A) the shortest is 138 cm; (B) the mean is
// 1184 / 8 = 148 cm; (C) four of eight are taller than 150 cm, 50%.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const STEMS = D.tallStems,
    ROWS = D.rows(D.tall, STEMS);
  const X = 240,
    Y = 350,
    RH = 150;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tHe = S.said('Here are the'),
        tKey = S.said('Fourteen line three'),
        tTwo = S.said('So now the'),
        q = ['Part A', 'Part B', 'Part C'].map((p) => S.said(p)),
        tTot = S.said('The total is'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready'),
        r = ['Part A', 'Part B', 'Part C'].map((p) => S.said(p, tReady)),
        tSt = S.said('The first stem', tReady),
        tLf = S.said('and its leaf', tReady),
        a1 = S.said('One hundred and thirty-eight', tReady),
        tN8 = S.said('Not eight', tReady),
        tDiv = S.said('One thousand', tReady),
        t148 = S.said('is one hundred and forty-eight', tReady),
        a2 = S.said('So the mean', tReady),
        t15 = S.said('The row with', tReady),
        t4 = S.said('Four out of', tReady),
        a3 = S.said('That is fifty', tReady);
      let s = Board.board(t);
      s += HUD.timedPill(t, 960, 200, 'Your turn', 0.6, { tone: 'dark', size: 90, out: tHe - 0.1 });
      const mark = (rr, c) => {
        if (t < tReady) return rr === 1 && c === 1 && t > tKey && t < tTwo ? '#F6DC98' : null;
        if (t < r[1]) return rr === 0 && t > tLf ? '#F6DC98' : null;
        if (t < r[2]) return t > tDiv ? '#DCEBF7' : null;
        return rr === 2 && t > t15 ? '#BFE8D8' : null;
      };
      const hotStem = (rr) => {
        if (t < tReady)
          return t > tTwo && t < q[0]
            ? '#F6DC98'
            : rr === 1 && t > tKey && t < tTwo
              ? '#F6DC98'
              : null;
        return rr === 0 && t > tSt && t < r[1] ? '#F6DC98' : null;
      };
      s += g(
        W.fadeIn(t, tHe),
        HUD.T(560, 130, 'Heights of 8 players', { size: 58 }) +
          HUD.T(560, 192, 'in centimetres', { size: 40, fam: 'Inter', weight: 500, fill: W.INK2 }) +
          StemLeaf({ x: X, y: Y, rh: RH, stems: STEMS, rows: ROWS, mark, hotStem }),
      );
      s += StemLeaf.key(t, tHe + 1, 130, 800, 'Key: 14 | 3 means 143 cm', 52);
      s += HUD.timedPill(t, 860, 250, 'two digits', tTwo, {
        tone: 'brass',
        size: 44,
        out: q[0] - 0.1,
      });
      const TXT = [
        'How tall is the shortest player?',
        'Find the mean height.',
        'What percentage are taller',
      ];
      const MARKS = ['[1]', '[2]', '[1]'];
      const SUB = ['', 'The total is 1184 cm.', 'than 150 cm?'];
      const ANS = ['138 cm', 'mean = 148 cm', '50%'],
        AT = [a1, a2, a3];
      TXT.forEach((x, i) => {
        const y = 56 + i * 290,
          on = t > r[i] && t < (r[i + 1] ?? 999);
        s += g(
          W.fadeIn(t, q[i]),
          `<rect x="1070" y="${y}" width="780" height="272" rx="24" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS_D : W.LINE}" stroke-width="5"/>` +
            HUD.T(1122, y + 76, 'ABC'[i], { size: 62, fill: W.BRASS_D }) +
            HUD.T(1826, y + 250, MARKS[i], {
              size: 34,
              fam: 'Inter',
              weight: 500,
              fill: W.INK2,
              anchor: 'end',
            }) +
            HUD.T(1170, y + 70, x, { size: 40, fam: 'Inter', weight: 500, anchor: 'start' }) +
            (SUB[i]
              ? g(
                  i === 1 ? W.fadeIn(t, tTot) : 1,
                  HUD.T(1170, y + 124, SUB[i], {
                    size: 40,
                    fam: 'Inter',
                    weight: 500,
                    anchor: 'start',
                  }),
                )
              : '') +
            HUD.timedPill(t, 1430, y + 196, ANS[i], AT[i], { tone: 'green', size: 58 }),
        );
      });
      const way = (i, at, out, txt) =>
        HUD.timedPill(t, 1430, 56 + i * 290 + 196, txt, at, { tone: 'sky', size: 52, out });
      s += way(0, tSt, a1 - 0.1, '13 | 8');
      s += way(1, tDiv, t148 - 0.1, '1184 ÷ 8');
      s += way(1, t148, a2 - 0.1, '1184 ÷ 8 = 148');
      s += way(2, t15, t4 - 0.1, '4 players');
      s += way(2, t4, a3 - 0.1, '4 out of 8 = a half');
      s += HUD.timedPill(t, 700, 270, 'not 8 cm!', tN8, { tone: 'red', size: 50, out: r[1] - 0.1 });
      s += `<g transform="translate(915 300) scale(0.6)">${HUD.pauseCard(t, tPause + 0.5, tReady - tPause - 1.1, 0, 0)}</g>`;
      s += Board.kid(t, 'yassir', by(t, [[0, P('wave', 'happy', 0)]]), {
        x: 960,
        a: 0.4,
        out: tHe - 0.1,
        h: 480,
      });
      return s;
    },
  });
})();
