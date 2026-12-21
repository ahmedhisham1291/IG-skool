// Scene 2, counted data, in the classroom: the goals 0 to 19 in four equal classes (0–4, 5–9,
// 10–14, 15–19), every value in exactly one class (9 in 5–9, 10 in 10–14); the tally (12, 3 and 7
// first, then the rest); the frequencies 7, 11, 8 and 4, which add up to 30; the bars one at a
// time, the same width with equal gaps (discrete data); then the title, axis labels and scale.
(() => {
  const { ease, prog, mix, lerp } = K;
  const W = Work;
  const { C, f, text, show, tally, check, line, cross, brace } = Kit;
  const G = D.goals;
  const LBL = G.classes.map(([a, b]) => `${a}–${b}`);
  const SX = 600,
    SY = 40,
    SW = 1260,
    SH = 860;
  const TX0 = 660,
    TP = 61,
    TY = 400; // the strip of values 0 to 19
  const tileX = (v) => TX0 + 25 + v * TP;
  const chart = Chart({
    x: 1300,
    y: 760,
    w: 520,
    h: 420,
    max: 12,
    tick: 2,
    n: 4,
    mode: 'gaps',
    labels: LBL,
    xTitle: 'Number of goals',
    yTitle: 'Frequency',
    title: 'Goals scored this season',
    tickSize: 24,
    labelSize: 26,
    valueSize: 30,
  });

  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tGoals = S.said('The goals go'),
        tCls = ['zero to four,', 'five to nine,', 'ten to fourteen,', 'fifteen to nineteen.'].map(
          (p) => S.said(p, tGoals),
        ),
        tEach = S.said('Each class holds'),
        tEqual = S.said('class intervals are equal'),
        tExact = S.said('And every value'),
        tNine = S.said('Nine goes'),
        tTen = S.said('Ten goes'),
        tTally = S.said('Now tally'),
        tFirst = [S.said('Twelve goals'), S.said('Three goals'), S.said('Seven goals')],
        tFreq = S.said('The frequencies'),
        tCheck = S.said('Check'),
        tThirty = S.said('thirty', tCheck),
        tBars = S.said('Now the bars'),
        tCounted = S.said('Goals are counted'),
        tHalf = S.said('never nine and a half'),
        tDiscrete = S.said('That is discrete'),
        tWidth = S.said('So the bars'),
        tGaps = S.said('equal gaps'),
        tLast = S.said('Last'),
        tTitle = S.said('a title'),
        tLabel = S.said('a label'),
        tScale = S.said('a sensible scale'),
        tDone = S.said('Done');
      const tF = [];
      ['seven', 'eleven', 'eight', 'four'].forEach((w, i) =>
        tF.push(S.said(w, i ? tF[i - 1] + 0.05 : tFreq)),
      );
      const tBar = [
        'Zero to four goes',
        'Five to nine, up',
        'Ten to fourteen, eight',
        'Fifteen to nineteen, four',
      ].map((p) => S.said(p, tBars));
      const rest0 = S.end('Seven goals: five to nine') + 0.1,
        rest1 = Math.max(rest0 + 1.2, tF[0] - 0.15);

      // the classroom and the kids
      const k1 = ease.io(prog(t, 0, S.dur));
      const Cm = W3.cam({
        pos: mix([-0.5, 1.7, -6.9], [-0.6, 1.6, -6.4], k1),
        tgt: [-0.5, 1.1, 3],
        fov: 42,
        cx: 300,
        cy: 470,
      });
      const R = Pl.classroom(Cm, t);
      const mk = Kids.holding('marker');
      const hPose =
        t < tTally
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 35 }
          : t < tFreq
            ? { ...Cast.pose('count'), face: 'determined', turn: 40 }
            : t < tBars
              ? { ...mk, face: 'happy', turn: 40 }
              : t < tLast
                ? { ...Cast.pose('think'), face: 'listening', turn: 30 }
                : { ...Cast.pose('thumbsUp'), face: 'proud', turn: 30 };
      const yPose =
        t < tNine
          ? { ...Cast.pose('think'), face: 'thinking', turn: 25 }
          : t < tTally
            ? { ...Cast.pose('point'), face: 'explaining', turn: 35 }
            : t > tHalf - 0.2 && t < tDiscrete + 0.6
              ? { ...Cast.pose('shrug'), face: 'puzzled', turn: 25 }
              : { ...Cast.pose('stand'), face: 'listening', turn: 25 };
      const ePose =
        t < tCounted
          ? { ...Cast.pose('handsOnHips'), face: 'listening', turn: 30 }
          : t < tWidth
            ? { ...Cast.pose('armsFolded'), face: 'smug', turn: 20 }
            : { ...Cast.pose('stand'), face: 'listening', turn: 25 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(Cm, 'hadeer', -1.35, 0.6, t, hPose),
          Kids.at(Cm, 'youssef', -0.45, 0.1, t, yPose),
          Kids.at(Cm, 'eslam', 0.4, 0.7, t, ePose),
        ]);
      s += W.sheet(SX, SY, SW, SH, 1);
      const step = t < tTally - 0.3 ? 1 : t < tBars - 0.3 ? 2 : 3;
      const title = ['Group the data into classes', 'Tally, then count', 'Draw the bars'][step - 1];
      const hk = W.fadeIn(t, step === 1 ? 0 : step === 2 ? tTally - 0.3 : tBars - 0.3, 0.5);
      s += W.head(SX + 50, SY + 64, `Step ${step} · goals are counted data`, title, hk, {
        size: 44,
      });

      // ---- step 1: the values 0 to 19 and their classes
      const aOut = 1 - W.fadeIn(t, tTally - 0.4, 0.4);
      if (aOut > 0 && t >= tGoals - 0.2) {
        let a = text(TX0, TY - 70, 'every possible number of goals', {
          size: 24,
          fam: 'Inter',
          anchor: 'start',
          fill: W.INK2,
          op: W.fadeIn(t, tGoals, 0.5),
        });
        for (let v = 0; v < 20; v++) {
          const k = W.fadeIn(t, tGoals + v * 0.06, 0.35);
          const cls = G.classOf(v),
            on = t >= tCls[cls];
          const hiV = (v === 9 && t >= tNine) || (v === 10 && t >= tTen);
          a += `<rect x="${tileX(v) - 25}" y="${TY - 30}" width="50" height="56" rx="12" fill="${hiV ? C.brassSoft : on && cls % 2 === 0 ? C.skySoft : '#FFFFFF'}" stroke="${hiV ? C.brass : W.LINE}" stroke-width="${hiV ? 3 : 2}" opacity="${k.toFixed(3)}"/>`;
          a += text(tileX(v), TY + 9, String(v), { size: 28, fam: 'Inter', op: k });
        }
        G.classes.forEach(([lo, hi], i) => {
          const k = W.fadeIn(t, tCls[i], 0.5);
          if (k <= 0) return;
          const xm = (tileX(lo) + tileX(hi)) / 2;
          a += brace(tileX(lo) - 22, tileX(hi) + 22, TY + 62, { op: k });
          a += text(xm, TY + 124, LBL[i], { size: 40, weight: 600, op: k });
          a += text(xm, TY + 164, '5 values', {
            size: 24,
            fam: 'Inter',
            fill: W.BRASS_D,
            op: W.fadeIn(t, tEach + 0.3 + i * 0.15, 0.4),
          });
        });
        const dk = W.fadeIn(t, tExact, 0.5);
        for (let i = 1; i < 4; i++) {
          const x = tileX(G.classes[i][0]) - TP / 2;
          a += line(x, TY - 44, x, TY + 40, {
            stroke: C.brass,
            sw: 4,
            op: dk,
            k: ease.io(prog(t, tExact, 0.6)),
          });
        }
        a += show(
          dk,
          text(SX + SW / 2, TY + 250, 'Each value fits in exactly one class.', {
            size: 32,
            fam: 'Inter',
            fill: W.INK2,
          }),
        );
        [
          [9, tNine, 1],
          [10, tTen, 2],
        ].forEach(([v, at, cls]) => {
          const k = W.fadeIn(t, at + 0.3, 0.5);
          if (k > 0)
            a += show(
              k,
              text(tileX(v) + (v === 9 ? -12 : 12), TY - 50, `${v} → ${LBL[cls]}`, {
                size: 30,
                weight: 600,
                anchor: v === 9 ? 'end' : 'start',
                fill: W.BRASS_D,
              }),
            );
        });
        s += show(aOut, a);
      }
      s += HUD.timedPill(t, SX + SW / 2, 770, 'Equal class intervals: 5 values each', tEqual, {
        tone: 'brass',
        size: 32,
        out: tTally - 0.5,
      });

      // ---- step 2 and 3: the tally, then the table moves left for the bars
      const bIn = W.fadeIn(t, tTally - 0.2, 0.5);
      if (bIn > 0) {
        const when = G.list.map((_, i) =>
          i < 3 ? tFirst[i] + 0.5 : rest0 + ((i - 3) * (rest1 - rest0)) / 27,
        );
        const counts = [0, 0, 0, 0],
          last = [0, 0, 0, 0];
        G.list.forEach((g, i) => {
          if (t >= when[i]) {
            const c = G.classOf(g);
            counts[c]++;
            last[c] = prog(t, when[i], 0.25);
          }
        });
        const gk = bIn * (1 - W.fadeIn(t, tBars - 0.4, 0.4));
        if (gk > 0) {
          let g = text(SX + 50, SY + 190, 'Goals scored', {
            size: 24,
            fam: 'Inter',
            anchor: 'start',
            fill: W.INK2,
          });
          G.list.forEach((v, i) => {
            const x = SX + 80 + (i % 6) * 76,
              y = SY + 260 + Math.floor(i / 6) * 84;
            const done = t >= when[i],
              cur = done && t < when[i] + (i < 3 ? 1.3 : 0.35);
            if (cur)
              g += `<circle cx="${x}" cy="${y - 11}" r="30" fill="${C.brassSoft}" stroke="${C.brass}" stroke-width="3"/>`;
            g += text(x, y, String(v), {
              size: 34,
              fam: 'Inter',
              fill: done && !cur ? '#AAB6C6' : W.INK,
            });
            if (done && !cur)
              g += `<path d="M ${x - 20} ${y - 11} H ${x + 20}" stroke="#AAB6C6" stroke-width="2.5"/>`;
          });
          s += show(gk, g);
        }
        const mv = ease.io(prog(t, tBars - 0.4, 1.0));
        const sc = lerp(1, 0.7, mv),
          tx = lerp(1150, SX + 46, mv),
          ty = lerp(SY + 210, SY + 250, mv);
        let tb =
          text(0, 0, 'Class', { size: 26, fam: 'Inter', anchor: 'start', fill: W.INK2 }) +
          text(170, 0, 'Tally', { size: 26, fam: 'Inter', anchor: 'start', fill: W.INK2 }) +
          text(650, 0, 'Frequency', { size: 26, fam: 'Inter', anchor: 'end', fill: W.INK2 });
        tb += `<path d="M -16 22 H 666" stroke="${W.INK}" stroke-width="2"/>`;
        const firstCls = [2, 0, 1];
        G.classes.forEach((_, i) => {
          const y = 86 + i * 92;
          const lit = t >= tBar[i] && t < tBar[i] + 2.2;
          const j = firstCls.indexOf(i);
          const fl = t >= tFirst[j] + 0.4 && t < tFirst[j] + 1.6;
          if (lit || fl)
            tb += `<rect x="-16" y="${y - 56}" width="682" height="84" rx="12" fill="${lit ? C.skySoft : C.brassSoft}"/>`;
          tb += text(0, y, LBL[i], { size: 38, weight: 600, anchor: 'start' });
          tb += tally(176, y + 2, counts[i], { k: last[i], h: 42, gap: 13 });
          tb += text(650, y, String(G.freq[i]), {
            size: 40,
            weight: 600,
            anchor: 'end',
            fill: W.SKY_D,
            op: W.fadeIn(t, tF[i], 0.4),
          });
          tb += `<path d="M -16 ${y + 28} H 666" stroke="${W.LINE}" stroke-width="1.5"/>`;
        });
        const ck = W.fadeIn(t, tCheck, 0.5);
        if (ck > 0) {
          tb += text(650, 86 + 4 * 92 + 12, `${G.freq.join(' + ')} = ${D.sum(G.freq)}`, {
            size: 36,
            weight: 600,
            anchor: 'end',
            op: ck,
          });
          tb += check(684, 86 + 4 * 92, 1.1, W.GREEN_D, W.fadeIn(t, tThirty, 0.4));
        }
        s += show(
          bIn,
          `<g transform="translate(${f(tx)} ${f(ty)}) scale(${sc.toFixed(4)})">${tb}</g>`,
        );
      }

      // ---- step 3: the bars, one at a time
      const cIn = W.fadeIn(t, tBars, 0.6);
      if (cIn > 0) {
        const grow = tBar.map((a) => ease.io(prog(t, a, 0.9)));
        const values = tBar.map((a) => W.fadeIn(t, a + 0.7, 0.3));
        s += show(
          cIn,
          chart.draw({
            freq: G.freq,
            grow,
            values,
            title: W.fadeIn(t, tTitle, 0.5),
            xTitle: W.fadeIn(t, tLabel, 0.5),
            yTitle: W.fadeIn(t, tLabel + 0.3, 0.5),
            scaleHi: t >= tScale && t < tScale + 2.0,
          }),
        );
        tBar.forEach((a, i) => {
          const k = prog(t, a, 0.9);
          if (k > 0 && t < a + 2.2) {
            const y = chart.yOf(G.freq[i] * ease.io(k));
            s += line(chart.o.x, y, chart.barX(i), y, { stroke: C.brass, sw: 2.5, dash: '6 6' });
          }
        });
        // counted, so discrete: 9 or 10, never 9½
        const dk = W.fadeIn(t, tCounted, 0.5) * (1 - W.fadeIn(t, tLast - 0.2, 0.5));
        if (dk > 0) {
          const nx = (v) => SX + 90 + (v - 8) * 150;
          let d = text(SX + 50, 720, 'A player scores', {
            size: 26,
            fam: 'Inter',
            anchor: 'start',
            fill: W.INK2,
          });
          d += `<path d="M ${nx(8) - 30} 790 H ${nx(11) + 30}" stroke="${W.INK}" stroke-width="2.5"/>`;
          [8, 9, 10, 11].forEach((v) => {
            const on = v === 9 || v === 10;
            d +=
              `<circle cx="${nx(v)}" cy="790" r="${on ? 12 : 8}" fill="${on ? W.SKY_D : W.INK2}"/>` +
              text(nx(v), 838, String(v), { size: 28, fam: 'Inter' });
          });
          d += show(
            W.fadeIn(t, tHalf, 0.4),
            text(nx(9.5), 768, '9½', { size: 30, fam: 'Inter', fill: W.RED_D }) +
              cross(nx(9.5), 790, 0.7, W.RED_D),
          );
          s += show(dk, d);
        }
        s += HUD.timedPill(t, 1530, 230, 'Counted → discrete data', tDiscrete, {
          tone: 'brass',
          size: 30,
          out: tWidth - 0.2,
        });
        const wk = W.fadeIn(t, tWidth, 0.5) * (1 - W.fadeIn(t, tLast - 0.2, 0.5));
        if (wk > 0) {
          let w = '';
          const gk = W.fadeIn(t, tGaps, 0.5);
          for (let i = 0; i < 3; i++) {
            const x0 = chart.barX(i) + chart.barW + 5,
              x1 = chart.barX(i + 1) - 5,
              y = chart.o.y - 24;
            w += `<path d="M ${f(x0)} ${y} H ${f(x1)} M ${f(x0 + 8)} ${y - 7} L ${f(x0)} ${y} L ${f(x0 + 8)} ${y + 7} M ${f(x1 - 8)} ${y - 7} L ${f(x1)} ${y} L ${f(x1 - 8)} ${y + 7}" fill="none" stroke="${C.brass}" stroke-width="3" opacity="${gk.toFixed(3)}"/>`;
          }
          for (let i = 0; i < 4; i++)
            w += `<path d="M ${f(chart.barX(i))} ${chart.o.y - chart.o.h - 10} H ${f(chart.barX(i) + chart.barW)}" stroke="${W.SKY_D}" stroke-width="4"/>`;
          s += show(wk, w);
        }
        s += HUD.timedPill(t, 1530, 230, 'Same width, equal gaps', tWidth, {
          tone: 'sky',
          size: 30,
          out: tLast - 0.2,
        });
        s += show(W.fadeIn(t, tDone, 0.4), check(1815, 140, 1.4, W.GREEN_D));
      }
      return s;
    },
  });
})();
