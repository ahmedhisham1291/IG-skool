// Scene 7: the summary, when the diagram is a good choice and when it is not, and the answer: the median is
// 29, about thirty, so the packet tells the truth.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tFor = S.said('For the mean'),
        tDiv = S.said('and divide'),
        tNev = S.said('Never use'),
        tWh = S.said('When one value'),
        tKey = S.said('And always'),
        tIs = S.said('Is a stem-and-leaf'),
        tGood = S.said('It is good'),
        tNot = S.said('It is not so'),
        tRows = S.said('The rows get'),
        tSo = S.said('So was the'),
        tMed = S.said('The median is'),
        tAb = S.said('That is about'),
        tYes = S.said('So yes'),
        tAh = S.said('Ahmed was'),
        tEmp = S.said('And now all'),
        tNob = S.said('Nobody knows');
      let s = Board.board(t);
      const pill = (at, out, x, y, txt, tone, size = 60) =>
        HUD.timedPill(t, x, y, txt, at, { tone, size, out });
      const e1 = tIs - 0.1,
        e2 = tSo - 0.1;
      s += pill(tFor, e1, 960, 130, 'mean: add up every value', 'dark', 66);
      s += pill(tDiv, e1, 960, 280, 'divide by how many there are', 'dark', 66);
      s += pill(tNev, e1, 960, 430, 'never a mean for every row', 'red', 62);
      s += pill(tWh, e1, 960, 580, 'one very different value: try the median', 'sky', 58);
      s += pill(tKey, e1, 960, 730, 'always look for the key', 'brass', 62);
      // good and not so good
      const col = (x, a, title, tone, fill) =>
        g(
          W.fadeIn(t, a) * (1 - W.fadeIn(t, e2)),
          `<rect x="${x}" y="210" width="850" height="620" rx="28" fill="${fill}"/>${HUD.pill(x + 425, 290, title, 1, { ...HUD.tones[tone], size: 58 })}`,
        );
      s += pill(tIs, e2, 960, 110, 'Always a good choice?', 'dark', 66);
      s += col(90, tGood, 'good', 'green', '#E3F6EF');
      s += col(980, tNot, 'not so good', 'red', '#FBEAEA');
      s += g(
        W.fadeIn(t, tGood + 0.3) * (1 - W.fadeIn(t, e2)),
        HUD.T(515, 420, 'every value, in order', { size: 54 }) +
          StemLeaf({ x: 330, y: 570, rh: 110, stems: [1, 2, 3], rows: [[8], [4, 5, 7], [0, 3]] }),
      );
      const u = K.ease.io(K.prog(t, tRows, 1.6));
      let long = HUD.T(1405, 420, 'hundreds of values', { size: 54 });
      [0, 1, 2].forEach((r) => {
        const n = Math.round(4 + (t > tRows ? 14 * u : 0));
        long += HUD.T(1040, 570 + r * 110, String(r + 1), { size: 68 });
        for (let i = 0; i < n; i++)
          long += HUD.T(
            1118 + i * 39,
            570 + r * 110,
            String(Math.min(9, Math.floor((i * 10) / 18 + r / 3))),
            {
              size: 54,
              fill: W.SKY_D,
            },
          );
      });
      long += `<path d="M 1084 480 V 820" stroke="${W.INK}" stroke-width="6"/>`;
      s += g(W.fadeIn(t, tNot + 0.3) * (1 - W.fadeIn(t, e2)), long);
      // the answer
      const fin = W.fadeIn(t, tSo);
      const flat = t > tEmp;
      s += g(
        fin,
        D.crisps
          .map((v, i) => {
            const z = v === 60 ? 0.4 : 0.3;
            return Draw.bag(290 + i * 150, 660 - (flat ? 186 : 300) * z, z, null, {
              small: true,
              open: true,
              flat,
              r: flat ? ((i * 37) % 24) - 12 : 0,
            });
          })
          .join('') +
          `<path d="M 160 668 H 1760" stroke="#B9814B" stroke-width="22" stroke-linecap="round"/>`,
      );
      s += pill(tSo, tMed - 0.1, 960, 130, 'Was the packet telling the truth?', 'dark', 62);
      s += pill(tMed, tAh - 0.1, 960, 130, 'median: 29 crisps', 'sky', 66);
      s += pill(tAb, tAh - 0.1, 960, 270, '29 is about 30', 'brass', 62);
      s += pill(tYes, tAh - 0.1, 960, 405, 'Yes!', 'green', 80);
      s += pill(tAh, tEmp - 0.1, 960, 200, 'Ahmed was just unlucky', 'brass', 64);
      s += pill(tEmp, null, 960, 200, 'all 10 packets are empty …', 'dark', 64);
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('shrug', 'oops', 0)],
          [tEmp, P('stand', 'deadpan', 10)],
          [tNob, P('shrug', 'smug', 0)],
        ]),
        { x: 700, a: tAh, h: 250 },
      );
      s += Board.kid(
        t,
        'yassir',
        by(t, [
          [0, P('stand', 'deadpan', 0)],
          [tNob, P('stand', 'smug', 0)],
        ]),
        {
          x: 960,
          a: tEmp,
          h: 250,
        },
      );
      s += Board.kid(t, 'talia', P('handsOnHips', 'puzzled', -10), {
        x: 1220,
        a: tEmp + 0.3,
        h: 250,
      });
      return s;
    },
  });
})();
