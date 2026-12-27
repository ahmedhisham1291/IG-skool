// Scene 4: read it. Mode 32; median half way between the 6th (28) and the 7th (32) score, 30; range
// 52 - 7 = 45; six players did more than thirty.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const STEMS = D.kickStems,
    ROWS = D.rows(D.inOrder, STEMS);
  const X = 220,
    Y = 190,
    RH = 128;
  // The place of the c-th leaf of row r in the whole ordered list, from 1.
  const place = (r, c) => ROWS.slice(0, r).reduce((a, q) => a + q.length, 0) + c + 1;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const q1 = S.said('Which score came'),
        tMode = S.said('This is the mode'),
        tSame = S.said('Look for the same'),
        t33 = S.said('Stem three has'),
        m1 = S.said('So the mode'),
        q2 = S.said('What is the median'),
        tMid = S.said('That is the middle'),
        tTw = S.said('There are twelve'),
        t67 = S.said('The sixth and'),
        cnt = [
          'Seven Nineteen',
          'Nineteen',
          'Twenty-one',
          'Twenty-three',
          'Twenty-six',
          'Twenty-eight That',
        ].map((p) => S.said(p, t67)),
        tSix = S.said('That is six'),
        tNext = S.said('The next one'),
        tHalf = S.said('Half way'),
        m2 = S.said('So the median'),
        q3 = S.said('What is the range'),
        tL = S.said('The largest'),
        t52 = S.said('The last leaf'),
        t7 = S.said('The first leaf'),
        m3 = S.said('Fifty-two take'),
        t45 = S.said('is forty-five'),
        q4 = S.said('How many players'),
        ov = [
          S.said('Thirty-two thirty-two', q4),
          S.said('thirty-two thirty-eight', q4),
          S.said('thirty-eight forty-one', q4),
          S.said('forty-one', q4),
          S.said('forty-four', q4),
          S.said('fifty-two Six', q4),
        ],
        m4 = S.said('Six players');
      const e1 = q2 - 0.8,
        e2 = q3 - 0.8,
        e3 = q4 - 0.8;
      let s = Board.board(t);
      const mark = (r, c) => {
        const n = place(r, c);
        if (t < e1) return t > t33 && r === 3 && c < 2 ? '#F6DC98' : null;
        if (t < e2) {
          if (t > tNext && n === 7) return '#F6DC98';
          if (n <= 6 && t > cnt[n - 1]) return n === 6 && t > tSix ? '#F6DC98' : '#DCEBF7';
          return null;
        }
        if (t < e3) return (t > t52 && n === 12) || (t > t7 && n === 1) ? '#F6DC98' : null;
        return n >= 7 && t > ov[n - 7] ? '#BFE8D8' : null;
      };
      const stemHot = (r) => {
        const c = '#F6DC98';
        if (t < e1) return t > t33 && r === 3 ? c : null;
        if (t < e2) return (t > tSix && r === 2) || (t > tNext && r === 3) ? c : null;
        if (t < e3) return (t > t52 && r === 5) || (t > t7 && r === 0) ? c : null;
        return null;
      };
      s += StemLeaf({ x: X, y: Y, rh: RH, stems: STEMS, rows: ROWS, mark, hotStem: stemHot });
      // the count under each leaf while finding the middle
      if (t > cnt[0] && t < e2)
        ROWS.forEach((row, r) =>
          row.forEach((_, c) => {
            const n = place(r, c),
              a = n <= 6 ? cnt[n - 1] : n === 7 ? tNext : null;
            if (a)
              s += g(
                W.fadeIn(t, a, 0.2) * (1 - W.fadeIn(t, e2 - 0.1)),
                HUD.T(X + RH + c * RH * 0.86 + 44, Y + r * RH - 62, String(n), {
                  size: 28,
                  fam: 'Inter',
                  fill: W.INK2,
                }),
              );
          }),
        );
      s += StemLeaf.key(t, -1, 660, 850, 'Key: 2 | 3 means 23 kicks', 40);
      const PX = 1490;
      const pill = (a, out, y, txt, tone, size = 52) =>
        HUD.timedPill(t, PX, y, txt, a, { tone, size, out });
      s += pill(q1, e1, 130, '1. The mode', 'dark', 64);
      s += pill(tMode, tSame - 0.1, 260, 'it came most often', 'brass');
      s += pill(tSame, t33 - 0.1, 260, 'the same leaves in one row', 'brass', 46);
      s += pill(t33, e1, 260, '3 | 2 2', 'sky', 66);
      s += pill(m1, e1, 400, 'mode = 32', 'green', 72);
      s += pill(q2, e2, 130, '2. The median', 'dark', 64);
      s += pill(tMid, tTw - 0.1, 260, 'the middle value', 'brass');
      s += pill(tTw, tHalf - 0.1, 260, '12 scores: two in the middle', 'brass', 44);
      s += pill(t67, tHalf - 0.1, 370, 'the 6th and the 7th', 'sky');
      s += pill(tSix, e2, 490, '6th: 28', 'sky', 58);
      s += pill(tNext, e2, 605, '7th: 32', 'sky', 58);
      s += pill(tHalf, e2, 260, '(28 + 32) ÷ 2 = 30', 'brass', 56);
      s += pill(m2, e2, 375, 'median = 30', 'green', 64);
      s += pill(q3, e3, 130, '3. The range', 'dark', 64);
      s += pill(tL, t52 - 0.1, 260, 'largest − smallest', 'brass');
      s += pill(t52, e3, 260, 'largest: 52', 'sky', 56);
      s += pill(t7, e3, 375, 'smallest: 7', 'sky', 56);
      s += pill(m3, t45 - 0.1, 500, '52 − 7', 'green', 66);
      s += pill(t45, e3, 500, '52 − 7 = 45', 'green', 66);
      s += pill(q4, null, 130, '4. More than 30?', 'dark', 60);
      s += pill(m4, null, 280, '6 players', 'green', 78);
      s += Board.kid(
        t,
        'yassir',
        by(t, [
          [0, P('think', 'thinking', -20)],
          [m1, P('cheer', 'happy', -15)],
          [q2, P('point', 'happy', -20)],
          [m2, P('stand', 'happy', -15)],
          [q3, P('think', 'thinking', -20)],
          [m3, P('point', 'happy', -20)],
          [m4, P('cheer', 'happy', -15)],
        ]),
        { x: 1700, a: 0.4, h: 260 },
      );
      return s;
    },
  });
})();
