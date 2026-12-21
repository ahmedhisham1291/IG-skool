// Scene 4, with me: check two, the scale. Marks 0, 10, 20, 50, 100 with equal gaps (steps 10, 10,
// 30, 50): a bar for 20 reaches 2 gaps and one for 100 reaches 4, so 100 looks twice 20 when it is
// 5 times. Fix: 0, 20, ..., 100. Check three, the labels: no title, no bar labels, no units:
// "forty what?".
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const U = D.uneven;
  const VALS = [20, 100];
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tScale = S.said('Check two'),
        tMarks = S.said('these marks up the axis'),
        tGaps = S.said('The gaps between them'),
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
      const poses = {
        layla: by(t, [
          [0, P('stand', 'listening', 15)],
          [tFinds, P('present', 'explaining', 55)],
          [tNobody, P('shrug', 'deadpan', 15)],
          [tNeeds, P('armsFolded', 'determined', 15)],
        ]),
        yassin: by(t, [
          [0, P('present', 'proud', 55)],
          [tWrong(S), P('think', 'puzzled', 10)],
          [tFix, P('stand', 'listening', 10)],
          [tWhat, P('think', 'thinking', 10)],
        ]),
        youssef: by(t, [
          [0, P('armsFolded', 'listening', -20)],
          [tSteps, P('count', 'explaining', -20)],
          [tFix, P('stand', 'listening', -20)],
          [tNobody, P('shrug', 'puzzled', -20)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.6, 1.4, -4.6], to: [-0.4, 1.45, -5.0] });
      s += W.sheet(1020, 40, 840, 880, W.fadeIn(t, 0.2, 0.5));
      s += HUD.banner(t, 0.3, 'Your go, with me', { size: 54, y: 120, x: 540, out: tScale + 1.2 });
      // check two: the uneven scale, then the fixed one
      const k1 = 1 - W.fadeIn(t, tLabels - 0.2, 0.5);
      if (k1 > 0) {
        let a = W.head(1060, 96, 'Check 2', 'The scale', W.fadeIn(t, tScale, 0.4), { size: 40 });
        // Yassin's axis: the marks with equal gaps
        const o = {
          x: 1200,
          y: 760,
          w: 240,
          h: 440,
          marks: U.marks,
          markFill: (i) => (t > tSteps && i > 2 ? W.RED_D : W.INK2),
        };
        a += ink(t, tMarks, 1100, 252, "Yassin's axis", { size: 26, fill: W.RED_D, weight: 600 });
        a += Ch.axes(o, W.fadeIn(t, tMarks, 0.5));
        const gap = o.h / (U.marks.length - 1);
        // the steps between the marks
        U.steps.forEach((st, i) => {
          a += ink(t, tSteps + 0.4 + i * 0.5, o.x - 66, o.y - gap * (i + 0.5) + 8, `+${st}`, {
            anchor: 'end',
            size: 22,
            fill: i > 1 ? W.RED_D : W.INK2,
          });
        });
        // bars for 20 and 100 on that axis
        const kb = W.fadeIn(t, tOn, 0.5);
        if (kb > 0)
          VALS.forEach((v, i) => {
            const h = gap * U.gaps(v) * K.ease.io(K.prog(t, tOn + 0.3 + i * 1.6, 0.8));
            const x = o.x + 40 + i * 120;
            a += `<rect x="${x}" y="${o.y - h}" width="80" height="${h}" fill="${Ch.COL[i]}" stroke="${W.INK}" stroke-width="2"/>`;
            a += ink(t, tOn + 0.3 + i * 1.6, x + 40, o.y + 34, String(v), {
              anchor: 'middle',
              size: 24,
              weight: 600,
            });
            a += ink(t, tOn + 1.0 + i * 1.6, x + 40, o.y - h - 14, `${U.gaps(v)} gaps`, {
              anchor: 'middle',
              size: 22,
              fill: W.BRASS_D,
            });
          });
        a += ink(t, tTwice, 1090, 850, `looks ${U.looks} times as big`, {
          size: 26,
          fill: W.RED_D,
          weight: 600,
        });
        // the fixed axis
        const f = { x: 1560, y: 760, w: 260, h: 440, max: 100, tick: 20 };
        const kf = W.fadeIn(t, tFix, 0.5);
        if (kf > 0) {
          a += ink(t, tFix, 1500, 230, 'Equal steps', { size: 26, fill: W.GREEN_D, weight: 600 });
          a += Ch.axes(f, kf);
          VALS.forEach((v, i) => {
            const h = (f.h * v * K.ease.io(K.prog(t, tFix + 1.5 + i * 0.5, 0.8))) / f.max;
            const x = f.x + 40 + i * 120;
            a += `<rect x="${x}" y="${f.y - h}" width="80" height="${h}" fill="${Ch.COL[i]}" stroke="${W.INK}" stroke-width="2"/>`;
            a += ink(t, tFix + 1.5, x + 40, f.y + 34, String(v), {
              anchor: 'middle',
              size: 24,
              weight: 600,
            });
          });
          a += ink(t, tFix + 2.6, 1520, 850, `${U.really} times as big ✓`, {
            size: 26,
            fill: W.GREEN_D,
            weight: 600,
          });
        }
        a += HUD.timedPill(t, 1440, 175, 'Equal gaps = equal steps', tEqual, {
          tone: 'brass',
          size: 28,
        });
        a += ink(t, tReally, 1090, 890, `really ${U.really} times`, {
          size: 26,
          fill: W.GREEN_D,
          weight: 600,
          out: tFix,
        });
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      // check three: the labels
      const k2 = W.fadeIn(t, tLabels, 0.5);
      if (k2 > 0) {
        const o = { x: 1180, y: 700, w: 520, h: 400, max: 50, tick: 10 };
        let a = W.head(1060, 96, 'Check 3', 'The labels', 1, { size: 40 });
        a += Ch.axes(o, W.fadeIn(t, tFinds, 0.5));
        a += Ch.bars(
          o,
          [25, 40, 30],
          (i) => W.fadeIn(t, tFinds + 0.6 + i * 0.3, 0.6),
          () => Ch.COL[3],
        );
        a += ink(t, S.said('no title', tFinds), 1100, 210, '✗ no title', {
          size: 26,
          fill: W.RED_D,
          weight: 600,
        });
        a += ink(t, S.said('no labels', tFinds), 1290, 210, '✗ no labels under the bars', {
          size: 26,
          fill: W.RED_D,
          weight: 600,
        });
        a += ink(t, S.said('no units', tFinds), 1650, 210, '✗ no units', {
          size: 26,
          fill: W.RED_D,
          weight: 600,
        });
        if (t > tForty) {
          const kk = W.fadeIn(t, tForty, 0.5),
            y = Ch.yOf(o, 40);
          a += `<path d="M ${o.x} ${y} H ${o.x + o.w}" stroke="${W.BRASS}" stroke-width="3" stroke-dasharray="8 6" opacity="${kk.toFixed(3)}"/>`;
        }
        a += HUD.timedPill(t, 1300, 780, '40 what?', tWhat, { tone: 'sky', size: 36 });
        a += ink(t, S.said('Cups, pounds'), 1450, 790, 'cups?  pounds?  students?', {
          anchor: 'start',
          size: 28,
          fill: W.INK2,
        });
        a += ink(t, tNeeds, 1060, 880, 'A bar chart needs: a title, labelled axes, units.', {
          fam: 'Jost',
          weight: 600,
          size: 32,
          fill: W.GREEN_D,
        });
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
  function tWrong(S) {
    return S.said('What is wrong');
  }
})();
