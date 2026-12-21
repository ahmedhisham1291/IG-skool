// Scene 4, reading the phone-time diagram as an exam would ask, in the classroom: the most
// players (4 ≤ t < 6, 12); how many more in 4–6 than 0–2 (12 − 4 = 8, not 12 + 4); the total (30,
// not the 4 bars); at least 4 hours (12 + 5 = 17); the longest time cannot be read (somewhere in
// 6 ≤ t < 8).
(() => {
  const { ease, prog, mix } = K;
  const W = Work;
  const { C, f, text, show, line, math, check, cross } = Kit;
  const P = D.phone;
  const SX = 600,
    SY = 40,
    SW = 1260,
    SH = 860;
  const chart = Chart({
    x: 730,
    y: 740,
    w: 560,
    h: 470,
    max: 12,
    tick: 2,
    n: 4,
    mode: 'touch',
    edges: P.edges,
    tickSize: 24,
    valueSize: 30,
    xTitle: 'time on the phone, t (hours)',
    yTitle: 'Frequency',
  });
  const QX = 1360,
    QY = 200,
    QH = 128;

  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tRead = S.said('Now read it'),
        tQ = [
          S.said('Which class has'),
          S.said('How many more'),
          S.said('How many players in total'),
          S.said('How many spent'),
          S.said('And what was'),
        ],
        tTallest = S.said('The tallest bar'),
        tTake = S.said('Twelve take away four'),
        tEight = S.said('Eight more'),
        tNotAdd = S.said('Not twelve add four'),
        tAddEvery = S.said('Add every frequency'),
        tNotFour = S.said('Not four, which'),
        tAtLeast = S.said('At least four means'),
        tStarts = S.said('The class four to six starts'),
        tSo = S.said('So twelve add five'),
        tSeventeen = S.said('Seventeen players'),
        tCoach = S.said('The coach is taking'),
        tCannot = S.said('The diagram cannot'),
        tOnly = S.said('It only shows');
      const q = tQ.reduce((a, x, i) => (t >= x - 0.2 ? i : a), -1);

      const k1 = ease.io(prog(t, 0, S.dur));
      const Cm = W3.cam({
        pos: mix([-0.5, 1.7, -6.6], [-0.4, 1.6, -6.1], k1),
        tgt: [-0.5, 1.1, 3],
        fov: 42,
        cx: 300,
        cy: 470,
      });
      const R = Pl.classroom(Cm, t);
      const ph = Kids.holding('phone');
      const hPose =
        q < 0
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 35 }
          : t > tTallest && t < tQ[1]
            ? { ...Cast.pose('point'), face: 'explaining', turn: 50 }
            : t > tAtLeast && t < tSo
              ? { ...Cast.pose('present'), face: 'explaining', turn: 40 }
              : { ...Cast.pose('stand'), face: 'listening', turn: 35 };
      const yPose =
        t > tTake - 0.3 && t < tQ[2]
          ? { ...Cast.pose('count'), face: 'determined', turn: 25 }
          : t > tAddEvery && t < tQ[3]
            ? { ...Cast.pose('count'), face: 'thinking', turn: 25 }
            : t > tCannot - 0.2
              ? { ...Cast.pose('shrug'), face: 'deadpan', turn: 25 }
              : { ...Cast.pose('think'), face: 'listening', turn: 25 };
      const ePose =
        t < tSeventeen
          ? { ...ph, face: 'listening', turn: -25, headTilt: 6 }
          : t < tCoach + 0.6
            ? { ...Cast.pose('oops'), face: 'oops', turn: -30 }
            : t < tQ[4] + 1
              ? { ...Cast.pose('armsFolded'), face: 'deadpan', turn: -30 }
              : { ...Cast.pose('stand'), face: 'listening', turn: -30 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(Cm, 'hadeer', -1.35, 0.6, t, hPose),
          Kids.at(Cm, 'youssef', -0.45, 0.1, t, yPose),
          Kids.at(Cm, 'eslam', 0.4, 0.7, t, ePose),
        ]);
      s += W.sheet(SX, SY, SW, SH, 1);
      s += W.head(
        SX + 50,
        SY + 64,
        'Exam practice · phone time, 30 players',
        'Read the diagram',
        1,
        { size: 44 },
      );

      // the chart, with the bars each question needs in brass
      const fill = [null, null, null, null],
        outline = [];
      if (q === 0 && t > tTallest) fill[2] = C.brass;
      if (q === 1) {
        fill[0] = C.brass;
        fill[2] = C.brass;
      }
      if (q === 2 && t > tAddEvery) fill.fill(W.SKY_D);
      if (q === 3 && t > tStarts) {
        fill[2] = C.brass;
        fill[3] = C.brass;
      }
      if (q === 4) fill[3] = C.brass;
      s += chart.draw({
        freq: P.freq,
        values: [1, 1, 1, 1],
        fill,
        outline,
        valueFill: fill.map((x) => (x === C.brass ? W.BRASS_D : null)),
      });
      // Q2: the difference between the two bar tops
      const dk = W.fadeIn(t, tTake, 0.5) * (q === 1 ? 1 : 0);
      if (dk > 0) {
        const y0 = chart.yOf(P.freq[0]),
          y1 = chart.yOf(P.freq[2]),
          x = chart.edgeX(1) + 40;
        s += show(
          dk,
          line(chart.mid(0), y0, x + 30, y0, { stroke: C.brass, sw: 2.5, dash: '6 6' }) +
            `<path d="M ${x} ${y0} V ${y1} M ${x - 10} ${y0} H ${x + 10} M ${x - 10} ${y1} H ${x + 10}" stroke="${C.brassDeep}" stroke-width="4"/>` +
            text(x + 18, (y0 + y1) / 2 + 12, '8', {
              size: 40,
              weight: 600,
              anchor: 'start',
              fill: W.BRASS_D,
              op: W.fadeIn(t, tEight, 0.3),
            }),
        );
      }
      // Q4: at least 4 hours starts at the edge 4
      const ak = W.fadeIn(t, tAtLeast, 0.5) * (q === 3 ? 1 : 0);
      if (ak > 0)
        s += show(
          ak,
          `<path d="M ${chart.edgeX(2)} ${chart.o.y + 8} V ${chart.o.y - chart.o.h - 6}" stroke="${C.brassDeep}" stroke-width="4" stroke-dasharray="10 8"/>` +
            text(chart.edgeX(2) - 12, chart.yOf(10.6), '4 or more →', {
              size: 28,
              weight: 600,
              anchor: 'end',
              fill: W.BRASS_D,
            }),
        );
      // Q5: somewhere in the last class
      const lk = W.fadeIn(t, tCannot, 0.5) * (q === 4 ? 1 : 0);
      if (lk > 0) {
        const x0 = chart.edgeX(3),
          x1 = chart.edgeX(4),
          y = chart.yOf(P.freq[3]) - 60;
        s += show(
          lk,
          `<path d="M ${x0} ${y + 18} V ${y} H ${x1} V ${y + 18}" fill="none" stroke="${W.RED_D}" stroke-width="3.5"/>` +
            text((x0 + x1) / 2, y - 14, '?', { size: 46, weight: 600, fill: W.RED_D }),
        );
      }

      // the questions, one row each
      const rows = [
        { label: 'Most players?', ans: [math, '4 <= t < 6 : 12'], at: tTallest + 0.4 },
        {
          label: 'How many more, 4–6 than 0–2?',
          ans: '12 − 4 = 8',
          at: tTake + 0.2,
          wrong: '12 + 4',
          wat: tNotAdd,
          onAns: true,
        },
        {
          label: 'Total?',
          ans: `${P.freq.join(' + ')} = ${P.total}`,
          at: tAddEvery + 0.4,
          wrong: `${P.bars} bars`,
          wat: tNotFour,
        },
        {
          label: 'At least 4 hours?',
          ans: '12 + 5 = 17',
          at: tSo,
          sub: [math, '4 <= t < 6 counts'],
          sat: tStarts + 0.5,
        },
        {
          label: 'Longest time?',
          ans: [math, 'somewhere in 6 <= t < 8'],
          at: tOnly + 0.3,
          wrong: 'not shown exactly',
          wat: tCannot + 0.3,
          wrongTone: W.INK2,
        },
      ];
      rows.forEach((r, i) => {
        const k = W.fadeIn(t, tQ[i] - 0.2, 0.5);
        if (k <= 0) return;
        const y = QY + i * QH,
          cur = i === q;
        let g = cur
          ? `<rect x="${QX - 24}" y="${y - 44}" width="500" height="${QH - 10}" rx="16" fill="${C.brassSoft}"/>`
          : '';
        g += text(QX, y, `${i + 1}  ${r.label}`, {
          size: 26,
          fam: 'Inter',
          anchor: 'start',
          fill: W.INK2,
        });
        const ak2 = W.fadeIn(t, r.at, 0.4);
        if (ak2 > 0)
          g += show(
            ak2,
            Array.isArray(r.ans)
              ? math(QX + 28, y + 52, r.ans[1], { size: 34, weight: 600 })
              : text(QX + 28, y + 52, r.ans, { size: 38, weight: 600, anchor: 'start' }),
          );
        if (r.wrong && t >= r.wat) {
          const wk = W.fadeIn(t, r.wat, 0.4);
          const wx = QX + 470;
          g += show(
            wk,
            text(wx, r.onAns ? y + 52 : y, r.wrongTone ? r.wrong : `not ${r.wrong}`, {
              size: 24,
              fam: 'Inter',
              anchor: 'end',
              fill: r.wrongTone || W.RED_D,
            }),
          );
        }
        if (r.sub && t >= r.sat && t < r.at)
          g += show(
            W.fadeIn(t, r.sat, 0.4),
            math(QX + 28, y + 52, r.sub[1], { size: 30, fill: W.BRASS_D }),
          );
        s += show(k * (cur || q > i ? 1 : 0.6), g);
      });
      // Eslam is one of the seventeen
      s += HUD.timedPill(t, 300, 150, 'The coach is taking notes', tCoach, {
        tone: 'dark',
        size: 32,
        out: tQ[4],
      });
      return s;
    },
  });
})();
