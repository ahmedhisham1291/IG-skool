// Scene 3, the long way: the classes, why they are equal, the tally (one line is one block), then
// all twenty numbers one at a time; the fifth line crosses the other four; 5, 9, 4, 2, total 20.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, H, ink, g, sum } = St;
  const WORDS =
    'Three Seven Twelve Six One Nine Five Seventeen Eight Two Eleven Six Thirteen Four Eight Ten Seven Zero Fifteen five'.split(
      ' ',
    );
  const NAMES = ['zero to four', 'five to nine', 'ten to fourteen', 'fifteen to nineteen'];
  const TX = 740,
    TY = 110,
    HEAD = 84,
    RH = 142,
    CW = [280, 510, 290];
  // Tally lines: groups of five, the fifth across the other four.
  function tally(x, y, n) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const r = i % 5,
        gx = x + Math.floor(i / 5) * 230;
      s +=
        r < 4
          ? `<path d="M ${gx + r * 40} ${y - 44} l ${r % 2 ? 3 : -2} 88" stroke="${W.INK}" stroke-width="10" stroke-linecap="round"/>`
          : `<path d="M ${gx - 26} ${y + 34} L ${gx + 146} ${y - 34}" stroke="${W.BRASS_D}" stroke-width="11" stroke-linecap="round"/>`;
    }
    return s;
  }
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tWrite = S.said('write the classes'),
        tc = NAMES.map((n) => S.said(n, tWrite)),
        tEach = S.said('Each class holds'),
        tEq = S.said('We say the class'),
        tWide = S.said('A wider box'),
        tFair = S.said('That is not fair'),
        tTal = S.said('we make a tally'),
        tLine = S.said('one small line'),
        tOne = S.said('One line is one block'),
        tGo = S.said('Go down'),
        tFifth = S.said('That is the fifth'),
        tCross = S.said('The fifth line goes'),
        tBundle = S.said('It makes a bundle'),
        tCare = S.said('Careful'),
        tStop = S.said('stops at nine'),
        tSoTen = S.said('So ten goes'),
        tHad = S.said('That is Hadeer'),
        tHello = S.said('Hello Eslam'),
        tCount = S.said('Now count the lines'),
        tThese = S.said('These are the frequencies'),
        tSum = S.said('Five plus nine');
      // when each number is read, and when its line goes into its class
      const tv = [],
        tl = [];
      let from = tGo + 0.5;
      D.pencils.forEach((_, i) => {
        const n = NAMES[D.classOf[i]];
        const after = i === 0 ? 'that is in' : i === 15 ? 'careful' : n;
        tv.push(S.said(`${WORDS[i]} ${after}`, from));
        tl.push(S.said(n, i === 15 ? tSoTen : tv[i] + 0.05));
        from = tl[i] + 0.1;
      });
      const now = tv.reduce((a, x, i) => (t >= x - 0.05 ? i : a), -1);
      const busy = t < tCount ? now : -1;
      const n = D.classes.map(
        (_, c) => D.pencils.filter((_, i) => D.classOf[i] === c && t >= tl[i] + 0.25).length,
      );
      const freqAt = ['Five Nine Four', 'Nine Four Two', 'Four Two These', 'Two These'].map((p) =>
        S.said(p),
      );
      let s = Board.board(t, { label: 'The same thing, on paper' });
      // the table
      const heads = ['Class', 'Tally', 'Frequency'],
        hAt = [tWrite - 0.3, tTal, tCount];
      let cx = TX;
      CW.forEach((w, c) => {
        let q = `<rect x="${cx}" y="${TY}" width="${w}" height="${HEAD}" fill="#EEF2F7"/>`;
        q += HUD.T(cx + w / 2, TY + 58, heads[c], { size: 48, fill: W.INK2 });
        for (let r = 0; r < 4; r++) {
          const y = TY + HEAD + r * RH;
          if (busy >= 0 && t >= tl[busy] - 0.05 && D.classOf[busy] === r)
            q += `<rect x="${cx}" y="${y}" width="${w}" height="${RH}" fill="${W.BRASS_L}"/>`;
          q += `<path d="M ${cx} ${y} h ${w}" stroke="${W.LINE}" stroke-width="3"/>`;
          if (c === 0)
            q += g(
              W.fadeIn(t, tc[r]),
              HUD.T(cx + w / 2, y + 94, D.label(D.classes[r]), { size: 72 }),
            );
          if (c === 1) q += tally(cx + 58, y + RH / 2, n[r]);
          if (c === 2)
            q += g(
              W.fadeIn(t, freqAt[r]),
              HUD.T(cx + w / 2, y + 100, String(D.freq[r]), { size: 88, fill: W.SKY_D }),
            );
        }
        q += `<rect x="${cx}" y="${TY}" width="${w}" height="${HEAD + 4 * RH}" fill="none" stroke="#AEBBCB" stroke-width="3"/>`;
        s += g(W.fadeIn(t, hAt[c]), q);
        cx += w;
      });
      // why the classes are equal
      s += g(
        W.fadeIn(t, tEach) * (1 - W.fadeIn(t, tWide - 0.1, 0.4)),
        [0, 1]
          .map((c) => {
            const y = 330 + c * 170;
            return (
              HUD.T(180, y + 20, D.label(D.classes[c]), { size: 58, fill: W.INK2 }) +
              [0, 1, 2, 3, 4]
                .map((d) =>
                  BL.block(310 + d * 82, y + 38, 78, 78, D.classes[c][0] + d, { size: 46 }),
                )
                .join('')
            );
          })
          .join('') +
          HUD.T(390, 200, '5 numbers in each', { size: 58 }) +
          HUD.timedPill(t, 390, 680, 'Equal class intervals', tEq, { tone: 'dark', size: 52 }),
      );
      s += g(
        W.fadeIn(t, tWide) * (1 - W.fadeIn(t, tTal - 0.1, 0.4)),
        BL.box(110, 270, 600, 330, 1) +
          BL.box(320, 680, 600, 330, 1, W.RED_D) +
          [0, 1].map((r) => BL.block(190, 594 - r * 72, 130, 72, null)).join('') +
          [0, 1, 2, 3]
            .map((r) =>
              [0, 1]
                .map((c) => BL.block(425 + c * 150, 594 - r * 72, 130, 72, null, { col: BL.RED }))
                .join(''),
            )
            .join('') +
          HUD.T(490, 680, 'wider: catches more', { size: 44, fill: W.RED_D }) +
          HUD.timedPill(t, 390, 800, 'Not fair!', tFair, { tone: 'red', size: 64 }),
      );
      s += g(
        W.fadeIn(t, tTal) * (1 - W.fadeIn(t, tGo - 0.1, 0.4)),
        HUD.T(390, 230, 'Tally', { size: 90 }) +
          ink(t, tLine, 390, 320, 'one small line for each student', {
            size: 38,
            fill: W.INK2,
            anchor: 'middle',
          }) +
          g(
            W.fadeIn(t, tOne),
            tally(210, 500, 1) +
              HUD.T(320, 530, '=', { size: 90 }) +
              BL.block(500, 552, 210, 104, null),
          ) +
          ink(t, tOne + 0.6, 390, 680, 'one line = one block', {
            j: 1,
            size: 56,
            anchor: 'middle',
          }),
      );
      // the list, read one number at a time
      let a = HUD.T(390, 160, 'Pencils lost', { size: 52, fill: W.INK2 });
      D.pencils.forEach((v, i) => {
        const x = 165 + (i % 4) * 150,
          y = 268 + Math.floor(i / 4) * 114;
        const done = i < now || t > tCount;
        if (i === busy)
          a += `<rect x="${x - 62}" y="${y - 74}" width="124" height="98" rx="20" fill="${BL.GOLD}" stroke="${W.BRASS_D}" stroke-width="5"/>`;
        a += HUD.T(x, y, String(v), { size: 78, fill: done ? '#8C9BB0' : W.INK });
        if (done)
          a += `<path d="M ${x - 40} ${y - 26} h 80" stroke="${W.BRASS_D}" stroke-width="5" opacity="0.8"/>`;
      });
      s += g(W.fadeIn(t, tGo), a);
      // remarks under the table while the list is read
      const say = (at, out, txt, tone, size = 54) =>
        HUD.timedPill(t, 1280, 838, txt, at, { tone, size, out });
      s += say(tFifth, tCross - 0.35, 'The fifth line', 'brass');
      s += say(tCross, tBundle - 0.35, 'It goes across the other four', 'brass');
      s += say(tBundle, tv[9] - 0.1, 'A bundle of 5: easy to count', 'dark');
      s += say(tCare, tStop - 0.35, 'Careful!', 'red', 60);
      s += say(tStop, tv[16] - 0.1, '5–9 stops at 9, so 10 goes in 10–14', 'red', 50);
      // the check: a running total
      const F = D.freq,
        t14 = S.said('is fourteen'),
        t18 = S.said('is eighteen'),
        t20 = S.said('is twenty');
      s += sum(
        t,
        800,
        850,
        [
          [tSum, `${F[0]} + ${F[1]}`],
          [S.said('Plus four is'), `+ ${F[2]}`],
          [S.said('Plus two is'), `+ ${F[3]}`],
          [t20, `= ${D.sum(F)}`, W.GREEN_D],
        ],
        { size: 76 },
      );
      const run = (at, out, v) =>
        HUD.timedPill(t, 1640, 824, `so far: ${v}`, at, { tone: 'brass', size: 50, out });
      s += run(t14, t18 - 0.35, F[0] + F[1]) + run(t18, t20 - 0.35, F[0] + F[1] + F[2]);
      s += HUD.timedPill(t, 1640, 824, '20 lines ✓', S.said('twenty lines'), {
        tone: 'green',
        size: 54,
      });
      s += ink(t, tThese, 1675, 84, 'how many', { size: 40, fill: W.SKY_D, anchor: 'middle' });
      const small = { x: 640, h: 162, y: 942 };
      s += Board.kid(t, 'eslam', P('wave', 'happy', -10), {
        ...small,
        a: tHello - 0.4,
        out: tv[8] + 0.6,
      });
      s += Board.kid(t, 'hadeer', P('stand', 'proud', -10), {
        ...small,
        a: tHad - 0.2,
        out: tv[18] + 0.4,
      });
      s += Board.kid(t, 'youssef', H('pencil', 'happy', 10), { ...small, a: tSum });
      return s;
    },
  });
})();
