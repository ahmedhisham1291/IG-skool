// Scene 4, with me: check two, the scale. Marks 0, 10, 20, 50, 100 with equal gaps (steps 10, 10,
// 30, 50): a bar for 20 reaches 2 gaps and one for 100 reaches 4, so 100 looks twice 20 when it is
// 5 times. Fix: 0, 20, ..., 100. Check three, the labels: no title, no bar labels, no units:
// "forty what?".
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const U = D.uneven;
  const VALS = [20, 100];
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  // Two bars (20 and 100) on an axis box o, heights from hOf(v) in px, grown by g(i).
  function pair(t, o, hOf, g, labelAt) {
    let s = '';
    VALS.forEach((v, i) => {
      const h = hOf(v) * K.clamp(g(i));
      const x = o.x + 90 + i * 220;
      if (h > 0)
        s += `<rect x="${x}" y="${o.y - h}" width="140" height="${h}" fill="${Ch.COL[i]}" stroke="${W.INK}" stroke-width="3"/>`;
      s += ink(t, labelAt + i * 0.4, x + 70, o.y + 50, String(v), J(40));
    });
    return s;
  }
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tScale = S.said('Check two'),
        tMarks = S.said('these marks up the axis'),
        tWrong = S.said('What is wrong'),
        tSteps = S.said('Look at the steps'),
        tEqual = S.said('Equal gaps must stand'),
        tOn = S.said('On his axis'),
        tTwice = S.said('So one hundred looks'),
        tReally = S.said('Really, it is five'),
        tFix = S.said('Fix it with equal steps'),
        tLabels = S.said('Check three'),
        tFinds = S.said('Layla finds a third'),
        tForty = S.said('One bar reaches forty'),
        tWhat = S.said('Forty what'),
        tNobody = S.said('Nobody can tell'),
        tNeeds = S.said('A bar chart needs');
      const part2 = t > tLabels - 0.2;
      const dx = 300 * (1 - W.fadeIn(t, tFix - 0.6, 0.8));
      let s = Board.board(t, { label: part2 ? 'Check 3: the labels' : 'Check 2: the scale' });
      s += HUD.banner(t, 0.3, 'Your go, with me', { size: 64, y: 480, x: 960, out: tScale + 1.0 });
      // check two: the uneven scale, then the fixed one
      const k1 = W.fadeIn(t, tScale + 0.8, 0.5) * (1 - W.fadeIn(t, tLabels - 0.2, 0.5));
      if (k1 > 0) {
        const o = { ...Ch.BIG, x: 330, y: 800, w: 520, h: 540, marks: U.marks, ts: 40 };
        o.markFill = (i) => (t > tSteps && i > 2 ? W.RED_D : W.INK2);
        let a = ink(t, tMarks, 590, 180, "Yassin's axis", { anchor: 'middle', ...J(52, W.RED_D) });
        a += Ch.axes(o, W.fadeIn(t, tMarks, 0.5));
        const gap = o.h / (U.marks.length - 1);
        // the steps between the marks
        U.steps.forEach((st, i) => {
          a += ink(t, tSteps + 0.4 + i * 0.5, o.x - 100, o.y - gap * (i + 0.5) + 14, `+${st}`, {
            anchor: 'end',
            fam: 'Jost',
            weight: 600,
            size: 40,
            fill: i > 1 ? W.RED_D : W.BRASS_D,
          });
        });
        // bars for 20 and 100 on that axis, with how many gaps each reaches
        const gOn = (i) => K.ease.io(K.prog(t, tOn + 0.3 + i * 1.6, 0.8));
        a += pair(t, o, (v) => gap * U.gaps(v), gOn, tOn + 0.3);
        VALS.forEach((v, i) => {
          a += ink(
            t,
            tOn + 1.0 + i * 1.6,
            o.x + 160 + i * 220,
            o.y - gap * U.gaps(v) - 20,
            `${U.gaps(v)} gaps`,
            {
              anchor: 'middle',
              ...J(40, W.BRASS_D),
            },
          );
        });
        // the middle: what it looks like and what it really is
        a += ink(t, tTwice, 1060, 430, `looks × ${U.looks}`, {
          anchor: 'middle',
          ...J(64, W.RED_D),
        });
        a += ink(t, tReally, 1060, 530, `really × ${U.really}`, {
          anchor: 'middle',
          ...J(64, W.GREEN_D),
        });
        a += HUD.timedPill(t, 1060, 640, 'Equal gaps = equal steps', tEqual, {
          tone: 'brass',
          size: 34,
        });
        // centred on the board until the fixed axis comes in beside it
        a = `<g transform="translate(${dx.toFixed(1)},0)">${a}</g>`;
        // the fixed axis
        const f = { ...Ch.BIG, x: 1340, y: 800, w: 480, h: 540, max: 100, tick: 20, ts: 40 };
        const kf = W.fadeIn(t, tFix, 0.5);
        if (kf > 0) {
          a += ink(t, tFix, 1580, 180, 'Equal steps', { anchor: 'middle', ...J(52, W.GREEN_D) });
          a += Ch.axes(f, kf);
          a += pair(
            t,
            f,
            (v) => (f.h * v) / f.max,
            (i) => K.ease.io(K.prog(t, tFix + 1.5 + i * 0.5, 0.8)),
            tFix + 1.5,
          );
          a += ink(t, tFix + 2.6, 1580, 905, `${U.really} times as big ✓`, {
            anchor: 'middle',
            ...J(44, W.GREEN_D),
          });
        }
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      // check three: the labels
      const k2 = W.fadeIn(t, tLabels, 0.5);
      if (k2 > 0) {
        const o = { ...Ch.BIG, x: 260, y: 780, w: 900, h: 560, max: 50, tick: 10, ts: 40 };
        let a = Ch.axes(o, W.fadeIn(t, tFinds, 0.5));
        a += Ch.bars(
          o,
          [25, 40, 30],
          (i) => W.fadeIn(t, tFinds + 0.6 + i * 0.3, 0.6),
          () => Ch.COL[3],
        );
        [
          ['no title', '✗  no title'],
          ['no labels', '✗  no labels under the bars'],
          ['no units', '✗  no units'],
        ].forEach(([w, txt], i) => {
          a += ink(t, S.said(w, tFinds), 1260, 250 + i * 90, txt, J(48, W.RED_D));
        });
        if (t > tForty) {
          const kk = W.fadeIn(t, tForty, 0.5),
            y = Ch.yOf(o, 40);
          a += `<path d="M ${o.x} ${y} H ${o.x + o.w}" stroke="${W.BRASS}" stroke-width="5" stroke-dasharray="12 8" opacity="${kk.toFixed(3)}"/>`;
        }
        a += HUD.timedPill(t, 1540, 560, '40 what?', tWhat, { tone: 'sky', size: 56 });
        a += ink(t, S.said('Cups, pounds'), 1540, 680, 'cups?  pounds?  students?', {
          anchor: 'middle',
          size: 44,
          fill: W.INK2,
        });
        a += ink(t, tNeeds, 960, 905, 'A bar chart needs: a title, labelled axes, units.', {
          anchor: 'middle',
          ...J(52, W.GREEN_D),
        });
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      // one small kid at a time
      const yPose = by(t, [
        [0, P('present', 'proud', 20)],
        [tWrong, P('think', 'puzzled', 15)],
      ]);
      s += Board.kid(t, 'yassin', yPose, { x: 1060 + dx, a: tMarks, out: tTwice - 0.3 });
      s += Board.kid(
        t,
        'layla',
        by(t, [
          [0, P('present', 'explaining', -25)],
          [tNobody, P('shrug', 'deadpan', -15)],
        ]),
        {
          x: 1800,
          a: tFinds,
          out: tNeeds - 0.3,
        },
      );
      return s;
    },
  });
})();
