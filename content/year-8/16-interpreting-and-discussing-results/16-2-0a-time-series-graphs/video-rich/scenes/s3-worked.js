// Scene 3, worked example at exam level: a gaming laptop's value at the end of each year,
// 40 000, 31 000, 25 000, 21 000, 18 500 EGP. (a) the graph; (b) the year with the biggest loss:
// changes -9000, -6000, -4000, -2500, so the first year, the steepest line down; (c) the trend:
// down every year, by less each year; (d) estimate after 1.5 years: half way, 28 000 EGP.
(() => {
  const { ease, prog, mix } = K;
  const L = D.laptop;
  const egp = (v) => v.toLocaleString('en-GB').replace(/,/g, ' ');
  const yFmt = (v) => (v === 0 ? '0' : egp(v));
  Lesson.add({
    id: 's3',
    lines: [
      'Now an exam-style question.',
      "Mahmoud's brother bought a gaming laptop for forty thousand Egyptian pounds.",
      'The table shows its value at the end of each year, for four years.',
      {
        text: 'Thirty-one thousand, twenty-five thousand, twenty-one thousand, and eighteen thousand five hundred.',
        hold: 0.4,
      },
      {
        text: 'Part A: draw the graph. Age across, value up the side, points joined with straight lines.',
        hold: 0.4,
      },
      'Part B: in which year did the laptop lose the most value?',
      'Do not guess from the picture. Work out each change between neighbouring points.',
      'In the first year: forty thousand take away thirty-one thousand. Nine thousand lost.',
      'Then six thousand. Then four thousand. Then two thousand five hundred.',
      {
        text: 'The biggest loss is nine thousand, in the first year: the steepest line going down.',
        hold: 0.4,
      },
      'Part C: describe the trend.',
      { text: 'The value goes down every year, but it loses less each year.', hold: 0.4 },
      'Part D: estimate the value after one and a half years.',
      'Go up from one and a half to the line, then across to the value axis.',
      'Half way between thirty-one thousand and twenty-five thousand: twenty-eight thousand pounds.',
      { text: 'It is an estimate. Nobody checked the price on that exact day.', hold: 0.8 },
    ],
    draw(t, S) {
      const tTab = S.said('The table shows'),
        tA = S.said('Part A'),
        tB = S.said('Part B'),
        tEach = S.said('Work out each'),
        tThen = S.said('Then six'),
        tBig = S.said('The biggest loss'),
        tC = S.said('Part C'),
        tCa = S.said('The value goes down'),
        tD = S.said('Part D'),
        tUp = S.said('Go up from'),
        tHalf = S.said('Half way between'),
        t28 = S.said('twenty-eight thousand pounds'),
        tEst = S.said('It is an estimate');
      const cols = [
        S.said("Mahmoud's brother") + 1.6,
        S.said('Thirty-one thousand,', 3),
        S.said('twenty-five thousand,', 3),
        S.said('twenty-one thousand,', 3),
        S.said('eighteen thousand five', 3),
      ];
      const chg = [
        S.said('Nine thousand lost'),
        S.said('Then six'),
        S.said('Then four'),
        S.said('Then two'),
      ];
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -7.8], [-0.8, 1.75, -7.3], k1),
        tgt: [-0.8, 1.0, 3],
        fov: 42,
        cx: 470,
        cy: 600,
      });
      const R = Pl.classroom(C, t);
      const mPose =
        t < tB
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 30 }
          : t < tC
            ? { ...Kids.holding('marker'), face: 'determined', turn: 30 }
            : { ...Cast.pose('present'), face: 'explaining', turn: 30 };
      const aPose =
        t < tD
          ? { ...Cast.pose('stand'), face: 'listening', turn: 25 }
          : { ...Cast.pose('think'), face: 'thinking', turn: 25 };
      const nPose = {
        ...Kids.holding('phone'),
        face: t < tEst ? 'listening' : 'deadpan',
        turn: 20,
        headTilt: 5,
      };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'aya', -2.6, 0.8, t, aPose),
          Kids.at(C, 'mahmoud', -1.2, 0.4, t, mPose),
          Kids.at(C, 'noha', 0.2, 0.9, t, nPose),
        ]);
      // the exam sheet: question, table, graph
      s += Work.sheet(1000, 30, 880, 880, Work.fadeIn(t, 0.3, 0.6));
      s += HUD.T(1040, 82, 'Exam practice', {
        anchor: 'start',
        fam: 'Inter',
        weight: 500,
        size: 26,
        fill: Work.INK2,
      });
      s += TS.table(t, {
        a: tTab - 0.2,
        at: cols.map((c) => c + 0.2),
        x: 1040,
        y: 110,
        hw: 190,
        cw: 124,
        rh: 52,
        size: 28,
        h1: 'Age (years)',
        h2: 'Value (EGP)',
        xs: L.t,
        vals: L.v,
        fmt: egp,
      });
      s += TS.graph(t, {
        x: 1220,
        y: 300,
        w: 600,
        h: 440,
        n: 5,
        xs: L.t,
        vals: L.v,
        yMax: 40000,
        yStep: 10000,
        yFmt,
        yLabGap: 150,
        pad: 0,
        xLabel: 'Age of laptop (years)',
        yLabel: 'Value (EGP)',
        title: 'Value of the laptop',
        colour: Work.SKY_D,
        at: {
          axes: tA + 0.8,
          xLab: tA + 2.0,
          yLab: tA + 2.6,
          title: tA + 0.8,
          pts: L.v.map((_, i) => tA + 2.4 + i * 0.4),
          join: tA + 4.6,
        },
        chg: { a: chg, text: (d) => egp(d).replace('-', '−') },
        hl: { seg: L.fall, a: tBig, col: Work.RED_D },
        est: { i: 1.5, v: L.est, a: tUp + 0.3, label: '28 000', labelAt: t28 },
      });
      // the working card: one row per part
      s += HUD.card(t, {
        a: tBig,
        x: 50,
        y: 40,
        w: 880,
        title: 'Working',
        rows: [
          {
            a: tBig + 0.4,
            segs: [
              ['b  ', HUD.C.muted],
              ['Year 1: lost 9 000 EGP', HUD.C.white],
            ],
            size: 40,
          },
          {
            a: tCa,
            segs: [
              ['c  ', HUD.C.muted],
              ['Down every year, by less', HUD.C.white],
            ],
            size: 40,
          },
          {
            a: tHalf,
            segs: [
              ['d  ', HUD.C.muted],
              ['(31 000 + 25 000) ÷ 2', HUD.C.white],
            ],
            size: 40,
          },
          {
            a: t28,
            segs: [
              ['    = 28 000 EGP  ', HUD.C.successInk],
              ['(estimate)', HUD.C.muted],
            ],
            size: 40,
            gap: 8,
          },
        ],
      });
      if (t > tEach && t < tBig)
        s += HUD.timedPill(
          t,
          1440,
          960 - 70 - 20,
          'Change = next value − this value',
          tEach + 0.3,
          { tone: 'brass', size: 26 },
        );
      return s;
    },
  });
})();
