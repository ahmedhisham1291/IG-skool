// Scene 6, the new route: modal 0 <= d < 5, the 13th of 25 values in 5 <= d < 10, range 20 - 0,
// mean 172.5 / 25 = 6.9 minutes (7 to the nearest minute); then both routes compared: the new one
// is less late on average, its range is bigger.
(() => {
  const W = Work;
  const { P, H, by, ink, g, table, sum, frac } = St;
  const A = D.bus,
    R = D.route;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tWith = S.said('Do this one'),
        t25 = S.said('There are twenty-five'),
        tQ1 = S.said('Which is the'),
        a1 = S.said('Zero to under'),
        tQ2 = S.said('With twenty-five'),
        tTw = S.said('twelve before'),
        tEl = S.said('The first class'),
        tNx = S.said('so the thirteenth is'),
        a2 = S.said('five to under'),
        tQ3 = S.said('The estimate of'),
        a3 = S.said('Twenty minutes'),
        tQ4 = S.said('And the mean'),
        tM = ['two point', 'seven point', 'twelve point', 'seventeen point'].map((p) =>
          S.said(p, tQ4),
        ),
        tMul = S.said('Multiply each'),
        tAdd = S.said('and add', tMul),
        tTot = S.said('One hundred and seventy-two'),
        tDiv = S.said('Divide by'),
        t69 = S.said('Six point nine'),
        tNear = S.said('To the nearest'),
        t7 = S.said('that is seven'),
        tCmp = S.said('Now compare'),
        tMean = S.said('The new route has'),
        tMod = S.said('and its modal'),
        tSo = S.said('So, on average'),
        tRan = S.said('But its range'),
        tSp = S.said('So its delays'),
        tTrust = S.said('You can trust');
      const rowsR = (x) => [
        ['Modal class interval', R.label[0], a1, (t > tQ1 && t < tQ2) || (t > tMod && t < tRan)],
        ['Median lies in', R.label[1], a2, t > tQ2 && t < tQ3],
        ['Estimate of range', `${R.range} minutes`, a3, (t > tQ3 && t < tQ4) || t > tRan],
        [
          'Estimate of mean',
          `${R.mean} minutes`,
          t69,
          (t > tQ4 && t < tCmp) || (t > tMean && t < tRan),
        ],
      ];
      const k1 = 1 - W.fadeIn(t, tCmp - 0.1, 0.4);
      let s = Board.board(t, {
        label: t < tCmp ? 'Do it with me: the new route' : 'Compare the two routes',
      });
      if (k1 > 0) {
        let a = table(t, {
          x: 80,
          y: 100,
          rh: 74,
          hh: 72,
          size: 48,
          hs: 30,
          cols: [
            { w: 320, head: 'Delay, d (minutes)', at: 0 },
            { w: 190, head: 'Frequency', at: 0 },
            { w: 190, head: 'Midpoint', at: tQ4 },
            { w: 400, head: 'Midpoint × frequency', at: tMul },
          ],
          rows: [
            ...R.label.map((l, i) => [
              l,
              R.freq[i],
              R.mid[i],
              `${R.mid[i]} × ${R.freq[i]} = ${R.prod[i]}`,
            ]),
            ['Totals', R.n, '', R.total],
          ],
          at: (r, c) => {
            if (r === 4) return c === 3 ? tTot : t25;
            return c < 2 ? 0 : c === 2 ? tM[r] : tMul + 0.5 + r * 0.45;
          },
          col: (r, c) => (c === 2 ? W.BRASS_D : c === 3 ? W.SKY_D : W.INK),
          hl: (r) =>
            (r === 0 && t > a1 && t < tQ2) ||
            (r === 1 && t > a2 && t < tQ3) ||
            (r === 4 && t > t25 && t < tQ1)
              ? W.BRASS_L
              : null,
        });
        const J = (at, y, txt, p = {}) => ink(t, at, 330, y, txt, { j: 1, size: 52, ...p });
        a += J(tQ1, 640, 'Which class has the greatest frequency?', { size: 46, out: tQ2 });
        a += J(a1, 730, R.label[0], { size: 66, fill: W.GREEN_D, out: tQ2 });
        a += J(tQ2, 630, `${R.n} values: the median is the 13th`, { out: tQ3 });
        a += J(tTw, 700, '12 before, 12 after', { size: 46, fill: W.INK2, out: tQ3 });
        a += J(tEl, 770, `1st to 11th: first class`, { size: 46, out: tQ3 });
        a += J(tNx, 840, '13th: second class', { size: 50, fill: W.GREEN_D, out: tQ3 });
        a += sum(
          t,
          330,
          680,
          [
            [tQ3 + 0.8, `${R.high} − ${R.low}`],
            [a3, `= ${R.range} minutes`, W.GREEN_D],
          ],
          { size: 66, out: tQ4 },
        );
        a += J(tQ4, 640, 'Mean: first the midpoints', { out: tMul });
        a += J(tMul, 640, 'Midpoint × frequency, then add:', { size: 46 });
        a += J(tTot, 640, `${R.total} minutes`, { size: 46, fill: W.SKY_D }).replace(
          /x="330(\.0)?"/,
          `x="${(345 + HUD.tw('Midpoint × frequency, then add:', 46)).toFixed(1)}"`,
        );
        a += frac(t, tDiv, 410, 770, R.total, R.n, { size: 56 });
        a += ink(t, t69, 510, 772, `= ${R.mean} minutes`, { j: 1, size: 62, fill: W.GREEN_D });
        a += J(tNear, 890, 'To the nearest minute:', { size: 44, fill: W.INK2 });
        a += ink(t, t7, 345 + HUD.tw('To the nearest minute:', 44), 890, '7 minutes', {
          j: 1,
          size: 52,
          fill: W.GREEN_D,
        });
        a += StatCard(t, 1230, 110, 'New route', W.BRASS_D, W.BRASS_L, rowsR(), { w: 620 });
        a += Board.kid(
          t,
          'nadeen',
          by(t, [
            [0, H('pencil', 'happy', 25)],
            [tQ2, P('count', 'determined', 25)],
            [tQ3, H('pencil', 'happy', 25)],
          ]),
          { x: 170, a: tWith },
        );
        s += g(k1, a);
      }
      const k2 = W.fadeIn(t, tCmp);
      if (k2 > 0) {
        const rowsA = [
          ['Modal class interval', A.label[1], 0, t > tMod && t < tRan],
          ['Median lies in', A.label[1], 0, false],
          ['Estimate of range', `${A.range} minutes`, 0, t > tRan],
          ['Estimate of mean', `${A.mean} minutes`, 0, t > tMean && t < tRan],
        ];
        let a = StatCard(t, 80, 110, 'Old route', W.SKY_D, W.SKY_L, rowsA, { w: 860, rh: 104 });
        a += StatCard(
          t,
          980,
          110,
          'New route',
          W.BRASS_D,
          W.BRASS_L,
          rowsR().map((r) => [r[0], r[1], 0, r[3]]),
          { w: 860, rh: 104 },
        );
        const J = (at, y, txt, p = {}) => ink(t, at, 330, y, txt, { j: 1, size: 56, ...p });
        a += J(tSo, 730, 'On average, the new bus is less late.', { fill: W.GREEN_D });
        a += J(tSp, 810, 'But its delays are more spread out.', { fill: W.RED_D });
        a += Board.kid(t, 'mohamed', P('celebrate', 'excited', 25), { x: 170, a: tSo, out: tRan });
        a += Board.kid(t, 'hana', P('armsFolded', 'smug', 25), { x: 170, a: tRan + 0.2 });
        a += HUD.timedPill(t, 1530, 860, '“Trust the old bus to be late!”', tTrust, { size: 44 });
        s += g(k2, a);
      }
      return s;
    },
  });
})();
