// Scene 1, hook: the charity fair juice stalls, 8A 64 cups and 8B 72. Yassin's poster: a bar chart
// with its axis from 60, so the 8B bar looks three times as tall. True numbers, false picture.
// The four checks: the axis, the scale, the labels, any pictures. The classroom with the kids is
// the opening shot only (about 5 s); then the board fills the frame (docs/RICH_VIDEO_LAYOUT.md).
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const ST = D.stalls;
  const SWITCH = 5.4;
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
        tNot = S.said('The picture is not'),
        tShape = S.said('A graph can mislead'),
        tChecks = S.said('run four checks');
      let s = '';
      // the opening shot: the classroom after the fair, the three kids
      if (t < SWITCH + 0.6) {
        const poses = {
          layla: P('stand', 'listening', 15),
          yassin: by(t, [
            [0, P('stand', 'happy', 10)],
            [3, P('handsOnHips', 'proud', 10)],
          ]),
          youssef: H0,
        };
        s += St.room(t, S, poses);
        s += HUD.banner(t, 0.4, 'Misleading graphs', {
          size: 72,
          y: 120,
          x: 960,
          out: SWITCH - 0.6,
        });
      }
      const kb = Board.fi(t, SWITCH, 0.6);
      if (kb <= 0) return s;
      const poster = t > tMon && t < tChecks;
      let a = Board.board(t, { label: poster ? 'Year 8 noticeboard' : 'Charity fair' });
      // the final count: two stalls, large
      const kc = 1 - W.fadeIn(t, tMon, 0.5);
      if (kc > 0) {
        let c = HUD.T(960, 180, 'Juice stalls: final count', { size: 64, fill: W.INK });
        [
          [480, '8A', ST.a, tA, W.INK],
          [1440, '8B', ST.b, tB, W.SKY_D],
        ].forEach(([x, n, v, at, col]) => {
          c += Ch.cup(x, 640, 200, 260, W.fadeIn(t, Math.max(at, SWITCH), 0.5));
          c += ink(t, Math.max(at, SWITCH), x, 780, n, {
            anchor: 'middle',
            fam: 'Jost',
            weight: 600,
            size: 72,
          });
          c += ink(t, Math.max(at, SWITCH) + 0.3, x, 880, `${v} cups`, {
            anchor: 'middle',
            fam: 'Jost',
            weight: 600,
            size: 88,
            fill: col,
          });
        });
        a += `<g opacity="${kc.toFixed(3)}">${c}</g>`;
      }
      // Yassin's poster: the axis starts at 60
      const kp = W.fadeIn(t, tMon + 0.3, 0.6) * (1 - W.fadeIn(t, tChecks - 0.3, 0.5));
      if (kp > 0) {
        const o = { ...Ch.BIG, x: 580, y: 790, w: 820, h: 560, min: ST.start, max: 74, tick: 2 };
        o.yTitle = 'Cups sold';
        o.labels = ['8A', '8B'];
        o.ratio = 0.55;
        o.ls = 44;
        let c = HUD.T(980, 160, 'Juice sales', { size: 64, fill: W.INK });
        // pins at the poster's top corners
        c += [520, 1460]
          .map(
            (x) =>
              `<circle cx="${x}" cy="110" r="12" fill="${W.RED_D}" stroke="${W.INK}" stroke-width="3"/>`,
          )
          .join('');
        c += Ch.axes(o, W.fadeIn(t, tBar, 0.4));
        c += Ch.bars(
          o,
          [ST.a, ST.b],
          (i) => K.ease.io(K.prog(t, tBar + 0.4 + i * 0.5, 0.8)),
          (i) => Ch.COL[i],
        );
        c += ink(t, tUnder + 0.5, 980, 905, '8B: THREE TIMES THE SALES', {
          anchor: 'middle',
          fam: 'Jost',
          weight: 700,
          size: 60,
          fill: W.RED_D,
        });
        if (t > tAxis) {
          const kk = W.fadeIn(t, tAxis, 0.5);
          c += `<g opacity="${kk.toFixed(3)}"><rect x="${o.x - 74}" y="${o.y - 34}" width="66" height="56" rx="16" fill="none" stroke="${W.BRASS}" stroke-width="5"/>`;
          c += HUD.T(330, 700, 'starts', {
            anchor: 'middle',
            fam: 'Jost',
            weight: 600,
            size: 44,
            fill: W.BRASS_D,
          });
          c += HUD.T(330, 752, 'at 60', {
            anchor: 'middle',
            fam: 'Jost',
            weight: 600,
            size: 44,
            fill: W.BRASS_D,
          });
          c += `<path d="M 420 730 Q 480 760 ${o.x - 80} ${o.y - 8}" fill="none" stroke="${W.BRASS_D}" stroke-width="4"/></g>`;
        }
        c += HUD.timedPill(t, 1640, 330, 'True numbers.', tNot - 1.6, { tone: 'green', size: 40 });
        c += HUD.timedPill(t, 1640, 440, 'False picture.', tNot, { tone: 'red', size: 40 });
        a += `<g opacity="${kp.toFixed(3)}">${c}</g>`;
      }
      // the four checks, as four large tiles
      const kq = W.fadeIn(t, tChecks - 0.3, 0.5);
      if (kq > 0) {
        let c = HUD.T(960, 170, 'Before you believe a graph: run four checks', {
          size: 60,
          fill: W.INK,
        });
        ['The axis', 'The scale', 'The labels', 'Any pictures'].forEach((w, i) => {
          const at = S.said(['the axis,', 'the scale,', 'the labels,', 'any pictures'][i], tChecks);
          const k = W.fadeIn(t, at, 0.4);
          if (k <= 0) return;
          const x = 120 + (i % 2) * 860,
            y = 250 + Math.floor(i / 2) * 330;
          c += `<g opacity="${k.toFixed(3)}"><rect x="${x}" y="${y}" width="820" height="290" rx="28" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="3"/>`;
          c += HUD.T(x + 110, y + 185, String(i + 1), { size: 120, fill: W.BRASS_D });
          c += HUD.T(x + 220, y + 175, w, { anchor: 'start', size: 84, fill: W.INK }) + '</g>';
        });
        a += `<g opacity="${kq.toFixed(3)}">${c}</g>`;
      }
      // one small kid at a time, only while doing something
      a += Board.kid(t, 'yassin', P('present', 'proud', 30), {
        x: 170,
        a: tMon + 0.4,
        out: tLayla - 0.3,
      });
      const lPose = by(t, [
        [0, P('think', 'thinking', 30)],
        [tAxis, P('point', 'determined', 30)],
        [tShape, P('armsFolded', 'deadpan', 20)],
      ]);
      a += Board.kid(t, 'layla', lPose, { x: 150, a: tLayla, out: tChecks - 0.4 });
      return s + `<g opacity="${kb.toFixed(3)}">${a}</g>`;
    },
  });
  const H0 = St.H('phone', 'listening', -20, { headTilt: 6 });
})();
