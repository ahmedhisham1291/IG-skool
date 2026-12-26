// Scene 7, the mistake: 12 : 18 : 9 in six bags leaves the rubbers out, so 2 : 3 : 9 is wrong (six
// bags of 9 rubbers need 54). Three bags work for all three: 4 : 6 : 3.
(() => {
  const { slip } = D;
  const { P, by } = Party;
  const W = Work;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tHas = S.said('Ahmed has twelve'),
        tSees = S.said('He sees'),
        t6 = S.said('So he makes'),
        tBut = S.said('But nine rubbers'),
        tWr = S.said('He writes two'),
        tNine = S.said('to nine', tWr),
        tHad = S.said('Hadeer looks'),
        tNeed = S.said('That needs'),
        tOnly = S.said('He only has'),
        tFix = S.said("Let's put it"),
        tBig = S.said('The biggest number'),
        t3 = S.said('So three bags'),
        tIn = S.said('Four pens'),
        tEnd = S.said('The ratio is four');
      let s = Board.board(t, { label: 'A common mistake' });
      s += Party.pack(t, {
        names: slip.names,
        n: slip.n,
        r: 22,
        cols: 9,
        per: 3,
        size: 52,
        R: { x: 80, y: 120, w: 1060, h: 660 },
        show: [tHas, tHas + 0.8, tHas + 1.7],
        steps: [
          [0, 0],
          [t6, slip.tried, ['rubbers']],
          [t3, slip.h],
        ],
        ribbon: tIn + 1,
      });
      s += `<path d="M 1190 90 V 900" stroke="${W.LINE}" stroke-width="3"/>`;
      const out = tFix;
      const wrong = Party.ladder(t, {
        x: 1530,
        y: 260,
        gap: 205,
        rh: 180,
        size: 104,
        divSize: 42,
        names: slip.names,
        nameSize: 34,
        namesAt: tHas,
        rows: [
          { a: tHas + 0.4, v: slip.n },
          { a: tWr, v: slip.wrong, each: [tWr, tWr + 0.7, tNine], bad: [2], out },
          { a: tEnd, v: slip.out, ok: tEnd + 1.8 },
        ]
          .map((r, i) => (i === 2 ? null : r))
          .filter(Boolean),
        divs: t < out ? [{ a: tSees, k: slip.tried, skip: 2 }] : [],
      });
      s += wrong;
      if (t >= out)
        s += Party.ladder(t, {
          x: 1530,
          y: 260,
          gap: 205,
          rh: 180,
          size: 104,
          divSize: 42,
          rows: [
            { a: 0, v: slip.n },
            { a: tEnd, v: slip.out, ok: tEnd + 1.8 },
          ],
          divs: [{ a: tBig + 2.5, k: slip.h }],
        });
      s += Party.ink(t, tBut, 1240, 570, '9 rubbers: not shared', { size: 48, fill: W.RED_D, out });
      s += Party.ink(t, tNeed, 1240, 640, `6 × 9 = ${slip.needs} rubbers`, {
        size: 48,
        fill: W.RED_D,
        out,
      });
      s += Party.ink(t, tOnly, 1240, 710, 'He has 9', { size: 48, fill: W.RED_D, out });
      s += Party.ink(t, tBig, 1240, 570, 'Divides 12, 18 and 9:', { size: 48 });
      s += Party.ink(t, tBig + 2.8, 1240, 645, `the biggest is ${slip.h}`, {
        size: 56,
        fill: W.GREEN_D,
      });
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('present', 'happy', -20)],
          [tSees, P('pointUp', 'smug', -10)],
          [tBut, P('shrug', 'puzzled', -10)],
          [tHad, P('stand', 'surprised', 30)],
          [tNeed, P('stand', 'oops', 30)],
        ]),
        { x: 1330, a: tHas, out: tFix + 0.6 },
      );
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('think', 'thinking', -25)],
          [tNeed, P('point', 'explaining', -25)],
        ]),
        { x: 1690, a: tHad, out: tFix + 0.6 },
      );
      return s;
    },
  });
})();
