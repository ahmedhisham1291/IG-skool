// Scene 3, the mistake: Talia finds a mean for every row (18, 26, 32, 60) and then the mean of those, 34.
// The rows do not hold the same number of packets, so one packet counts as much as four.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const STEMS = D.crispStems,
    ROWS = D.rows(D.crisps, STEMS);
  const X = 170,
    Y = 190,
    RH = 128,
    MX = 1000;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tIdea = S.said('She finds the'),
        m = [S.said('is eighteen'), S.said('of twenty-six'), S.said('thirty-two'), S.said('sixty')],
        tThen = S.said('Then she finds'),
        tSum = S.said('make one hundred'),
        tDiv = S.said('Divided by four'),
        t34 = S.said('that is thirty-four'),
        tBut = S.said('But we found'),
        tWrong = S.said('What went'),
        tY = S.said('Yassir sees'),
        tR = S.said('Look at the'),
        tL1 = S.said('The last row has'),
        tL4 = S.said('The second row has four'),
        tSame = S.said('But Talia'),
        tMon = S.said('So the one'),
        tNot = S.said('That is not'),
        tFor = S.said('For the mean'),
        tAdd = S.said('Add up all'),
        tDv = S.said('then divide');
      let s = Board.board(t);
      const mark = (r) => {
        if (t > tFor) return '#BFE8D8';
        if (t > tL1 && r === 5) return '#F6B8B0';
        if (t > tL4 && r === 1) return '#CDE0F2';
        return null;
      };
      s += StemLeaf({ x: X, y: Y, rh: RH, stems: STEMS, rows: ROWS, mark });
      // Talia's row means, in red pencil
      const old = 1 - W.fadeIn(t, tFor - 0.2);
      s += g(
        W.fadeIn(t, tIdea) * old,
        HUD.T(MX, 92, 'mean of the row', { size: 40, fam: 'Inter', weight: 500, fill: W.INK2 }),
      );
      [0, 1, 2, 5].forEach((r, i) => {
        s += g(
          old,
          HUD.timedPill(t, MX, Y + r * RH - 24, String(D.rowMeans[i]), m[i], {
            tone: 'red',
            size: 56,
          }),
        );
      });
      const count = (r, a, txt, tone) =>
        g(old, HUD.timedPill(t, MX - 250, Y + r * RH - 24, txt, a, { tone, size: 46 }));
      s += count(5, tL1, '1 packet', 'dark');
      // the row of stem 2 is long, so its label stands between the leaves and the mean
      s += g(
        old,
        HUD.timedPill(t, MX - 215, Y + RH - 24, '4 packets', tL4, { tone: 'dark', size: 40 }),
      );
      const PX = 1480;
      const pill = (a, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, a, { tone, size, out });
      s += pill(0.6, tFor - 0.1, 110, 'Talia’s idea', 'dark', 60);
      s += pill(tThen, tR - 0.1, 240, '18 + 26 + 32 + 60', 'plain', 58);
      s += pill(tSum, tR - 0.1, 355, '= 136', 'plain', 62);
      s += pill(tDiv, t34 - 0.1, 480, '136 ÷ 4', 'plain', 62);
      s += pill(t34, tR - 0.1, 480, '136 ÷ 4 = 34', 'red', 62);
      s += pill(tBut, tR - 0.1, 610, 'but the mean is 31', 'green', 56);
      s += pill(tR, tSame - 0.1, 290, 'How many in each row?', 'brass', 52);
      s += pill(tSame, tFor - 0.1, 235, 'she counts both rows once', 'red', 50);
      // the balance: one packet against four
      const bal = W.fadeIn(t, tMon) * old;
      const bagAt = (x, y, v) =>
        Draw.bag(x, y, v === 60 ? 0.3 : 0.2, v, {
          small: true,
          fill: v === 60 ? '#E0705F' : undefined,
        });
      s += g(
        bal,
        `<path d="M 1480 510 V 680" stroke="${W.INK}" stroke-width="14"/><path d="M 1170 520 H 1820" stroke="${W.INK}" stroke-width="16" stroke-linecap="round"/><path d="M 1420 690 L 1480 640 L 1540 690 Z" fill="${W.BRASS}" stroke="${W.INK}" stroke-width="6"/>` +
          bagAt(1260, 422, 60) +
          [24, 25, 27, 28].map((v, i) => bagAt(1530 + i * 81, 452, v)).join(''),
      );
      s += pill(tNot, tFor - 0.1, 760, 'not fair!', 'red', 66);
      s += pill(tFor, null, 130, 'every value counts once', 'green', 58);
      s += pill(tAdd, null, 290, 'add up all of the values', 'brass', 54);
      s += pill(tDv, null, 430, 'divide by how many', 'brass', 54);
      s += pill(tDv + 1.2, null, 590, '310 ÷ 10 = 31', 'green', 72);
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, P('stand', 'happy', -10)],
          [tIdea, P('point', 'explaining', -20)],
          [tWrong, P('think', 'puzzled', -10)],
          [tFor, P('stand', 'happy', -10)],
        ]),
        { x: 1270, a: 0.4, h: 240 },
      );
      s += Board.kid(
        t,
        'yassir',
        by(t, [
          [0, P('point', 'explaining', -20)],
          [tFor, P('stand', 'happy', -15)],
        ]),
        { x: 1700, a: tY, h: 240 },
      );
      return s;
    },
  });
})();
