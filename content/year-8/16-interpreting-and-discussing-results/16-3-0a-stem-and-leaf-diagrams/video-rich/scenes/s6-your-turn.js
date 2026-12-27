// Scene 6, your turn [4 marks]: fourteen typing times. (A) mode 63 s; (B) median half way between 59 and
// 61, 60 s; (C) range 74 - 41 = 33 s; (D) seven students took more than 60 s.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const STEMS = D.typingStems,
    ROWS = D.rows(D.typing, STEMS);
  const X = 200,
    Y = 330,
    RH = 140;
  const place = (r, c) => ROWS.slice(0, r).reduce((a, q) => a + q.length, 0) + c + 1;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tKey = S.said('The key says'),
        q = ['Part A', 'Part B', 'Part C', 'Part D'].map((p) => S.said(p)),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready'),
        r = ['Part A', 'Part B', 'Part C', 'Part D'].map((p) => S.said(p, tReady)),
        t3 = S.said('the leaf three', tReady),
        a1 = S.said('The mode is', tReady),
        t78 = S.said('so we need', tReady),
        t59 = S.said('Fifty-nine', tReady),
        t61 = S.said('and sixty-one', tReady),
        a2 = S.said('Half way', tReady),
        t74 = S.said('Seventy-four take', tReady),
        t41 = S.said('forty-one is', tReady),
        a3 = S.said('is thirty-three', tReady),
        c1 = S.said('Sixty-one three', tReady),
        c2 = S.said('three sixty-threes', tReady),
        c3 = ['seventy seventy-two', 'seventy-two', 'seventy-four Seven'].map((p) => S.said(p, c2)),
        a4 = S.said('Seven students', tReady),
        tUnit = S.said("Don't forget", tReady);
      let s = Board.board(t);
      s += HUD.timedPill(t, 960, 200, 'Your turn', 0.8, { tone: 'dark', size: 90, out: 2 });
      const mark = (rr, c) => {
        const n = place(rr, c),
          v = ROWS[rr][c];
        if (t < r[0]) return null;
        if (t < r[1]) return t > t3 && rr === 2 && v === 3 ? '#F6DC98' : null;
        if (t < r[2])
          return (n === 7 && t > t59) || (n === 8 && t > t61)
            ? '#F6DC98'
            : n < 7 && t > t78
              ? '#E8EEF5'
              : n > 8 && t > t78
                ? '#E8EEF5'
                : null;
        if (t < r[3]) return (n === 14 && t > t74) || (n === 1 && t > t41) ? '#F6DC98' : null;
        const at = n === 8 ? c1 : n < 12 && n > 8 ? c2 : n >= 12 ? c3[n - 12] : null;
        return at && t > at ? '#BFE8D8' : null;
      };
      s += g(
        W.fadeIn(t, 2.2),
        HUD.T(560, 120, 'Time to type a message', { size: 56 }) +
          HUD.T(560, 180, 'in seconds', { size: 40, fam: 'Inter', weight: 500, fill: W.INK2 }) +
          StemLeaf({ x: X, y: Y, rh: RH, stems: STEMS, rows: ROWS, mark }),
      );
      s += StemLeaf.key(t, tKey, 130, 830, 'Key: 4 | 1 means 41 seconds', 50);
      const TXT = [
        'Find the mode.',
        'Find the median.',
        'Find the range.',
        'How many took more than 60 s?',
      ];
      const ANS = ['63 seconds', '60 seconds', '74 − 41 = 33 seconds', '7 students'],
        AT = [a1, a2, a3, a4];
      TXT.forEach((x, i) => {
        const y = 60 + i * 216,
          on = t > r[i] && t < (r[i + 1] ?? 99);
        s += g(
          W.fadeIn(t, q[i]),
          `<rect x="1080" y="${y}" width="770" height="196" rx="24" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS_D : W.LINE}" stroke-width="5"/>` +
            HUD.T(1132, y + 74, 'ABCD'[i], { size: 62, fill: W.BRASS_D }) +
            HUD.T(1826, y + 62, '[1]', {
              size: 34,
              fam: 'Inter',
              weight: 500,
              fill: W.INK2,
              anchor: 'end',
            }) +
            HUD.T(1180, y + 70, x, { size: 36, fam: 'Inter', weight: 500, anchor: 'start' }) +
            HUD.timedPill(t, 1465, y + 140, ANS[i], AT[i], { tone: 'green', size: 50 }),
        );
      });
      s += HUD.timedPill(t, 1465, 60 + 216 + 140, '7th: 59   8th: 61', t59, {
        tone: 'sky',
        size: 46,
        out: a2 - 0.1,
      });
      s += HUD.timedPill(t, 850, 236, 'write the unit: seconds', tUnit, { tone: 'red', size: 40 });
      s += `<g transform="translate(915 640) scale(0.6)">${HUD.pauseCard(t, tPause + 0.5, tReady - tPause - 1.1, 0, 0)}</g>`;
      s += Board.kid(t, 'talia', by(t, [[0, P('wave', 'happy', 0)]]), {
        x: 960,
        a: 0.6,
        out: 2,
        h: 480,
      });
      return s;
    },
  });
})();
