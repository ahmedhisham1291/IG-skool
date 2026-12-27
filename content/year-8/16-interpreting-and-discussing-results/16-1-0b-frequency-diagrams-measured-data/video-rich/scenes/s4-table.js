// Scene 4, the long way: all twelve times go into the table one at a time. 5 and 10 are exactly on a
// wall: the line under the sign decides. Frequencies 4, 5, 2, 1; total 12.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, H, ink, g, sum } = St;
  const SAY = [
    'Four and a half',
    'Twelve Ten',
    'Five Exactly',
    'Eight and a',
    'Two First',
    'Seven Five',
    'Ten On',
    'Thirteen and',
    'Six Five',
    'Eighteen Fifteen',
    'Nine Five',
    'And three',
  ];
  const HOME = [
    'Hadeer goes in',
    'Ten to fifteen',
    'so it goes there',
    'Five to ten',
    'First class',
    'Five to ten',
    'So it goes there',
    'Ten to fifteen',
    'Five to ten',
    'Fifteen to twenty',
    'Five to ten',
    'First class',
  ];
  const TX = 640,
    TY = 90,
    HEAD = 84,
    RH = 142,
    CW = [430, 480, 290];
  function tally(x, y, n) {
    let s = '';
    for (let i = 0; i < n; i++)
      s +=
        i < 4
          ? `<path d="M ${x + i * 46} ${y - 44} l ${i % 2 ? 3 : -2} 88" stroke="${W.INK}" stroke-width="10" stroke-linecap="round"/>`
          : `<path d="M ${x - 26} ${y + 34} L ${x + 164} ${y - 34}" stroke="${W.BRASS_D}" stroke-width="11" stroke-linecap="round"/>`;
    return s;
  }
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tc = ['zero to five', 'five to ten', 'ten to fifteen', 'fifteen to twenty'].map((p) =>
          S.said(p),
        ),
        tEach = S.said('Each one is'),
        tEq = S.said('so the class intervals'),
        tCount = S.said('Count the lines'),
        tCheck = S.said('Check'),
        t9 = S.said('is nine'),
        t11 = S.said('is eleven'),
        t12 = S.said('is twelve'),
        tFr = S.said('Twelve friends'),
        tNob = S.said('Nobody fell');
      const tv = [],
        tl = [];
      let from = tEq;
      SAY.forEach((p, i) => {
        tv.push(S.said(p, from));
        tl.push(S.said(HOME[i], tv[i]));
        from = tl[i] + 0.1;
      });
      const now = tv.reduce((a, x, i) => (t >= x - 0.05 ? i : a), -1);
      const busy = t < tCount ? now : -1;
      const n = D.classes.map(
        (_, c) => D.times.filter((_, i) => D.classOf[i] === c && t >= tl[i] + 0.25).length,
      );
      const fAt = ['Four Five Two', 'Five Two One', 'Two One Check', 'One Check'].map((p) =>
        S.said(p, tCount),
      );
      let s = Board.board(t);
      const heads = ['Time, t (min)', 'Tally', 'Frequency'],
        hAt = [0.4, 0.8, tCount];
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
              HUD.T(cx + w / 2, y + 94, D.label(D.classes[r]), { size: 68 }),
            );
          if (c === 1) q += tally(cx + 140, y + RH / 2, n[r]);
          if (c === 2)
            q += g(
              W.fadeIn(t, fAt[r]),
              HUD.T(cx + w / 2, y + 100, String(D.freq[r]), { size: 88, fill: W.SKY_D }),
            );
        }
        q += `<rect x="${cx}" y="${TY}" width="${w}" height="${HEAD + 4 * RH}" fill="none" stroke="#AEBBCB" stroke-width="3"/>`;
        s += g(W.fadeIn(t, hAt[c]), q);
        cx += w;
      });
      // the list, three in a row
      let a = HUD.T(320, 150, 'Minutes', { size: 56, fill: W.INK2 });
      D.times.forEach((v, i) => {
        const x = [140, 325, 498][i % 3],
          y = 280 + Math.floor(i / 3) * 140;
        const done = i < now || t > tCount;
        const wall = v === 5 || v === 10;
        if (i === busy)
          a += `<rect x="${x - 78}" y="${y - 78}" width="156" height="106" rx="20" fill="${BL.GOLD}" stroke="${wall ? W.RED_D : W.BRASS_D}" stroke-width="${wall ? 9 : 5}"/>`;
        a += HUD.T(x, y, String(v), { size: 78, fill: done ? '#8C9BB0' : W.INK });
        if (done)
          a += `<path d="M ${x - 56} ${y - 26} h 112" stroke="${W.BRASS_D}" stroke-width="5" opacity="0.8"/>`;
      });
      s += a;
      const say = (at, out, txt, tone, size = 56, x = 1240) =>
        HUD.timedPill(t, x, 830, txt, at, { tone, size, out });
      s += say(tEach, tEq - 0.1, 'each class: 5 minutes wide', 'sky');
      s += say(tEq, tv[0] - 0.1, 'Equal class intervals', 'dark', 62);
      s += say(S.said('At last'), tv[1] - 0.1, 'Hadeer has a home!', 'green');
      s += say(S.said('Exactly on the wall'), tv[3] - 0.1, 't ≤ 5, so 5 is allowed here', 'red');
      s += say(S.said('On the wall again'), tv[7] - 0.1, 't ≤ 10, so 10 is allowed here', 'red');
      s += sum(
        t,
        700,
        850,
        [
          [S.said('Four plus five', tCheck), `${D.freq[0]}`],
          [S.said('plus five is', tCheck), `+ ${D.freq[1]}`],
          [S.said('Plus two is'), `+ ${D.freq[2]}`],
          [S.said('Plus one is'), `+ ${D.freq[3]}`],
          [t12, `= ${D.sum(D.freq)}`, W.GREEN_D],
        ],
        { size: 80 },
      );
      const run = (at, out, v) =>
        HUD.timedPill(t, 1640, 824, `so far: ${v}`, at, { tone: 'brass', size: 50, out });
      s += run(t9, t11 - 0.3, D.freq[0] + D.freq[1]);
      s += run(t11, t12 - 0.3, D.freq[0] + D.freq[1] + D.freq[2]);
      s += HUD.timedPill(t, 1610, 824, '12 friends ✓', tFr, { tone: 'green', size: 56 });
      const small = { x: 540, h: 170, y: 940 };
      s += Board.kid(t, 'hadeer', P('jump', 'excited', 10), {
        ...small,
        a: tl[0],
        out: tv[1] + 0.4,
      });
      s += Board.kid(t, 'eslam', P('wave', 'happy', 10), {
        ...small,
        a: S.said('Good morning') - 0.2,
        out: tv[10] + 0.4,
      });
      s += Board.kid(t, 'youssef', H('pencil', 'happy', 10), { ...small, a: tCount });
      s += ink(t, tNob, 270, 850, 'nobody is lost', {
        size: 42,
        fill: W.INK2,
        anchor: 'middle',
      });
      return s;
    },
  });
})();
