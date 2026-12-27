// Scene 3: all twelve on paper. The stems 0 to 5, a line, the twelve scores in the order they come;
// then every row is put in order, smallest leaf first; then the key.
(() => {
  const W = Work;
  const { P, H, by, g } = St;
  const STEMS = D.kickStems,
    ROWS = D.rows(D.kicks, STEMS);
  // The column of each leaf after the rows are put in order (equal leaves keep their turn).
  const TO = ROWS.map((r) => {
    const idx = r.map((_, i) => i).sort((p, q) => r[p] - r[q] || p - q);
    return r.map((_, i) => idx.indexOf(i));
  });
  const X = 220,
    Y = 190,
    RH = 128;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tStems = S.said('Write the stems'),
        ts = [
          'Zero one two',
          'one two three four',
          'two three four five',
          'three four five',
          'four five',
          'five Draw',
        ].map((p) => S.said(p)),
        tLine = S.said('Draw a line'),
        tHang = S.said('Then hang'),
        say = [
          'Twenty-three Stem',
          'Forty-one Stem',
          'Seven Stem',
          'Thirty-two Stem',
          'Twenty-eight Stem',
          'Fifty-two Stem',
          'Nineteen Stem',
          'Thirty-eight Twenty-six',
          'Twenty-six Thirty-two',
          'Thirty-two again',
          'Forty-four And',
          'twenty-one Count',
        ].map((p) => S.said(p)),
        put = ['leaf three', 'leaf one', 'leaf seven', 'leaf two', 'leaf eight']
          .map((p) => S.said(p))
          .concat([
            S.said('leaf two', S.said('Stem five')),
            S.said('leaf nine'),
            say[7] + 0.6,
            say[8] + 0.45,
            S.said('Yes write'),
            say[10] + 0.6,
            say[11] + 0.6,
          ]),
        tYes = S.said('Yes write'),
        tTwo = S.said('Two players'),
        tCount = S.said('Count the'),
        t12 = S.said('Twelve Nobody'),
        tNob = S.said('Nobody is'),
        tLook = S.said('But look'),
        tList = S.said('Three eight six'),
        tNot = S.said('It is not in'),
        tSo = S.said('So write'),
        tSm = S.said('with the smallest'),
        tOrd = S.said('One three six'),
        tCol = S.said('Put the leaves'),
        tKey = S.said('Last we need'),
        tK = S.said('Two line three'),
        tNow = S.said('Now anyone');
      let s = Board.board(t);
      // which score is the c-th leaf of row r
      const seen = STEMS.map(() => 0);
      const idx = ROWS.map((r) => r.map(() => 0));
      D.kicks.forEach((v, i) => {
        const r = STEMS.indexOf(Math.floor(v / 10));
        idx[r][seen[r]++] = i;
      });
      const u = K.ease.io(K.prog(t, tSm, 1.6));
      const LX = (c) => X + RH + c * RH * 0.86;
      s += g(
        W.fadeIn(t, tLook) * (1 - W.fadeIn(t, tCol - 0.1)),
        `<rect x="${X - 70}" y="${Y + 2 * RH - RH * 0.76}" width="680" height="${RH * 1.02}" rx="20" fill="${t < tSm ? '#FBEAEA' : '#E3F6EF'}"/>`,
      );
      s += StemLeaf({
        x: X,
        y: Y,
        rh: RH,
        stems: STEMS,
        rows: ROWS,
        stem: (r) => W.fadeIn(t, ts[r], 0.25),
        line: K.ease.io(K.prog(t, tLine, 1)),
        leaf: (r, c) => (t >= put[idx[r][c]] + 0.55 ? 1 : 0),
        at: (r, c) => K.lerp(c, TO[r][c], u),
        hot: (r, c) => (t > tYes && t < tCount && r === 3 && ROWS[r][c] === 2 ? W.RED_D : null),
      });
      // the card that is hung now, its stem and its leaf flying to the row
      D.kicks.forEach((v, i) => {
        const a = say[i],
          b = say[i + 1] ?? tCount;
        if (t < a || t > b + 0.3) return;
        const r = STEMS.indexOf(Math.floor(v / 10)),
          c = idx[r].indexOf(i);
        s += g(
          W.fadeIn(t, a, 0.2) * (1 - W.fadeIn(t, b - 0.05, 0.25)),
          Draw.card(1480, 250, 1.8, v),
        );
        const f = K.ease.io(K.prog(t, put[i], 0.55));
        if (t >= put[i] && f < 1)
          s += HUD.T(K.lerp(1540, LX(c), f), K.lerp(296, Y + r * RH, f), String(v % 10), {
            size: RH * 0.62,
            fill: W.SKY_D,
          });
      });
      const cols = W.fadeIn(t, tCol) * (1 - W.fadeIn(t, tKey - 0.1));
      s += g(
        cols,
        [0, 1, 2, 3]
          .map(
            (c) =>
              `<rect x="${LX(c) - 46}" y="${Y - 100}" width="92" height="${RH * 6 + 10}" rx="16" fill="none" stroke="${W.BRASS}" stroke-width="5" stroke-dasharray="14 10"/>`,
          )
          .join(''),
      );
      s += StemLeaf.key(t, tKey, 1170, 480, 'Key: 2 | 3 means 23 kicks', 50);
      const pill = (a, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, 1480, y, txt, a, { tone, size, out });
      s += pill(tStems, tLine - 0.1, 200, 'the stems: the tens', 'brass', 58);
      s += pill(tLine, tHang - 0.1, 200, 'a line', 'sky', 58);
      s += pill(tHang, say[0] - 0.1, 200, 'one score at a time', 'dark', 58);
      s += pill(tYes, tCount - 0.2, 470, '32 again? Write it again!', 'red', 48);
      s += pill(tTwo, tCount - 0.2, 590, '2 players, 2 leaves', 'brass', 50);
      s += pill(tCount, tLook - 0.1, 220, 'count the leaves', 'dark', 58);
      s += pill(t12, tLook - 0.1, 360, '12', 'green', 96);
      s += pill(tNob, tLook - 0.1, 500, 'nobody is missing', 'green', 52);
      s += pill(tList, tSo - 0.1, 220, '3, 8, 6, 1', 'red', 74);
      s += pill(tNot, tSo - 0.1, 360, 'not in order', 'red', 58);
      s += pill(tSo, tCol - 0.1, 220, 'smallest leaf first', 'dark', 58);
      s += pill(tOrd, tCol - 0.1, 360, '1, 3, 6, 8', 'green', 74);
      s += pill(tCol, tKey - 0.1, 220, 'straight columns', 'brass', 58);
      s += pill(tKey, null, 220, 'always write a key', 'dark', 60);
      s += pill(tNow, null, 370, 'now anyone can read it', 'green', 50);
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, H('pencil', 'determined', -20)],
          [tTwo, P('explain', 'happy', -15)],
          [tHang, H('pencil', 'determined', -20)],
          [tCount, P('point', 'happy', -20)],
          [tNot, P('think', 'thinking', -20)],
          [tSo, H('pencil', 'determined', -20)],
          [tNow, P('cheer', 'happy', -15)],
        ]),
        { x: 1720, a: 0.4, h: 270 },
      );
      return s;
    },
  });
})();
