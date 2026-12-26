// Scene 5, the common mistakes, on the Falcons' row for stem 5 (52, 54, 57, 58): leaves written the
// wrong way round (the biggest next to the stem), the row read backwards (85 for 58), and the
// smaller range taken for the better times.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const F = D.falcons;
  const right = F.row(5), // from the stem outwards
    wrong = [...right].reverse();
  const CX = 1010;
  // One row, its leaves to the left of the stem; order[i] is the leaf i places from the stem.
  function row(t, y, order, col, at, stemAt, ringAt) {
    let s = g(
      W.fadeIn(t, stemAt),
      `<path d="M ${CX - 62} ${y - 88} V ${y + 26} M ${CX + 62} ${y - 88} V ${y + 26}" stroke="${W.INK}" stroke-width="5"/>` +
        HUD.T(CX, y, '5', { size: 100 }),
    );
    order.forEach(
      (v, i) =>
        (s += g(
          W.fadeIn(t, at[order.length - 1 - i]),
          HUD.T(CX - 130 - i * 120, y, String(v), { size: 100, fill: col }),
        )),
    );
    return (
      s +
      g(
        W.fadeIn(t, ringAt),
        `<circle cx="${CX - 130}" cy="${y - 34}" r="56" fill="none" stroke="${col}" stroke-width="6"/>`,
      )
    );
  }
  const verdict = (t, at, y, mark, txt, col) =>
    g(
      W.fadeIn(t, at),
      HUD.T(1150, y - 4, mark, { fam: 'Inter', size: 72, fill: col }) +
        HUD.T(1210, y - 14, txt, { anchor: 'start', size: 50, fill: col }),
    );
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tTimes = S.said('The times are'),
        tW = S.said('He writes two'),
        tBig = S.said('That puts'),
        tFix = S.said('On the left, the smallest'),
        tRow = S.said('So the row is'),
        tRead = S.said('Then he reads'),
        tE = S.said('Eight, line'),
        t85 = S.said('Eighty-five'),
        tNo = S.said('No. The stem'),
        t58 = S.said('it is fifty-eight'),
        tMore = S.said('One more'),
        tSays = S.said('we have the smaller'),
        tOnly = S.said('The range only'),
        tUse = S.said('To say who');
      // left to right, as the voice says them
      const inTurn = (words, from) => words.map((w) => S.said(w, from));
      let s = Board.board(t, { label: 'Common mistakes' });
      const k1 = 1 - W.fadeIn(t, tMore - 0.2, 0.4);
      if (k1 > 0) {
        let a = ink(t, 0.4, 90, 170, 'Falcons, stem 5:', { j: 1, size: 60, fill: W.SKY_D });
        a += ink(t, tTimes, 580, 170, `${F.ordered.filter((v) => v >= 50).join(', ')} seconds`, {
          j: 1,
          size: 60,
        });
        a += row(
          t,
          330,
          wrong,
          W.RED_D,
          inTurn(['two', 'four', 'seven', 'eight'], tW),
          S.said('then the stem', tW),
          tBig,
        );
        a += verdict(t, tBig, 330, '✗', 'biggest next to the stem', W.RED_D);
        a += row(
          t,
          520,
          right,
          W.GREEN_D,
          inTurn(['eight', 'seven', 'four', 'two'], tRow),
          S.said('then the stem', tRow),
          S.said('then the stem', tRow),
        );
        a += verdict(t, tFix, 520, '✓', 'smallest next to the stem', W.GREEN_D);
        // reading 8 | 5
        a += g(
          W.fadeIn(t, tRead),
          `<path d="M 300 600 H 1820" stroke="${W.LINE}" stroke-width="4"/>`,
        );
        a += g(
          W.fadeIn(t, tE),
          HUD.T(420, 760, '8', { size: 120, fill: W.SKY_D }) +
            `<path d="M 475 660 V 786" stroke="${W.INK}" stroke-width="6"/>` +
            HUD.T(530, 760, '5', { size: 120 }),
        );
        const small = { fam: 'Inter', weight: 500, size: 40 };
        a += g(
          W.fadeIn(t, tNo),
          HUD.T(410, 840, 'units', { ...small, fill: W.SKY_D }) + HUD.T(545, 840, 'tens', small),
        );
        a += g(
          W.fadeIn(t, t85),
          HUD.T(730, 755, '85 seconds', { anchor: 'start', size: 84, fill: W.RED_D }),
        );
        a += g(
          W.fadeIn(t, tNo),
          `<path d="M 720 728 h ${(HUD.tw('85 seconds', 84) + 20).toFixed(0)}" stroke="${W.RED_D}" stroke-width="9" stroke-linecap="round"/>`,
        );
        a += g(
          W.fadeIn(t, t58),
          HUD.T(1240, 755, `${F.max} seconds`, { anchor: 'start', size: 100, fill: W.GREEN_D }),
        );
        a += ink(t, tNo, 730, 868, 'The stem is always the tens.', { j: 1, size: 56 });
        s += g(k1, a);
      }
      s += HUD.timedPill(t, 960, 220, '“Smaller range, so better times!”', tSays, {
        tone: 'red',
        size: 66,
      });
      s += g(
        W.fadeIn(t, tOnly - 0.3),
        HUD.T(1660, 246, '✗', { fam: 'Inter', size: 96, fill: W.RED_D }),
      );
      s +=
        ink(t, tOnly, 330, 440, 'Range', { j: 1, size: 88, fill: W.BRASS_D }) +
        ink(t, tOnly + 0.6, 720, 440, 'spread: consistent or varied', { j: 1, size: 72 });
      s +=
        ink(t, tUse, 330, 620, 'Average', { j: 1, size: 88, fill: W.SKY_D }) +
        ink(t, tUse + 0.6, 720, 620, 'who is faster', { j: 1, size: 72 });
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, H('pencil', 'happy', 25)],
          [tBig, P('think', 'puzzled', 25)],
          [tRow, H('pencil', 'determined', 25)],
          [t85, P('celebrate', 'surprised', 25)],
          [tNo, P('stand', 'oops', 25)],
          [tSays, P('point', 'smug', 25)],
          [tOnly, P('stand', 'oops', 25)],
        ]),
        { x: 170, a: 0.3 },
      );
      return s;
    },
  });
})();
