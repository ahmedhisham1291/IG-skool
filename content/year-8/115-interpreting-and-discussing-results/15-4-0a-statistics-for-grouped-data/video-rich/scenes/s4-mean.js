// Scene 4, the estimate of the mean: every block at the midpoint of its class (2, 6, 10, 14),
// midpoint x frequency 6, 48, 50, 56, total 160, divided by 20 mornings: 8 minutes.
(() => {
  const W = Work;
  const { P, H, by, ink, g, table, sum, frac } = St;
  const B = D.bus;
  const L = Plank({ x: 1220, y: 750, w: 580, d: B, b: 44, tall: 380 });
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tAdd = S.said('Add all the'),
        tBut = S.said('But we do not'),
        tTrick = S.said('So we need'),
        tStand = S.said('Stand every'),
        tSome = S.said('Some mornings'),
        tFair = S.said('So the middle'),
        tName = S.said('The middle of a class'),
        tFind = S.said('To find a'),
        t04 = S.said('Zero plus'),
        tHalf = S.said('Half of that'),
        tTwo = S.said('is two minutes', tHalf),
        tSo = S.said('So three mornings'),
        t23 = S.said('Two times three'),
        t6 = S.said('is six minutes', t23),
        c2 = S.said('Next class'),
        m2 = S.said('is six', c2),
        p2 = S.said('Six times'),
        r2 = S.said('is forty-eight'),
        c3 = S.said('Then ten'),
        r3 = S.said('is fifty', c3),
        c4 = S.said('And fourteen'),
        r4 = S.said('is fifty-six'),
        tSum = S.said('Add them'),
        t160 = S.said('one hundred and sixty minutes'),
        tDiv = S.said('Now divide'),
        tOver = S.said('One hundred and sixty divided'),
        t8 = S.said('is eight.', tOver),
        tEst = S.said('So the estimate'),
        tNotH = S.said('Not half');
      const from = [tFind, c2, c3, c4, tSum];
      const mids = [tTwo, m2, c3 + 0.3, c4 + 0.3],
        prods = [t6, r2, r3, r4];
      let s = Board.board(t, { label: 'The old route: an estimate of the mean' });
      const k0 = 1 - W.fadeIn(t, tFind - 0.1, 0.4);
      const J = (at, y, txt, p = {}) => ink(t, at, 90, y, txt, { j: 1, size: 56, ...p });
      s += g(
        k0,
        J(tAdd, 200, 'Mean = total ÷ how many', { size: 64 }) +
          J(tBut, 310, 'But we do not know the values!', { fill: W.RED_D }) +
          J(tStand, 430, 'Stand every block in the middle.', { fill: W.SKY_D }) +
          J(tSome, 520, 'some a little earlier, some a little later', { size: 44, fill: W.INK2 }) +
          J(tFair, 600, 'So the middle is fair to all of them.', { size: 50 }) +
          HUD.timedPill(t, 620, 740, 'the middle of a class = the midpoint', tName, {
            tone: 'dark',
            size: 50,
          }),
      );
      s += table(t, {
        x: 80,
        y: 100,
        rh: 74,
        hh: 72,
        size: 48,
        hs: 30,
        cols: [
          { w: 320, head: 'Delay, d (minutes)', at: tFind },
          { w: 190, head: 'Frequency', at: tFind },
          { w: 190, head: 'Midpoint', at: tFind },
          { w: 350, head: 'Midpoint × frequency', at: tSo },
        ],
        rows: [
          ...B.label.map((l, i) => [
            l,
            B.freq[i],
            B.mid[i],
            `${B.mid[i]} × ${B.freq[i]} = ${B.prod[i]}`,
          ]),
          ['Totals', B.n, '', B.total],
        ],
        at: (r, c) => {
          if (r === 4) return c === 3 ? t160 : tSum;
          return c < 2 ? 0 : c === 2 ? mids[r] : prods[r];
        },
        col: (r, c) => (c === 2 ? W.BRASS_D : c === 3 ? W.SKY_D : W.INK),
        hl: (r) =>
          (r < 4 && t > from[r] && t < from[r + 1]) || (r === 4 && t > tSum) ? W.BRASS_L : null,
      });
      // the plank: blocks in piles, then every block over its midpoint
      const u = K.ease.io(K.prog(t, tStand + 0.4, 1.3));
      s += L.plank(1, 1);
      s += L.blocks(
        (i, j) => {
          const a = L.pile(i, j),
            b = L.stack(B.mid[i], j);
          const loose = (1 - u) * W.fadeIn(t, tBut) * 10 * Math.sin(t * (1 + j * 0.2) + i + j);
          return [K.lerp(a[0], b[0], u) + loose, K.lerp(a[1], b[1], u)];
        },
        () => 1,
        {
          txt: () => (t > tBut && t < tFind ? '?' : ''),
          ring: (i) => (t > from[i] && t < from[i + 1] ? W.GREEN_D : null),
        },
      );
      s += g(
        W.fadeIn(t, tSome) * k0,
        `<path d="M ${L.X(2) - 30} 640 h -40 m 14 -12 l -14 12 l 14 12 M ${L.X(2) + 30} 640 h 40 m -14 -12 l 14 12 l -14 12" stroke="${W.GREEN_D}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -70)"/>`,
      );
      B.mid.forEach((m, i) => {
        s += HUD.timedPill(t, L.X(m), 750 - B.freq[i] * 44 - 44, `${m}`, mids[i], {
          tone: 'brass',
          size: 38,
        });
      });
      // the working, under the table
      const o = { size: 56 };
      s += ink(t, tFind, 330, 620, 'Midpoint: add the two ends, then halve.', {
        j: 1,
        size: 42,
        fill: W.BRASS_D,
        out: tSum,
      });
      s += sum(
        t,
        330,
        710,
        [
          [t04, '0 + 4'],
          [S.said('is four', t04), '= 4'],
        ],
        { ...o, out: tSo },
      );
      s += sum(
        t,
        330,
        800,
        [
          [tHalf, '4 ÷ 2'],
          [tTwo, '= 2 minutes', W.BRASS_D],
        ],
        { ...o, out: tSo },
      );
      s += ink(t, tSo, 330, 710, '3 mornings, 2 minutes each', { j: 1, size: 50, out: c2 });
      const w = (a, b, i, out) =>
        sum(
          t,
          330,
          800,
          [
            [a, `${B.mid[i]} × ${B.freq[i]}`],
            [b, `= ${B.prod[i]} minutes`, W.SKY_D],
          ],
          { ...o, out },
        );
      s += w(t23, t6, 0, c2) + w(p2, r2, 1, c3) + w(c3, r3, 2, c4) + w(c4, r4, 3, tSum);
      s += sum(
        t,
        330,
        630,
        [
          [tSum, B.prod.join(' + ')],
          [t160, `= ${B.total} minutes`, W.SKY_D],
        ],
        { size: 46 },
      );
      s += ink(t, tDiv, 330, 720, 'Divide by the number of mornings.', { j: 1, size: 46 });
      s += frac(t, tOver, 390, 830, B.total, B.n, { size: 58 });
      s += ink(t, t8, 460, 832, `= ${B.mean} minutes`, { j: 1, size: 66, fill: W.GREEN_D });
      s += ink(t, tEst, 880, 832, 'estimate of', { j: 1, size: 36, fill: W.GREEN_D });
      s += ink(t, tEst, 880, 874, 'the mean', { j: 1, size: 36, fill: W.GREEN_D });
      s += Board.kid(t, 'nadeen', H('pencil', 'determined', 25), {
        x: 170,
        a: tFind,
        out: tNotH - 0.1,
      });
      s += Board.kid(t, 'mohamed', P('shrug', 'oops', 25), { x: 170, a: tNotH + 0.1 });
      return s;
    },
  });
})();
