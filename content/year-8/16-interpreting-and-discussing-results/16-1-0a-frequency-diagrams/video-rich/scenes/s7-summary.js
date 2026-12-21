// Scene 7, the summary, back on the pitch: three points built one at a time (what the diagram
// shows; equal classes, gaps for counted data and touching bars for measured data; the sign at
// each end of a class), then Ziad's stats page with both diagrams, and this time it gets read.
(() => {
  const { ease, prog, mix } = K;
  const W = Work;
  const { C, f, text, show, math } = Kit;
  const G = D.goals,
    P = D.phone;
  const SX = 600,
    SY = 40,
    SW = 1260,
    SH = 860;
  const mini = (x, y, mode, freq, edges) =>
    Chart({
      x,
      y,
      w: 200,
      h: 120,
      max: 12,
      tick: 12,
      n: 4,
      mode,
      labels: ['', '', '', ''],
      edges: edges || [0, 2, 4, 6, 8],
      tickSize: 1,
    });
  const m1 = mini(700, 330, 'gaps'),
    mG = mini(680, 560, 'gaps'),
    mP = mini(910, 560, 'touch');
  const big = (x, mode) =>
    Chart({
      x,
      y: 720,
      w: 440,
      h: 300,
      max: 12,
      tick: 4,
      n: 4,
      mode,
      labels: G.classes.map(([a, b]) => `${a}–${b}`),
      edges: P.edges,
      tickSize: 22,
      labelSize: 22,
    });
  const cG = big(720, 'gaps'),
    cP = big(1330, 'touch');

  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tUp = S.said('To sum up'),
        t1 = S.said('One.'),
        t2 = S.said('Two.'),
        tGaps = S.said('Counted data', t2),
        t3 = S.said('Three.'),
        tIncl = S.said('Less than or equal to includes', t3),
        tLeaves = S.said('Less than leaves'),
        tZiad = S.said("And Ziad's stats page"),
        tRead = S.said('and this time somebody');
      const k1 = ease.io(prog(t, 0, S.dur));
      const Cm = W3.cam({
        pos: mix([-0.4, 1.75, -7.2], [-0.6, 1.6, -6.3], k1),
        tgt: [-0.5, 1.1, 2],
        fov: 40,
        cx: 300,
        cy: 500,
      });
      const Pt = Pl.pitch(Cm, t, { benchZ: 1.8, ballX: 1.3, ballZ: 0.5, gold: true });
      const ph = Kids.holding('phone');
      const end = t >= tZiad;
      const hPose = end
        ? { ...ph, face: 'happy', turn: 25, headTilt: 6 }
        : t > t2
          ? { ...Cast.pose('count'), face: 'explaining', turn: 35 }
          : { ...Cast.pose('stand'), face: 'listening', turn: 35 };
      const yPose = end
        ? { ...ph, face: t > tRead ? 'proud' : 'listening', turn: 15, headTilt: 6 }
        : { ...Cast.pose('think'), face: 'listening', turn: 25 };
      const ePose = end
        ? { ...ph, face: t > tRead ? 'smug' : 'listening', turn: -25, headTilt: 6 }
        : t > t3
          ? { ...Cast.pose('thumbsUp'), face: 'happy', turn: -30 }
          : { ...Cast.pose('armsFolded'), face: 'listening', turn: -30 };
      let s =
        Pt.bg +
        W3.paint([
          ...Pt.items,
          Kids.at(Cm, 'hadeer', -1.35, 0.5, t, hPose),
          Kids.at(Cm, 'youssef', -0.45, 0.0, t, yPose),
          Kids.at(Cm, 'eslam', 0.4, 0.6, t, ePose),
        ]);
      s += W.sheet(SX, SY, SW, SH, 1);
      const sumK = 1 - W.fadeIn(t, tZiad - 0.2, 0.5);
      if (sumK > 0) {
        let g = W.head(SX + 50, SY + 64, 'Frequency diagrams', 'To sum up', W.fadeIn(t, tUp, 0.4), {
          size: 44,
        });
        const row = (n, a, y, ill, lines) => {
          const k = W.fadeIn(t, a, 0.5);
          if (k <= 0) return '';
          let r =
            `<circle cx="${SX + 70}" cy="${y - 12}" r="26" fill="${W.INK}"/>` +
            text(SX + 70, y, String(n), { size: 32, weight: 600, fill: '#FFFFFF' });
          r += ill;
          lines.forEach(([txt, col, at, sign], j) => {
            const op = at ? W.fadeIn(t, at, 0.4) : 1;
            if (sign) r += math(1160, y - 20 + j * 44, sign, { size: 30, fill: col, op });
            r += text(sign ? 1200 : 1160, y - 20 + j * 44, txt, {
              size: 30,
              fam: 'Inter',
              anchor: 'start',
              fill: col || W.INK,
              op,
            });
          });
          return `<g opacity="${k.toFixed(3)}" transform="translate(0 ${f((1 - k) * 14)})">${r}</g>`;
        };
        const x = m1.barX(1) - 12;
        g += row(
          1,
          t1,
          250,
          m1.draw({ freq: G.freq, axes: 1, ticks: 0, labels: 0, fill: [null, C.brass] }) +
            `<path d="M ${f(x)} ${m1.yOf(0)} V ${f(m1.yOf(G.freq[1]))}" stroke="${C.brassDeep}" stroke-width="3"/>`,
          [
            ['Shows how often values occur.'],
            ['Height of a bar = frequency of its class.', W.SKY_D],
          ],
        );
        g += row(
          2,
          t2,
          480,
          mG.draw({ freq: G.freq, ticks: 0, labels: 0 }) +
            mP.draw({ freq: P.freq, ticks: 0, labels: 0 }),
          [
            ['Equal classes, each value in exactly one.'],
            ['Counted: equal gaps.', W.SKY_D, tGaps],
            ['Measured: bars touch.', W.SKY_D, tGaps + 1.6],
          ],
        );
        const nx = (h) => 690 + h * 100;
        const ill3 =
          `<path d="M ${nx(1)} 760 H ${nx(5)}" stroke="${W.INK}" stroke-width="3"/><path d="M ${nx(2)} 760 H ${nx(4)}" stroke="${W.SKY_D}" stroke-width="7"/>` +
          `<circle cx="${nx(2)}" cy="760" r="10" fill="${W.GREEN_D}"/><circle cx="${nx(4)}" cy="760" r="10" fill="#fff" stroke="${W.RED_D}" stroke-width="4"/>` +
          math(nx(3), 712, '2 <= t < 4', { size: 34, anchor: 'middle', weight: 600 });
        g += row(3, t3, 720, ill3, [
          ['Read the sign at each end of a class.'],
          ['includes the value.', W.GREEN_D, tIncl, '<='],
          ['leaves it out.', W.RED_D, tLeaves, '<'],
        ]);
        s += show(sumK, g);
      }
      // the payoff: the stats page, read this time
      const pk = W.fadeIn(t, tZiad, 0.6);
      if (pk > 0) {
        let g =
          `<circle cx="${SX + 56}" cy="${SY + 50}" r="24" fill="${C.skyDeep}"/>` +
          text(SX + 56, SY + 59, 'Z', { size: 28, weight: 600, fill: '#FFFFFF' });
        g += text(SX + 96, SY + 60, 'Year 8 league · stats page', {
          size: 34,
          weight: 600,
          anchor: 'start',
        });
        g += `<path d="M ${SX} ${SY + 96} H ${SX + SW}" stroke="${W.LINE}" stroke-width="2"/>`;
        g +=
          text(940, 280, 'Goals this season', { size: 30, weight: 600 }) +
          cG.draw({
            freq: G.freq,
            grow: G.freq.map((_, i) => ease.io(prog(t, tZiad + 0.4 + i * 0.15, 0.7))),
            tickSize: 22,
          });
        g +=
          text(1550, 280, 'Phone time last Saturday (h)', { size: 30, weight: 600 }) +
          cP.draw({
            freq: P.freq,
            grow: P.freq.map((_, i) => ease.io(prog(t, tZiad + 1.0 + i * 0.15, 0.7))),
          });
        g += text(SX + SW - 50, 850, 'Seen by 30 · 14 replies', {
          size: 26,
          fam: 'Inter',
          anchor: 'end',
          fill: W.SKY_D,
          op: W.fadeIn(t, tRead, 0.5),
        });
        s += show(pk, g);
      }
      return s;
    },
  });
})();
