// Scene 7, exam practice: two-digit shirt numbers from four stickers, and a lock whose digits can
// come again. Four parts, a 5-second pause, then the answers from a list in order.
(() => {
  const W = Work;
  const { ink } = St;
  const { eq, group, vis, tile } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const shirt = (x, y, k, a, b) =>
    `<g transform="translate(${x},${y}) scale(${k})"><path d="M -110 -150 L -60 -175 Q 0 -140 60 -175 L 110 -150 L 185 -70 L 130 -20 L 110 -40 V 170 H -110 V -40 L -130 -20 L -185 -70 Z" fill="#93D1B0" stroke="${Kit.OUT}" stroke-width="7" stroke-linejoin="round"/>${tile(-46, 20, 84, 110, a, { size: 84, fill: '#FBF1D9' })}${tile(46, 20, 84, 110, b, { size: 84, fill: '#FBF1D9' })}</g>`;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tTeam = S.said('A team has'),
        tOne = S.said('One,', tTeam),
        st = [tOne, S.said('four,', tOne), S.said('seven', tTeam), S.said('eight', tTeam + 2)],
        tCoach = S.said('The coach takes'),
        tPut = S.said('and puts them'),
        qA = S.said('Part A'),
        qB = S.said('Part B'),
        qC = S.said('Part C'),
        qD = S.said('Part D'),
        tPause = S.said('work it out') + 0.9,
        tR = S.said('Ready'),
        aA = S.said('Part A', tR),
        aB = S.said('Part B', tR),
        aC = S.said('Part C', tR),
        aD = S.said('Part D', tR),
        say = [
          'Fourteen, seventeen, eighteen',
          'Forty-one, forty-seven, forty-eight',
          'Seventy-one, seventy-four, seventy-eight',
          'Eighty-one, eighty-four, eighty-seven',
        ].map((p) => p.split(', ')),
        at = say.map((row) =>
          row.map((w, i) => (i ? S.said(w, S.said(row[0], aA)) : S.said(w, aA))),
        ),
        t12 = S.said('Twelve numbers'),
        evens = {
          14: 'Fourteen',
          18: 'eighteen',
          48: 'forty-eight',
          74: 'seventy-four',
          78: 'seventy-eight',
          84: 'eighty-four',
        },
        e1 = S.said('Fourteen', aB),
        b6 = S.said('Six out', aB),
        bh = S.said('is a half', aB),
        big = {
          81: S.said('Eighty-one', aC),
          84: S.said('eighty-four', aC),
          87: S.said('eighty-seven', aC),
        },
        c3 = S.said('Three out', aC),
        c4 = S.said('one quarter', aC),
        dAg = S.said('a digit can', aD),
        d2 = S.said('So two', aD),
        d8 = S.said('Eight codes', aD);
      let s = Board.board(t, { label: 'Exam practice' });
      const go = at[0][0] - 0.7;
      // the question: stickers, a shirt, a lock
      ['1', '4', '7', '8'].forEach((n, i) => {
        s += group(
          vis(t, st[i], go),
          tile(190 + i * 170, 250, 140, 170, n, {
            size: 116,
            fill: '#FBF1D9',
            ring: t > tCoach && t < qA && (i === 1 || i === 2) ? W.BRASS_D : null,
          }),
        );
      });
      s += ink(t, tCoach, 445, 380, 'take 2, one after the other', {
        size: 42,
        anchor: 'middle',
        out: go,
      });
      s += group(vis(t, tPut, qD - 0.1), shirt(445, 652, 1.32, '4', '7'));
      s += group(vis(t, qD, go), Club.lock(445, 830, 0.6, ['5', '6', '5']));
      s += group(
        vis(t, aD),
        Club.lock(
          510,
          815,
          0.34,
          ['5', '5', '6'].map((_, i) => ['5', '6'][Math.floor((t - aD) * 2 + i * 0.7) % 2]),
        ),
      );
      // the answers: one row for each first sticker
      ['1', '4', '7', '8'].forEach((d, j) => {
        const y = 200 + j * 128;
        s += group(
          vis(t, at[j][0] - 0.3),
          tile(150, y, 92, 108, d, { size: 76, fill: '#FBF1D9' }) +
            `<path d="M 215 ${y} h 44 m -15 -14 l 15 14 l -15 14" stroke="${W.BRASS_D}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
        );
        D.shirts
          .filter((p) => p[0] === d)
          .forEach((p, i) => {
            const n = D.num(p);
            const ev = t > aB && t < aC && evens[n] && t > S.said(evens[n], e1);
            const bg = t > aC && t < aD && big[n] && t > big[n];
            s += group(
              vis(t, at[j][i], null, 0.25),
              tile(370 + i * 200, y, 170, 108, n, {
                size: 78,
                fill: ev ? '#CDEBDD' : bg ? '#CFE3F6' : '#FFFFFF',
                ring: ev ? W.GREEN_D : bg ? W.SKY_D : null,
              }),
            );
          });
      });
      const X = 1010;
      const part = (y, a, l, txt) =>
        ink(t, a, X, y, l, J(52, W.BRASS_D)) + ink(t, a, X + 80, y, txt, { size: 42 });
      s += part(150, qA, '(a)', 'List all the numbers.');
      s += ink(t, t12, X + 80, 232, '12 numbers', J(62, W.GREEN_D));
      s += part(345, qB, '(b)', 'P(the number is even)');
      s += eq(t, b6, X + 80, 435, ['=', ['6', '12']], { size: 76 });
      s += eq(t, bh, X + 310, 435, ['=', ['1', '2']], { size: 76, fill: W.GREEN_D });
      s += part(565, qC, '(c)', 'P(the number is more than 80)');
      s += eq(t, c3, X + 80, 655, ['=', ['3', '12']], { size: 76 });
      s += eq(t, c4, X + 310, 655, ['=', ['1', '4']], { size: 76, fill: W.GREEN_D });
      s += part(780, qD, '(d)', '3 wheels of 5 or 6: how many codes?');
      s += ink(t, dAg, X + 80, 850, 'a digit can come again', { size: 42, fill: W.SKY_D, out: d2 });
      s += ink(t, d2, X + 80, 865, '2 × 2 × 2', J(66));
      s += ink(t, d8, X + 390, 865, '=  8 codes', J(66, W.GREEN_D));
      // small, under the stickers: nothing of the question is hidden during the pause
      s += `<g transform="translate(445 528) scale(0.64)">${HUD.pauseCard(t, tPause, 5, 0, 0)}</g>`;
      return s;
    },
  });
})();
