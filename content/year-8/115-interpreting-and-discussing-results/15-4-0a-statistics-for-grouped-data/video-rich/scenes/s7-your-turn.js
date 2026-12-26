// Scene 7, your turn, exam style [7]: twenty swimmers, 50 m, classes 30 < t <= 40 and so on. (a)
// modal class and median class 40 < t <= 50; (b) range 70 - 30 = 40 seconds, mean 980 / 20 = 49
// seconds; (c) the individual values are not known.
(() => {
  const W = Work;
  const { P, H, by, ink, g, table, sum, frac } = St;
  const Q = D.swim;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tTab = S.said('The table shows'),
        tSig = S.said('Look at the'),
        t30 = S.said('thirty is not'),
        t40 = S.said('but forty is'),
        qa = S.said('Part a'),
        qb = S.said('Part b'),
        qc = S.said('Part c'),
        tPause = S.said('Pause the video'),
        tReady = S.said('Ready?'),
        aa = S.said('Part a.', tReady),
        tG = S.said('The greatest', aa),
        tMo = S.said('more than forty', aa),
        tTen = S.said('The tenth', aa),
        tLies = S.said('So the median', aa),
        ab = S.said('Part b.', tReady),
        tSub = S.said('seventy minus', ab),
        t40s = S.said('is forty seconds', ab),
        tMean = S.said('The mean', ab),
        tAdd = S.said('and add', ab),
        t980 = S.said('Nine hundred', ab),
        tDiv = S.said('Divide by', ab),
        t49 = S.said('Forty-nine', ab),
        ac = S.said('Part c.', tReady),
        tWhy = S.said('The data is', ac);
      const ans = t > aa - 0.1;
      let s = Board.board(t, { label: 'Your turn: exam style' });
      s += table(t, {
        x: 80,
        y: 110,
        rh: 80,
        size: 50,
        hs: 31,
        cols: [
          { w: 340, head: 'Time, t (seconds)', at: tTab },
          { w: 200, head: 'Frequency', at: tTab },
          { w: 340, head: 'Midpoint × frequency', at: tMean },
        ],
        rows: Q.label.map((l, i) => [l, Q.freq[i], `${Q.mid[i]} × ${Q.freq[i]} = ${Q.prod[i]}`]),
        at: (r, c) => (c < 2 ? tTab + 0.3 : tMean + 0.8 + r * 0.5),
        col: (r, c) => (c === 2 ? W.SKY_D : W.INK),
        hl: (r) =>
          (r === 0 && t > tSig && t < qa) || (r === 1 && t > tG && t < ab) ? W.BRASS_L : null,
      });
      const kS = W.fadeIn(t, tSig) * (1 - W.fadeIn(t, qa - 0.2));
      if (kS > 0) {
        const N = (v) => 1060 + ((v - 20) / 30) * 700,
          y = 560;
        let a = HUD.T(1410, 280, Q.label[0], { size: 130 });
        a += `<path d="M ${N(20)} ${y} H ${N(50)}" stroke="${W.INK}" stroke-width="5"/><path d="M ${N(30)} ${y} H ${N(40)}" stroke="${W.SKY_D}" stroke-width="18"/>`;
        [20, 30, 40, 50].forEach(
          (v) =>
            (a +=
              `<path d="M ${N(v)} ${y - 14} v 28" stroke="${W.INK}" stroke-width="5"/>` +
              HUD.T(N(v), y + 70, String(v), { size: 50 })),
        );
        a += g(
          W.fadeIn(t, t30),
          `<circle cx="${N(30)}" cy="${y}" r="18" fill="#FFFFFF" stroke="${W.SKY_D}" stroke-width="8"/>` +
            HUD.T(N(30), y - 46, 'not 30', { size: 48, fill: W.RED_D }),
        );
        a += g(
          W.fadeIn(t, t40),
          `<circle cx="${N(40)}" cy="${y}" r="20" fill="${W.SKY_D}"/>` +
            HUD.T(N(40), y - 46, '40 is in', { size: 48, fill: W.GREEN_D }),
        );
        s += g(kS, a);
      }
      s += ink(t, tTab, 90, 600, `${Q.n} swimmers, 50 metres`, {
        j: 1,
        size: 50,
        fill: W.INK2,
        out: aa,
      });
      const k = 1 - W.fadeIn(t, aa - 0.1, 0.4);
      if (k > 0) {
        const mark = (at, y, n) =>
          ink(t, at, 1830, y, `[${n}]`, { anchor: 'end', size: 44, fill: W.INK2 });
        const L = (at, y, txt) => ink(t, at, 1080, y, txt, { size: 42 });
        const tag = (at, y, l) => ink(t, at, 1000, y, `(${l})`, { size: 44, fill: W.INK2 });
        let b =
          tag(qa, 170, 'a') +
          L(qa, 170, 'Write the modal class interval,') +
          L(qa, 226, 'and the class interval where') +
          L(qa, 282, 'the median lies.') +
          mark(qa, 282, 2);
        b +=
          tag(qb, 390, 'b') +
          L(qb, 390, 'Work out an estimate for the') +
          L(qb, 446, 'range, and for the mean.') +
          mark(qb, 446, 4);
        b +=
          tag(qc, 554, 'c') +
          L(qc, 554, 'Explain why your answers to') +
          L(qc, 610, 'part b are estimates.') +
          mark(qc, 610, 1);
        b += HUD.pauseCard(t, tPause + 0.6, tReady - tPause - 1.2, 480, 770);
        s += g(k, b);
      }
      if (ans) {
        const tag = (at, y, l) => ink(t, at, 1000, y, `(${l})`, { size: 44, fill: W.INK2 });
        const J = (at, y, txt, p = {}) => ink(t, at, 1080, y, txt, { j: 1, size: 48, ...p });
        s += tag(aa, 160, 'a') + J(tG, 162, `Greatest frequency: ${Q.freq[1]}`);
        s += J(tMo, 230, `Modal: ${Q.label[1]} seconds`, { fill: W.GREEN_D });
        s += J(tTen, 300, '10th and 11th: same class');
        s += J(tLies, 368, `Median lies in ${Q.label[1]}`, { fill: W.GREEN_D });
        s +=
          tag(ab, 480, 'b') +
          sum(
            t,
            1080,
            482,
            [
              [tSub, `Range: ${Q.high} − ${Q.low}`],
              [t40s, `= ${Q.range} seconds`, W.GREEN_D],
            ],
            { size: 48 },
          );
        s += sum(
          t,
          1080,
          566,
          [
            [tMean, 'Mean: total'],
            [t980, `= ${Q.total} seconds`, W.SKY_D],
          ],
          { size: 48 },
        );
        s += frac(t, tDiv, 1140, 672, Q.total, Q.n, { size: 52 });
        s += ink(t, t49, 1220, 674, `= ${Q.mean} seconds`, { j: 1, size: 58, fill: W.GREEN_D });
        s +=
          tag(ac, 800, 'c') +
          J(tWhy, 802, 'The data is grouped, so we do not', { size: 44 }) +
          J(tWhy + 1.2, 860, 'know the individual values.', { size: 44 });
        s += Board.kid(
          t,
          'hana',
          by(t, [
            [0, P('count', 'determined', 25)],
            [ab, H('pencil', 'happy', 25)],
          ]),
          { x: 200, a: aa },
        );
      }
      return s;
    },
  });
})();
