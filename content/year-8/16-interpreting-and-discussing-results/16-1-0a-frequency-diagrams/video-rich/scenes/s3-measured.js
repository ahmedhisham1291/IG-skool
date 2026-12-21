// Scene 3, measured data, on the pitch in the late sun: phone time last Saturday is measured, so
// continuous. The classes 0 ≤ t < 2, 2 ≤ t < 4, 4 ≤ t < 6, 6 ≤ t < 8 on a time line; "≤" puts 2 in
// its class, "<" leaves 4 out; exactly 2 h goes in 2–4 and exactly 4 h in 4–6; the classes meet,
// so the bars touch; frequencies 4, 9, 12 and 5 (30 players); then the rule for both cases.
(() => {
  const { ease, prog, mix } = K;
  const W = Work;
  const { C, f, text, show, line, math, check } = Kit;
  const P = D.phone,
    G = D.goals;
  const SX = 600,
    SY = 40,
    SW = 1260,
    SH = 860;
  const RX = 720,
    RW = 1040,
    RY = 660; // the time line, 0 to 8 hours
  const hx = (h) => RX + (RW * h) / 8;
  const CLS = ['0 <= t < 2', '2 <= t < 4', '4 <= t < 6', '6 <= t < 8'];
  const big = Chart({
    x: RX,
    y: RY,
    w: RW,
    h: 330,
    max: 12,
    tick: 2,
    n: 4,
    mode: 'touch',
    edges: P.edges,
    tickSize: 24,
    valueSize: 32,
  });
  const miniG = Chart({
    x: 720,
    y: 720,
    w: 420,
    h: 300,
    max: 12,
    tick: 4,
    n: 4,
    mode: 'gaps',
    labels: G.classes.map(([a, b]) => `${a}–${b}`),
    tickSize: 22,
    labelSize: 24,
    valueSize: 26,
  });
  const miniP = Chart({
    x: 1320,
    y: 720,
    w: 420,
    h: 300,
    max: 12,
    tick: 4,
    n: 4,
    mode: 'touch',
    edges: P.edges,
    tickSize: 22,
    labelSize: 24,
    valueSize: 26,
  });

  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tCoach = S.said('The coach wants'),
        tPhone = S.said('How long did'),
        tMeasured = S.said('Time is measured'),
        tAny = S.said('It can be any'),
        tCont = S.said('That is continuous'),
        tSigns = S.said('The classes are written'),
        tGo = S.said('The classes go'),
        tCl = ['zero to two hours,', 'two to four,', 'four to six,', 'six to eight.'].map((p) =>
          S.said(p, tGo),
        ),
        tTake = S.said('Take the class'),
        tScreen = S.said('On screen'),
        tLe = S.said('Less than or equal to means'),
        tLt = S.said('Less than means'),
        tStops = S.said('the class stops'),
        tTwoH = S.said('So exactly two hours'),
        tFourH = S.said('Exactly four hours'),
        tEnds = S.said('One class ends'),
        tNoGap = S.said('There is no gap'),
        tTouch = S.said('So the bars touch'),
        tFreq = S.said('The frequencies are'),
        tThirty = S.said('Thirty players again'),
        tRule = S.said('So here is the rule'),
        tCounted = S.said('Counted data'),
        tMeas2 = S.said('Measured data', tRule);
      const tF = [];
      ['four,', 'nine,', 'twelve', 'five.'].forEach((w, i) =>
        tF.push(S.said(w, i ? tF[i - 1] + 0.05 : tFreq)),
      );

      // the pitch in the late sun, and the kids
      const k1 = ease.io(prog(t, 0, S.dur));
      const Cm = W3.cam({
        pos: mix([-0.3, 1.7, -7.0], [-0.6, 1.6, -6.4], k1),
        tgt: [-0.5, 1.1, 2],
        fov: 40,
        cx: 300,
        cy: 500,
      });
      const Pt = Pl.pitch(Cm, t, { benchZ: 1.8, ballX: 1.2, ballZ: 0.6, gold: true });
      const ph = Kids.holding('phone');
      const ePose =
        t < tPhone + 0.6
          ? { ...ph, face: 'happy', turn: -25, headTilt: 8 }
          : t < tMeasured + 0.8
            ? { ...Cast.pose('oops'), face: 'oops', turn: -30 }
            : t < tTouch
              ? { ...Cast.pose('armsFolded'), face: 'listening', turn: -30 }
              : t < tRule
                ? { ...Cast.pose('thumbsUp'), face: 'smug', turn: -25 }
                : { ...Cast.pose('stand'), face: 'listening', turn: -25 };
      const yPose =
        t < tTake
          ? { ...Cast.pose('stand'), face: 'listening', turn: 20 }
          : t < tTwoH
            ? { ...Cast.pose('puzzled'), face: 'puzzled', turn: 25 }
            : t < tEnds
              ? { ...Cast.pose('think'), face: 'thinking', turn: 25 }
              : { ...Cast.pose('handsOnHips'), face: 'happy', turn: 25 };
      const hPose =
        t < tCoach + 1
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 35 }
          : t < tPhone + 1.2
            ? { ...Cast.pose('point'), face: 'smug', turn: 50 }
            : t > tLe - 0.2 && t < tTwoH
              ? { ...Cast.pose('present'), face: 'explaining', turn: 35 }
              : t > tRule - 0.2
                ? { ...Cast.pose('count'), face: 'explaining', turn: 35 }
                : { ...Cast.pose('stand'), face: 'listening', turn: 35 };
      let s =
        Pt.bg +
        W3.paint([
          ...Pt.items,
          Kids.at(Cm, 'hadeer', -1.35, 0.5, t, hPose),
          Kids.at(Cm, 'youssef', -0.45, 0.0, t, yPose),
          Kids.at(Cm, 'eslam', 0.4, 0.6, t, ePose),
        ]);
      s += W.sheet(SX, SY, SW, SH, 1);
      const ruleOn = W.fadeIn(t, tRule, 0.5);
      s += show(
        1 - ruleOn,
        W.head(
          SX + 50,
          SY + 64,
          "The coach's question · 30 players",
          'Time on the phone last Saturday',
          1,
          { size: 44 },
        ),
      );
      s += show(
        ruleOn,
        W.head(SX + 50, SY + 64, 'The rule for both cases', 'Counted or measured?', 1, {
          size: 44,
        }),
      );
      const main = 1 - ruleOn;
      if (main > 0) {
        let m = '';
        // the time line, with a reading sliding along it: any value, not just whole hours
        const lk = W.fadeIn(t, tMeasured, 0.5);
        if (lk > 0) {
          m += `<path d="M ${RX} ${RY} H ${RX + RW}" stroke="${W.INK}" stroke-width="3" opacity="${lk.toFixed(3)}"/>`;
          if (t < tTouch)
            for (let h = 0; h <= 8; h++) {
              m += `<path d="M ${hx(h)} ${RY} V ${RY + 12}" stroke="${W.INK}" stroke-width="2.5" opacity="${lk.toFixed(3)}"/>`;
              m += text(hx(h), RY + 46, String(h), { size: 28, fam: 'Inter', op: lk });
            }
          m += text(RX + RW / 2, RY + 96, 'time on the phone, t (hours)', {
            size: 26,
            fam: 'Inter',
            fill: W.INK2,
            op: lk,
          });
          const sk = W.fadeIn(t, tAny, 0.4) * (1 - W.fadeIn(t, tSigns, 0.4));
          if (sk > 0) {
            const hv = 1.2 + 4.9 * ease.io(prog(t, tAny, Math.max(1, tSigns - tAny - 0.3)));
            const hh = Math.floor(hv),
              mm = Math.floor((hv - hh) * 60),
              ss = Math.floor(((hv - hh) * 60 - mm) * 60);
            m += show(
              sk,
              `<path d="M ${f(hx(hv))} ${RY - 70} V ${RY}" stroke="${W.SKY_D}" stroke-width="4"/><circle cx="${f(hx(hv))}" cy="${RY}" r="9" fill="${W.SKY_D}"/>` +
                text(
                  hx(hv),
                  RY - 86,
                  `${hh} h ${String(mm).padStart(2, '0')} min ${String(ss).padStart(2, '0')} s`,
                  { size: 32, weight: 600, fill: W.SKY_D },
                ),
            );
          }
        }
        // the two signs, named
        const sg = W.fadeIn(t, tSigns, 0.5) * (1 - W.fadeIn(t, tTake - 0.3, 0.4));
        if (sg > 0) {
          m += show(
            sg,
            `<rect x="760" y="250" width="440" height="150" rx="20" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="2"/>` +
              math(830, 352, '<=', { size: 80, fill: W.INK }) +
              text(920, 340, 'less than or equal to', { size: 30, fam: 'Inter', anchor: 'start' }),
          );
          m += show(
            W.fadeIn(t, tSigns + 0.8, 0.5),
            `<rect x="1260" y="250" width="440" height="150" rx="20" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="2"/>` +
              math(1330, 352, '<', { size: 80, fill: W.INK }) +
              text(1420, 340, 'less than', { size: 30, fam: 'Inter', anchor: 'start' }),
          );
        }
        // the four classes as segments on the line
        tCl.forEach((a, i) => {
          const k = W.fadeIn(t, a, 0.5);
          if (k <= 0) return;
          const dimmed = t >= tTake && t < tTouch && i !== 1 ? 0.35 : 1;
          const y = RY - 30 - (i % 2) * 0;
          const seg =
            `<path d="M ${hx(2 * i) + 3} ${y} H ${hx(2 * i + 2) - 3}" stroke="${i % 2 ? W.SKY_D : C.brass}" stroke-width="8" stroke-linecap="round"/>` +
            math(hx(2 * i + 1), y - 26, CLS[i], { size: 30, anchor: 'middle' });
          if (t < tTouch) m += show(k * dimmed, seg);
        });
        // the class 2 ≤ t < 4, large
        const bk = W.fadeIn(t, tScreen, 0.5) * (1 - W.fadeIn(t, tTouch - 0.3, 0.4));
        if (bk > 0) {
          const ring = {};
          if (t >= tLe) ring[1] = W.fadeIn(t, tLe, 0.4) * (t < tLt ? 1 : 0.35);
          if (t >= tLt) ring[3] = W.fadeIn(t, tLt, 0.4);
          m += show(
            bk,
            math(SX + SW / 2, 290, '2 <= t < 4', {
              size: 84,
              anchor: 'middle',
              ring,
              weight: 600,
            }) +
              text(SX + SW / 2, 352, 't = time in hours', { size: 26, fam: 'Inter', fill: W.INK2 }),
          );
          // 2 is in (filled dot), 4 is not (open dot)
          const ik = W.fadeIn(t, tLe + 0.6, 0.4);
          m += show(
            ik,
            `<circle cx="${hx(2)}" cy="${RY}" r="13" fill="${W.GREEN_D}" stroke="#fff" stroke-width="3"/>` +
              text(hx(2), RY + 132, '2 is in', { size: 30, weight: 600, fill: W.GREEN_D }),
          );
          const ok = W.fadeIn(t, tLt + 0.6, 0.4);
          m += show(
            ok,
            `<circle cx="${hx(4)}" cy="${RY}" r="13" fill="#fff" stroke="${W.RED_D}" stroke-width="4"/>` +
              text(hx(4), RY + 132, '4 is not', { size: 30, weight: 600, fill: W.RED_D }),
          );
          m += show(
            W.fadeIn(t, tStops, 0.4),
            text(hx(3.6), RY - 110, 'stops just below 4', { size: 26, fam: 'Inter', fill: W.INK2 }),
          );
        }
        // exactly 2 h and exactly 4 h drop into their classes
        [
          [2, tTwoH, 3],
          [4, tFourH, 5],
        ].forEach(([h, a, xm]) => {
          const k = ease.io(prog(t, a + 0.3, 1.0));
          if (k <= 0 || t > tEnds + 0.3) return;
          const x = hx(h) + (hx(xm) - hx(h)) * k,
            y = 420 + (RY - 120 - 420) * k;
          m += `<g opacity="${W.fadeIn(t, a, 0.3).toFixed(3)}"><rect x="${f(x - 52)}" y="${f(y - 30)}" width="104" height="50" rx="25" fill="${W.SKY_D}"/>${text(x, y + 6, `${h} h`, { size: 30, weight: 600, fill: '#FFFFFF' })}</g>`;
        });
        // the classes meet: no gap
        const gk = W.fadeIn(t, tEnds, 0.5) * (1 - W.fadeIn(t, tTouch + 1.5, 0.5));
        [2, 4, 6].forEach(
          (h) =>
            (m += show(
              gk,
              `<path d="M ${hx(h)} ${RY - 64} V ${RY + 14}" stroke="${C.brass}" stroke-width="4"/>`,
            )),
        );
        m += HUD.timedPill(
          t,
          SX + SW / 2,
          230,
          'One class ends where the next begins: no gap',
          tNoGap - 0.3,
          { tone: 'brass', size: 30, out: tTouch + 1.5 },
        );
        // the bars rise from the classes and touch
        const ck = W.fadeIn(t, tTouch, 0.5);
        if (ck > 0) {
          const grow = P.freq.map((_, i) => ease.io(prog(t, tTouch + 0.2 + i * 0.12, 1.0)));
          const values = P.freq.map((_, i) => W.fadeIn(t, tF[i], 0.35));
          m += show(ck, big.draw({ freq: P.freq, grow, values, yTitle: 0, xTitle: 0 }));
          m += show(
            ck,
            text(RX - 70, RY - 360, 'Frequency', {
              size: 24,
              fam: 'Inter',
              fill: W.INK2,
              anchor: 'start',
            }),
          );
          const tk = W.fadeIn(t, tThirty, 0.4);
          m += show(
            tk,
            text(SX + SW - 60, 170, `${P.freq.join(' + ')} = ${P.total}`, {
              size: 36,
              weight: 600,
              anchor: 'end',
            }) + check(SX + SW - 30, 158, 1.1, W.GREEN_D),
          );
        }
        s += show(main, m);
      }
      // the rule: two small diagrams side by side
      if (ruleOn > 0) {
        let r = '';
        const ga = W.fadeIn(t, tCounted, 0.5),
          pa = W.fadeIn(t, tMeas2, 0.5);
        r += show(
          ga,
          text(930, 300, 'Counted (discrete)', { size: 34, weight: 600 }) +
            text(930, 342, 'bars with equal gaps', { size: 28, fam: 'Inter', fill: W.SKY_D }) +
            miniG.draw({
              freq: G.freq,
              grow: G.freq.map(() => ease.io(prog(t, tCounted + 0.2, 0.8))),
            }) +
            text(930, 800, 'goals scored', { size: 24, fam: 'Inter', fill: W.INK2 }),
        );
        r += show(
          pa,
          text(1530, 300, 'Measured (continuous)', { size: 34, weight: 600 }) +
            text(1530, 342, 'bars that touch', { size: 28, fam: 'Inter', fill: W.SKY_D }) +
            miniP.draw({
              freq: P.freq,
              grow: P.freq.map(() => ease.io(prog(t, tMeas2 + 0.2, 0.8))),
            }) +
            text(1530, 800, 'hours on the phone', { size: 24, fam: 'Inter', fill: W.INK2 }),
        );
        r += `<path d="M 1230 280 V 820" stroke="${W.LINE}" stroke-width="2" opacity="${ga.toFixed(3)}"/>`;
        s += show(ruleOn, r);
      }
      s += HUD.timedPill(t, 300, 140, 'Measured → continuous data', tCont, {
        tone: 'brass',
        size: 32,
        out: tGo,
      });
      return s;
    },
  });
})();
