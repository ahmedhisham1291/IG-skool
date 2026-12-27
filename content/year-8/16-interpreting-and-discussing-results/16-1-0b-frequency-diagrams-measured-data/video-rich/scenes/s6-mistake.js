// Scene 6, the common mistake: Eslam puts exactly 10 in 10 < t ≤ 15. His bars say 4 + 4 = 8 friends
// got up in ten minutes or less, the list says 9. The sign decides; some questions put the line
// under the first sign.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, by, ink, g, sum } = St;
  const X0 = 130,
    WD = 245,
    FLOOR = 760,
    BH = 108;
  const right = BL.rank(D.classOf),
    wrong = BL.rank(D.wrongOf);
  const TEN = D.times.indexOf(10);
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tPro = S.said('The friend with'),
        tPut = S.said('Eslam puts'),
        tAsk = S.said('Then Hadeer'),
        tHow = S.said('How many friends'),
        tRead = S.said('Eslam reads'),
        tS = S.said('Four plus four'),
        t8 = S.said('is eight'),
        tList = S.said('Hadeer looks'),
        t9 = S.said('counts nine'),
        tMiss = S.said('One friend is'),
        tLook = S.said('Look at the sign'),
        tTen = S.said('Ten is less'),
        tNo = S.said('No line under'),
        tNot = S.said('So ten is not'),
        tMove = S.said('Move the block'),
        tNow = S.said('Now four plus'),
        t9b = S.said('is nine', tNow),
        tOk = S.said('Correct'),
        tWhen = S.said('When a value'),
        tClear = tWhen + 0.9,
        tLine = S.said('look for the line'),
        tCare = S.said('And be careful'),
        tSome = S.said('Some questions'),
        tThen = S.said('Then the wall'),
        tAlw = S.said('So always');
      const mv = K.ease.io(K.prog(t, tMove + 0.1, 1.1));
      const col = (c) => X0 + WD * (c + 0.5);
      let a = '';
      D.times.forEach((v, i) => {
        const c1 = D.wrongOf[i],
          c2 = D.classOf[i];
        const y1 = FLOOR - wrong[i] * BH,
          y2 = FLOOR - right[i] * BH;
        const isTen = i === TEN;
        const inn = isTen ? K.pop(t, tPut + 0.4, 0.8) : W.fadeIn(t, 0.7 + i * 0.1);
        // a block above the ten in its wrong pile waits for it, so nothing floats
        const x = K.lerp(col(c1), col(c2), mv),
          y = K.lerp(y1, y2, mv) - (isTen ? 170 * Math.sin(Math.PI * mv) + (1 - inn) * 200 : 0);
        const lit = t > tRead && t < tLook && c1 < 2;
        const count = t > tNow && t < tClear && c2 < 2;
        a += BL.block(x, y, WD, BH, v, {
          size: 64,
          k: inn,
          col:
            isTen && !(count && mv === 1)
              ? t > tMiss && mv < 1
                ? BL.RED
                : BL.GOLD
              : lit || count
                ? '#D8EBC8'
                : BL.COL,
        });
      });
      a += `<path d="M ${X0 - 30} ${FLOOR} H ${X0 + 4 * WD + 40}" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>`;
      for (let i = 0; i <= 4; i++) {
        const hot = i === 2 && t > tPro && t < tClear;
        a += `<path d="M ${X0 + i * WD} ${FLOOR} v 18" stroke="${W.INK}" stroke-width="6"/>`;
        a += HUD.T(X0 + i * WD, FLOOR + 72, String(i * 5), {
          size: hot ? 72 : 52,
          fill: hot ? W.RED_D : W.INK2,
        });
      }
      a += HUD.T(X0 + 2 * WD, FLOOR + 146, 'Time, t (minutes)', {
        fam: 'Inter',
        weight: 500,
        size: 42,
        fill: W.INK2,
      });
      let s = Board.board(t, { label: t < tMove ? 'Eslam’s diagram' : 'Put it right' });
      s += g(1 - W.fadeIn(t, tClear, 0.4), a);
      const RX = 1180;
      const on = (at, out, body) => g(W.fadeIn(t, at) * (1 - W.fadeIn(t, out, 0.35)), body);
      s += HUD.timedPill(t, 1520, 180, 'exactly 10 minutes', tPro, {
        tone: 'red',
        size: 56,
        out: tAsk - 0.2,
      });
      s += on(
        tHow,
        tLook - 0.2,
        HUD.T(RX, 150, 'How many friends got up', { size: 54, anchor: 'start' }) +
          HUD.T(RX, 222, 'in 10 minutes or less?', { size: 54, anchor: 'start' }),
      );
      s += ink(t, tRead, RX, 340, 'Eslam’s bars', { size: 46, fill: W.INK2, out: tLook - 0.2 });
      s += sum(
        t,
        RX,
        436,
        [
          [tS, `${D.wrongFreq[0]} + ${D.wrongFreq[1]}`],
          [t8, `= ${D.wrongFreq[0] + D.wrongFreq[1]}`, W.RED_D],
        ],
        { size: 96, out: tLook - 0.2 },
      );
      s += ink(t, tList, RX, 550, 'Hadeer’s list', { size: 46, fill: W.INK2, out: tLook - 0.2 });
      s += ink(t, t9, RX, 646, '9', { j: 1, size: 96, fill: W.GREEN_D, out: tLook - 0.2 });
      s += HUD.timedPill(t, 1530, 612, '1 friend is missing!', tMiss, {
        tone: 'red',
        size: 48,
        out: tLook - 0.2,
      });
      // the sign of the wrong class
      s += on(
        tLook,
        tMove - 0.1,
        Signs(t, 1480, 260, 116, W.INK, [
          ['10', tLook],
          ['<', tLook, [tNo, 1e6, '#FBEAEA', W.RED_D]],
          ['t', tLook],
          ['≤', tLook],
          ['15', tLook],
        ]),
      );
      s += HUD.timedPill(t, 1500, 390, 'no line under it', tNo, {
        tone: 'red',
        size: 56,
        out: tMove - 0.1,
      });
      s += HUD.timedPill(t, 1500, 510, '10 is not allowed here', tNot, {
        tone: 'red',
        size: 52,
        out: tMove - 0.1,
      });
      s += HUD.timedPill(t, 1500, 190, '10 goes in 5 < t ≤ 10', tMove + 0.3, {
        tone: 'green',
        size: 58,
        out: tClear,
      });
      s += sum(
        t,
        RX + 60,
        400,
        [
          [tNow, `${D.freq[0]} + ${D.freq[1]}`],
          [t9b, `= ${D.freq[0] + D.freq[1]} ✓`, W.GREEN_D],
        ],
        { size: 104, out: tClear },
      );
      // two ways to write the line
      const rule = (at, x, parts, l1, l2, c, tint) =>
        g(
          W.fadeIn(t, at),
          `<rect x="${x - 400}" y="250" width="800" height="430" rx="28" fill="${tint}" stroke="${c}" stroke-width="5"/>` +
            Signs(
              t,
              x,
              424,
              124,
              c,
              parts.map((p) => [p, at, p === '≤' && [at, 1e6, '#FFFFFF', c]]),
            ) +
            HUD.T(x, 560, l1, { size: 52 }) +
            HUD.T(x, 636, l2, { size: 52, fill: c }),
        );
      s += rule(
        tLine,
        500,
        ['5', '<', 't', '≤', '10'],
        'line under the second sign',
        '10 is in, 5 is out',
        W.SKY_D,
        W.SKY_L,
      );
      s += rule(
        tSome,
        1410,
        ['5', '≤', 't', '<', '10'],
        'line under the first sign',
        '5 is in, 10 is out',
        W.BRASS_D,
        W.BRASS_L,
      );
      const top = (at, out, txt, tone) =>
        HUD.timedPill(t, 960, 150, txt, at, { tone, size: 64, out });
      s += top(tClear + 0.3, tCare - 0.1, 'On the wall? Look for the line', 'dark');
      s += top(tCare, tThen - 0.1, 'Be careful!', 'red');
      s += top(tThen, tAlw - 0.1, 'Now 10 belongs to the next class', 'brass');
      s += top(tAlw, null, 'Always read the signs', 'dark');
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('think', 'thinking', -15)],
          [tRead, P('point', 'happy', -15)],
          [tMiss, P('shrug', 'oops', -15)],
          [tNow, P('stand', 'happy', -15)],
          [tOk, P('celebrate', 'happy', -15)],
        ]),
        { x: 1690, a: 0.5, out: tClear, h: 235 },
      );
      s += Board.kid(t, 'hadeer', P('point', 'happy', 0), { x: 960, a: tClear + 0.3, h: 230 });
      return s;
    },
  });
})();
