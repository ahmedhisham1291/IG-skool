// Scene 2: read the ten packets, with two empty stems, and add up every value: 18 + 104 + 128 + 60 = 310,
// 310 / 10 = 31.
(() => {
  const W = Work;
  const { P, by, g, ink } = St;
  const STEMS = D.crispStems,
    ROWS = D.rows(D.crisps, STEMS);
  const X = 200,
    Y = 190,
    RH = 128;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tKey = S.said('Two line four'),
        tLook = S.said('Look at stems'),
        tNob = S.said('Nobody had'),
        tBut = S.said('But we still'),
        tLast = S.said('And look at'),
        t60 = S.said('Sixty'),
        tMon = S.said("Yassir's packet"),
        tMean = S.said('Now find the'),
        tAdd = S.said('Add up all'),
        tDiv = S.said('then divide'),
        tNot = S.said('Do not add'),
        tWh = S.said('Add the whole'),
        a1 = S.said('Eighteen Then'),
        a2 = ['Twenty-four twenty-five', 'twenty-five', 'twenty-seven', 'twenty-eight'].map((p) =>
          S.said(p, a1),
        ),
        s2 = S.said('That row makes'),
        a3 = [
          'Thirty thirty thirty-three',
          'thirty thirty-three',
          'thirty-three',
          'thirty-five',
        ].map((p) => S.said(p, s2)),
        s3 = S.said('That row makes', a3[0]),
        a6 = S.said('And sixty'),
        tAll = S.said('three hundred and ten crisps'),
        tTen = S.said('There are ten'),
        tQ = S.said('Three hundred and ten divided'),
        t31 = S.said('is thirty-one', tQ),
        tSo = S.said('So the mean');
      const at = [[a1], a2, a3, [], [], [a6]];
      let s = Board.board(t);
      const mark = (r, c) => {
        if (t < tMean)
          return r === 1 && c === 0 && t > tKey && t < tLook
            ? '#F6DC98'
            : r === 5 && t > t60
              ? '#F6DC98'
              : null;
        return at[r][c] != null && t > at[r][c] ? '#BFE8D8' : null;
      };
      const hotStem = (r) => {
        if (t > tKey && t < tLook) return r === 1 ? '#F6DC98' : null;
        if (t > tLook && t < tLast) return r === 3 || r === 4 ? '#F6DC98' : null;
        if (t > t60 && t < tMean) return r === 5 ? '#F6DC98' : null;
        return null;
      };
      s += StemLeaf({ x: X, y: Y, rh: RH, stems: STEMS, rows: ROWS, mark, hotStem });
      [3, 4].forEach((r) => {
        s += g(
          W.fadeIn(t, tNob) * (1 - W.fadeIn(t, tLast - 0.1)),
          `<rect x="${X + 90}" y="${Y + r * RH - 88}" width="420" height="112" rx="16" fill="none" stroke="#C9A35B" stroke-width="5" stroke-dasharray="14 12"/>` +
            HUD.T(X + 300, Y + r * RH - 18, 'no packets', { size: 44, fill: W.BRASS_D }),
        );
      });
      s += StemLeaf.key(t, 0.3, 560, 850, 'Key: 2 | 4 means 24 crisps', 40);
      const PX = 1400;
      const pill = (a, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, a, { tone, size, out });
      s += pill(0.6, tLook - 0.1, 130, '10 packets', 'dark', 64);
      s += pill(tKey, tLook - 0.1, 270, '2 | 4  is  24 crisps', 'brass', 58);
      s += pill(tLook, tLast - 0.1, 130, 'stems 4 and 5: no leaves', 'dark');
      s += pill(tBut, tLast - 0.1, 270, 'still write them: see the space', 'brass', 50);
      const mon = W.fadeIn(t, t60) * (1 - W.fadeIn(t, tMean - 0.1));
      s += g(
        mon,
        Draw.bag(PX - 90, 510, 0.85, 60, { small: true, open: true, r: 1.5 * Math.sin(t * 5) }),
      );
      s += pill(tMon, tMean - 0.1, 110, 'a monster!', 'red', 64);
      s += pill(tMean, null, 100, 'The mean', 'dark', 64);
      s += pill(tAdd, tNot - 0.1, 240, 'add up all the values', 'brass');
      s += pill(tDiv, tNot - 0.1, 370, 'then divide by how many', 'brass');
      s += pill(tNot, tWh - 0.1, 240, 'not the leaves: 8 + 4 + 5 …', 'red', 50);
      s += pill(tWh, a1 - 0.1, 240, 'the whole values: 18 + 24 …', 'green', 50);
      // the sum, one row of the diagram at a time
      const L = 960,
        R = 1800;
      const line = (y, vals, times, tot, tt) => {
        let q = '',
          x = L;
        vals.forEach((v, i) => {
          const txt = (i ? '+ ' : '') + v;
          q += ink(t, times[i], x, y, txt, { j: 1, size: 60 });
          x += HUD.tw(txt + ' ', 60) + 8;
        });
        return (
          q + ink(t, tt, R, y, String(tot), { j: 1, size: 66, fill: W.GREEN_D, anchor: 'end' })
        );
      };
      const rowOf = (n) => D.crisps.filter((v) => Math.floor(v / 10) === n);
      [1, 2, 3, 6].forEach((n, i) => {
        const v = rowOf(n);
        s += line(
          260 + i * 100,
          v,
          [[a1], a2, a3, [a6]][i],
          D.total(v),
          [a1 + 0.3, s2, s3, a6 + 0.3][i],
        );
      });
      s += g(
        W.fadeIn(t, tAll - 0.2),
        `<path d="M ${L} 600 H ${R}" stroke="${W.INK}" stroke-width="5"/>` +
          HUD.T(L, 680, 'all the crisps', {
            size: 50,
            anchor: 'start',
            fam: 'Inter',
            weight: 500,
            fill: W.INK2,
          }) +
          HUD.T(R, 685, String(D.total(D.crisps)), { size: 74, anchor: 'end', fill: W.GREEN_D }),
      );
      s += HUD.timedPill(t, 1490, 800, '10 packets', tTen, {
        tone: 'sky',
        size: 56,
        out: tQ - 0.1,
      });
      s += HUD.timedPill(t, 1490, 800, '310 ÷ 10', tQ, { tone: 'sky', size: 64, out: t31 - 0.1 });
      s += HUD.timedPill(t, 1490, 800, '310 ÷ 10 = 31', t31, {
        tone: 'green',
        size: 70,
        out: tSo - 0.1,
      });
      s += HUD.timedPill(t, 1490, 800, 'mean = 31 crisps', tSo, { tone: 'green', size: 72 });
      s += Board.kid(
        t,
        'yassir',
        by(t, [
          [0, P('point', 'happy', -20)],
          [t60, P('cheer', 'excited', -10)],
        ]),
        { x: 1760, a: 0.5, out: tMean - 0.1, h: 260 },
      );
      return s;
    },
  });
})();
