// Scene 1, hook: the charity fair juice stalls, 8A 64 cups and 8B 72. Yassin's poster: a bar chart
// with its axis from 60, so the 8B bar looks three times as tall. True numbers, false picture.
// The four checks: the axis, the scale, the labels, any pictures.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const ST = D.stalls;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tFinal = S.said('Final count'),
        tA = S.said('eight A sold'),
        tB = S.said('Eight B sold'),
        tMon = S.said('On Monday morning'),
        tBar = S.said('A bar chart'),
        tUnder = S.said('Underneath'),
        tLayla = S.said('Layla reads'),
        tAxis = S.said('the numbers on the axis'),
        tTrue = S.said('Every number on that poster'),
        tNot = S.said('The picture is not'),
        tShape = S.said('A graph can mislead'),
        tChecks = S.said('run four checks');
      const poses = {
        layla: by(t, [
          [0, P('stand', 'listening', 15)],
          [tLayla, P('think', 'thinking', 40)],
          [tAxis, P('point', 'determined', 55)],
          [tShape, P('armsFolded', 'deadpan', 15)],
        ]),
        yassin: by(t, [
          [0, P('stand', 'happy', 10)],
          [tMon, P('present', 'proud', 55)],
          [tLayla, P('handsOnHips', 'smug', 10)],
          [tNot, P('stand', 'oops', 10)],
          [tShape, P('armsFolded', 'listening', 10)],
        ]),
        youssef: by(t, [
          [0, H('phone', 'listening', -20, { headTilt: 6 })],
          [tUnder, P('armsFolded', 'smug', -20)],
          [tTrue, P('stand', 'listening', -25)],
        ]),
      };
      let s = St.room(t, S, poses);
      // the final count
      const kc = W.fadeIn(t, tFinal, 0.5) * (1 - W.fadeIn(t, tMon, 0.5));
      if (kc > 0) {
        let a = W.sheet(1100, 140, 740, 420, 1);
        a += W.head(1140, 196, 'Charity fair', 'Juice stalls: final count', 1, { size: 40 });
        a += ink(t, tA, 1160, 360, `8A    ${ST.a} cups`, { fam: 'Jost', weight: 600, size: 56 });
        a += ink(t, tB, 1160, 460, `8B    ${ST.b} cups`, {
          fam: 'Jost',
          weight: 600,
          size: 56,
          fill: W.SKY_D,
        });
        s += `<g opacity="${kc.toFixed(3)}">${a}</g>`;
      }
      // Yassin's poster: the axis starts at 60
      const kp = W.fadeIn(t, tMon + 0.3, 0.6) * (1 - W.fadeIn(t, tChecks - 0.3, 0.5));
      if (kp > 0) {
        const o = {
          x: 1260,
          y: 760,
          w: 460,
          h: 420,
          min: ST.start,
          max: 74,
          tick: 2,
          yTitle: 'Cups sold',
          labels: ['8A', '8B'],
          ratio: 0.55,
          ts: 24,
        };
        let a = W.sheet(1080, 60, 780, 860, 1);
        a += HUD.T(1120, 130, 'Juice sales', { anchor: 'start', size: 40, fill: W.INK });
        a += Ch.axes(o, W.fadeIn(t, tBar, 0.4));
        a += Ch.bars(
          o,
          [ST.a, ST.b],
          (i) => K.ease.io(K.prog(t, tBar + 0.4 + i * 0.5, 0.8)),
          (i) => Ch.COL[i],
        );
        a += ink(t, tUnder + 0.5, 1490, 870, '8B: THREE TIMES THE SALES', {
          anchor: 'middle',
          fam: 'Jost',
          weight: 700,
          size: 40,
          fill: W.RED_D,
        });
        if (t > tAxis) {
          const kk = W.fadeIn(t, tAxis, 0.5);
          a += `<g opacity="${kk.toFixed(3)}"><rect x="${o.x - 70}" y="${o.y - 26}" width="62" height="44" rx="14" fill="none" stroke="${W.BRASS}" stroke-width="4"/>${HUD.T(o.x - 90, o.y + 60, 'starts at 60', { anchor: 'start', fam: 'Inter', weight: 600, size: 24, fill: W.BRASS_D })}</g>`;
        }
        a += HUD.timedPill(t, 1490, 240, 'True numbers. False picture.', tNot, {
          tone: 'red',
          size: 30,
        });
        s += `<g opacity="${kp.toFixed(3)}">${a}</g>`;
      }
      // the four checks
      const kq = W.fadeIn(t, tChecks - 0.3, 0.5);
      if (kq > 0) {
        let a = W.sheet(1100, 120, 740, 640, 1);
        a += W.head(1140, 180, 'Before you believe a graph', 'Run four checks', 1, { size: 42 });
        ['1  The axis', '2  The scale', '3  The labels', '4  Any pictures'].forEach((c, i) => {
          a += ink(
            t,
            S.said(['the axis,', 'the scale,', 'the labels,', 'any pictures'][i], tChecks),
            1150,
            340 + i * 96,
            c,
            { fam: 'Jost', weight: 600, size: 46 },
          );
        });
        s += `<g opacity="${kq.toFixed(3)}">${a}</g>`;
      }
      s += HUD.banner(t, 0.4, 'Misleading graphs', { size: 72, y: 110, x: 540, out: tMon });
      return s;
    },
  });
})();
