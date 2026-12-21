// Scene 6, your turn, exam style, in the classroom: bus times of 40 students (10 ≤ t < 20: 6,
// 20 ≤ t < 30: 14, 30 ≤ t < 40: 13, 40 ≤ t < 50: 7). (a) less than 30 minutes [1], (b) how many
// more in 20–30 than 40–50 [1], (c) should the bars touch? [1]. A real 5-second pause, then the
// working: 6 + 14 = 20; 14 − 7 = 7; yes, time is measured, so continuous, the classes meet.
(() => {
  const { ease, prog, mix } = K;
  const W = Work;
  const { C, f, text, show, math, check } = Kit;
  const B = D.bus;
  const SX = 600,
    SY = 40,
    SW = 1260,
    SH = 860;
  const chart = Chart({
    x: 720,
    y: 770,
    w: 440,
    h: 380,
    max: 14,
    tick: 2,
    n: 4,
    mode: 'touch',
    edges: B.edges,
    tickSize: 22,
    labelSize: 24,
    valueSize: 28,
    xTitle: 'time, t (minutes)',
    yTitle: 'Frequency',
  });
  const PX = 1240,
    PW = 580;

  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tTurn = S.said('Your turn'),
        tStem = S.said('The frequency diagram shows'),
        tA = S.said('Part A'),
        tB = S.said('Part B'),
        tC = S.said('Part C'),
        tPause = S.said('Pause the video'),
        tPauseEnd = S.end('work it out.'),
        tReady = S.said('Ready?'),
        tA2 = S.said('Less than thirty means', tReady),
        tSixAdd = S.said('Six add fourteen'),
        tTwenty = S.said('Twenty students'),
        tB2 = S.said('Fourteen take away', tReady),
        tSeven = S.said('Seven more'),
        tYes = S.said('Yes.', tReady),
        tMeasured = S.said('Time is measured', tReady),
        tMark = S.said('For that mark');
      const k1 = ease.io(prog(t, 0, S.dur));
      const Cm = W3.cam({
        pos: mix([-0.6, 1.7, -6.7], [-0.4, 1.65, -6.2], k1),
        tgt: [-0.5, 1.1, 3],
        fov: 42,
        cx: 300,
        cy: 470,
      });
      const R = Pl.classroom(Cm, t);
      const pausing = t >= tPause && t < tReady;
      const hPose =
        t < tReady
          ? {
              ...Cast.pose(pausing ? 'think' : 'armsFolded'),
              face: pausing ? 'thinking' : 'listening',
              turn: 35,
            }
          : t < tMark
            ? { ...Cast.pose('present'), face: 'explaining', turn: 45 }
            : { ...Cast.pose('point'), face: 'determined', turn: 45 };
      const yPose =
        t < tPause
          ? { ...Cast.pose('stand'), face: 'listening', turn: 25 }
          : t < tReady
            ? { ...Kids.holding('marker', 'holdPen'), face: 'determined', turn: 20 }
            : t < tB2
              ? { ...Cast.pose('count'), face: 'happy', turn: 25 }
              : { ...Cast.pose('stand'), face: 'listening', turn: 25 };
      const ePose =
        t < tPause
          ? { ...Cast.pose('handsOnHips'), face: 'listening', turn: -30 }
          : t < tReady
            ? { ...Cast.pose('think'), face: 'thinking', turn: -30 }
            : t < tYes
              ? { ...Cast.pose('armsFolded'), face: 'listening', turn: -30 }
              : { ...Cast.pose('thumbsUp'), face: 'smug', turn: -30 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(Cm, 'hadeer', -1.35, 0.6, t, hPose),
          Kids.at(Cm, 'youssef', -0.45, 0.1, t, yPose),
          Kids.at(Cm, 'eslam', 0.4, 0.7, t, ePose),
        ]);
      const sk = W.fadeIn(t, tTurn, 0.5);
      s += W.sheet(SX, SY, SW, SH, sk);
      if (sk > 0) {
        let p = W.head(SX + 50, SY + 64, 'Exam practice', '', 1);
        const qk = W.fadeIn(t, tStem, 0.5);
        p += show(
          qk,
          text(SX + 50, 150, '1', { size: 40, weight: 600, anchor: 'start' }) +
            text(
              SX + 100,
              150,
              'The frequency diagram shows the times, t minutes, that 40 students',
              { size: 30, fam: 'Inter', anchor: 'start' },
            ) +
            text(SX + 100, 192, 'took to get to school.', {
              size: 30,
              fam: 'Inter',
              anchor: 'start',
            }),
        );
        // the diagram (exam style: read from the scale)
        const fill = [null, null, null, null];
        if (t >= tA2 && t < tB2) {
          fill[0] = C.brass;
          fill[1] = C.brass;
        }
        if (t >= tB2 && t < tYes) {
          fill[1] = C.brass;
          fill[3] = C.brass;
        }
        const values = B.freq.map((_, i) => (t >= tA2 ? W.fadeIn(t, tA2 + 0.2 + i * 0.1, 0.3) : 0));
        p += show(
          qk,
          chart.draw({
            freq: B.freq,
            grow: B.freq.map((_, i) => ease.io(prog(t, tStem + 0.4 + i * 0.25, 0.8))),
            fill,
            values,
          }),
        );
        // the three parts, marks on the right, answer lines
        const parts = [
          {
            at: tA,
            lines: ['(a) How many students took less than', '30 minutes?'],
            y: 300,
            ans: `${B.freq[0]} + ${B.freq[1]} = ${B.lessThan30}`,
            unit: 'students',
            aat: tSixAdd,
            ok: tTwenty,
          },
          {
            at: tB,
            lines: ['(b) How many more students are in the class', 'MATH than in the class MATH2?'],
            y: 470,
            ans: `${B.freq[1]} − ${B.freq[3]} = ${B.more}`,
            unit: 'more',
            aat: tB2 + 0.3,
            ok: tSeven,
          },
          {
            at: tC,
            lines: ['(c) Should the bars touch? Give a reason.'],
            y: 640,
            ans: 'Yes. Time is measured, so the data is continuous,',
            ans2: 'and each class ends where the next begins.',
            aat: tYes,
            ok: tMark,
          },
        ];
        parts.forEach((q, i) => {
          const k = W.fadeIn(t, q.at, 0.5);
          if (k <= 0) return;
          let g = '';
          q.lines.forEach((l, j) => {
            const y = q.y + j * 40;
            if (l.includes('MATH')) {
              g += text(PX, y, '', { size: 28 });
              g += math(PX + 40, y, '20 <= t < 30', { size: 28 });
              g += text(PX + 40 + Kit.mathWidth('20 <= t < 30', 28) + 10, y, 'than in the class', {
                size: 28,
                fam: 'Inter',
                anchor: 'start',
              });
              g += math(
                PX +
                  40 +
                  Kit.mathWidth('20 <= t < 30', 28) +
                  20 +
                  Kit.width('than in the class', 28),
                y,
                '40 <= t < 50 ?',
                { size: 28 },
              );
            } else g += text(PX + (j ? 40 : 0), y, l, { size: 28, fam: 'Inter', anchor: 'start' });
          });
          const yl = q.y + q.lines.length * 40 + 30;
          g += text(PX + PW, q.ans2 ? q.y : yl, '[1]', {
            size: 28,
            fam: 'Inter',
            anchor: 'end',
            fill: W.INK2,
          });
          g += `<path d="M ${PX + 40} ${yl + 8} H ${PX + PW - 60}" stroke="${W.LINE}" stroke-width="2" stroke-dasharray="3 7"/>`;
          const ak = W.fadeIn(t, q.aat, 0.4);
          if (ak > 0) {
            if (q.ans2) {
              g += show(
                ak,
                text(PX + 20, yl + 2, q.ans, {
                  size: 23,
                  fam: 'Inter',
                  weight: 600,
                  anchor: 'start',
                  fill: W.SKY_D,
                }) +
                  text(PX + 20, yl + 36, q.ans2, {
                    size: 23,
                    fam: 'Inter',
                    weight: 600,
                    anchor: 'start',
                    fill: W.SKY_D,
                    op: W.fadeIn(t, tMeasured + 1.5, 0.4),
                  }),
              );
            } else
              g += show(
                ak,
                text(PX + 40, yl - 2, `${q.ans} ${q.unit}`, {
                  size: 34,
                  weight: 600,
                  anchor: 'start',
                  fill: W.SKY_D,
                }),
              );
            g += check(
              PX + PW - 90 + (q.ans2 ? 60 : 0),
              yl - 14 + (q.ans2 ? 70 : 0),
              1.0,
              W.GREEN_D,
              W.fadeIn(t, q.ok, 0.4),
            );
          }
          p += show(k, g);
        });
        p += show(
          W.fadeIn(t, tC + 0.6, 0.4),
          text(PX + PW, 820, 'Total [3]', { size: 28, fam: 'Inter', anchor: 'end', fill: W.INK2 }),
        );
        s += p;
      }
      s += HUD.pauseCard(t, tPauseEnd, Math.max(4.5, tReady - tPauseEnd - 0.2), 300, 230);
      s += HUD.timedPill(t, 300, 150, 'The reason earns the mark', tMark, {
        tone: 'brass',
        size: 32,
      });
      return s;
    },
  });
})();
