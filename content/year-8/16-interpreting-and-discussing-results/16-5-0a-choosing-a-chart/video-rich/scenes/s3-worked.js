// Scene 3, worked example: Omar's slides 1 to 3, each by the two questions. Slide 1, snack
// choices of 120 students (categorical, shares of one whole): a pie chart is right; falafel
// 42/120 x 360 = 126 degrees. Slide 2, weekly screen time (change over time): a time series
// graph, not a pie. Slide 3, screen time and sleep of 20 students: a scatter graph.
(() => {
  const W = Work;
  const { P, H, by, ink, tabs, verdict } = St;
  const SN = D.snacks,
    SC = D.screen,
    SP = D.scatter.pairs;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tS1 = S.said('Slide one'),
        tNames = S.said('The data are names'),
        tShare = S.said('The question: what share'),
        tShares = S.said('Shares of one whole'),
        tFort = S.said('Forty-two chose'),
        tCalc = S.said('Forty-two out of'),
        tDeg = S.said('is one hundred and twenty-six'),
        tStays = S.said("Omar's first pie"),
        tS2 = S.said('Slide two'),
        tQ = S.said('how did it change'),
        tNeeds = S.said('Change over time needs'),
        tWeeks = S.said('The weeks are in order'),
        tSlope = S.said('the slope of each line'),
        tNoSense = S.said('A pie chart of weeks'),
        tWeek3 = S.said('Week three'),
        tS3 = S.said('Slide three'),
        tTwo = S.said('Two measurements of the same people'),
        tOne = S.said('one point for each'),
        tLink = S.said('Now the link shows'),
        tThree = S.said('Three slides');
      const poses = {
        hussein: by(t, [
          [0, P('armsFolded', 'listening', 25)],
          [tS2, P('think', 'thinking', 25)],
          [tS3, P('present', 'explaining', 55)],
          [tLink, P('armsFolded', 'deadpan', 25)],
        ]),
        rehab: by(t, [
          [0, P('stand', 'listening', 10)],
          [tS2, H('phone', 'determined', 10, { headTilt: 6 })],
          [tNeeds, P('point', 'explaining', 50)],
          [tS3, P('stand', 'listening', 10)],
          [tThree, P('handsOnHips', 'smug', 10)],
        ]),
        omar: by(t, [
          [0, P('present', 'explaining', 55)],
          [tStays, P('handsOnHips', 'smug', -25)],
          [tNoSense, P('shrug', 'deadpan', -25)],
          [tS3, P('think', 'listening', -20)],
          [tThree, P('stand', 'happy', -20)],
        ]),
      };
      let s = St.room(t, S, poses);
      s += W.sheet(1040, 40, 820, 880, W.fadeIn(t, 0.2, 0.5));
      const cur = t < tS2 ? 1 : t < tS3 ? 2 : 3;
      const done = t > tThree ? [1, 2, 3] : t > tS3 ? [1, 2] : t > tS2 ? [1] : [];
      s += tabs(1080, 70, t < tThree ? cur : 0, W.fadeIn(t, 0.3), done);
      // slide 1: the pie chart of 120 snack choices
      const k1 = W.fadeIn(t, tS1, 0.5) * (1 - W.fadeIn(t, tS2 - 0.3, 0.4));
      if (k1 > 0) {
        let a = HUD.T(1080, 170, 'Favourite canteen snack (120 students)', {
          anchor: 'start',
          size: 32,
          fill: W.INK,
        });
        a += ink(t, tNames, 1080, 214, 'Names → categorical data', { size: 26, fill: W.INK2 });
        a += ink(t, tShare, 1080, 252, 'Question: what share of Year 8 chose each snack?', {
          size: 26,
          fill: W.INK2,
        });
        const sweep = W.fadeIn(t, tShares, 1.6);
        a += Ch.pie(1290, 500, 170, SN.freq, sweep, {
          hl: t > tFort ? 0 : -1,
          pull: 18 * W.fadeIn(t, tFort, 0.5),
        });
        SN.names.forEach((n, i) => {
          const y = 380 + i * 54;
          const k = W.fadeIn(t, tShares + 0.4 + i * 0.25, 0.4);
          if (k <= 0) return;
          a += `<g opacity="${k.toFixed(3)}"><rect x="1510" y="${y - 22}" width="24" height="24" fill="${Ch.COL[i]}" stroke="${W.INK}" stroke-width="1.5"/>`;
          a += HUD.T(1546, y, n, {
            anchor: 'start',
            fam: 'Inter',
            weight: 500,
            size: 24,
            fill: W.INK,
          });
          a += HUD.T(1830, y, String(SN.freq[i]), {
            anchor: 'end',
            size: 28,
            fill: i === 0 && t > tFort ? W.SKY_D : W.INK,
          });
          a += '</g>';
        });
        a += ink(
          t,
          tCalc,
          1080,
          760,
          `Falafel:  ${SN.freq[0]}/${SN.total} × 360° = ${Math.round(SN.angles[0])}°`,
          { fam: 'Jost', weight: 600, size: 40 },
        );
        a += HUD.timedPill(t, 1290, 500, `${Math.round(SN.angles[0])}°`, tDeg + 0.6, {
          tone: 'dark',
          size: 30,
        });
        a += verdict(t, tStays, 1080, 850, true, 'Pie chart: parts of one whole');
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      // slide 2: weekly screen time as a time series graph
      const k2 = W.fadeIn(t, tS2, 0.5) * (1 - W.fadeIn(t, tS3 - 0.3, 0.4));
      if (k2 > 0) {
        const o = {
          x: 1160,
          y: 700,
          w: 640,
          h: 380,
          max: 7,
          tick: 1,
          yTitle: 'Hours per day',
          xTitle: 'Week of term',
          yt: 58,
          xt: 64,
        };
        let a = HUD.T(1080, 170, 'Average daily screen time, each week', {
          anchor: 'start',
          size: 32,
          fill: W.INK,
        });
        a += ink(t, tQ, 1080, 214, 'Question: how did it change over the term?', {
          size: 26,
          fill: W.INK2,
        });
        // Omar's version, crossed out
        const kp = W.fadeIn(t, tS2 + 0.2) * (1 - W.fadeIn(t, tNeeds + 0.6, 0.5));
        if (kp > 0) {
          let p = Ch.pie(1440, 480, 170, SC.hours, 1, { cols: Ch.COL.concat(Ch.COL) });
          const xk = W.fadeIn(t, tQ + 0.8, 0.5);
          p += `<path d="M 1250 290 L ${1250 + 380 * xk} ${290 + 380 * xk} M 1630 290 L ${1630 - 380 * xk} ${290 + 380 * xk}" stroke="${W.RED_D}" stroke-width="8" stroke-linecap="round"/>`;
          a += `<g opacity="${kp.toFixed(3)}">${p}</g>`;
        }
        const ka = W.fadeIn(t, tNeeds + 0.6, 0.5);
        if (ka > 0) {
          a += Ch.axes(o, ka);
          const dx = o.w / 11;
          for (let i = 0; i < 12; i++)
            a += `<g opacity="${ka.toFixed(3)}">${HUD.T(o.x + dx * i, o.y + 32, String(i + 1), { fam: 'Inter', weight: 500, size: 20, fill: W.INK2 })}</g>`;
          const L = Ch.line(o, SC.hours, K.ease.io(K.prog(t, tWeeks, 3.2)));
          a += L.svg;
          if (t > tSlope) {
            const [p4, p6] = [L.P[3], L.P[5]],
              [p6b, p10] = [L.P[5], L.P[9]];
            const kk = W.fadeIn(t, tSlope, 0.5);
            a += `<g opacity="${kk.toFixed(3)}"><path d="M ${p4[0]} ${p4[1] - 22} L ${p6[0]} ${p6[1] - 22}" stroke="${W.BRASS}" stroke-width="5" stroke-linecap="round"/>${HUD.T((p4[0] + p6[0]) / 2 - 20, (p4[1] + p6[1]) / 2 - 44, 'rise', { fam: 'Inter', size: 24, fill: W.BRASS_D })}`;
            a += `<path d="M ${p6b[0] + 10} ${p6b[1] - 22} L ${p10[0] + 10} ${p10[1] - 22}" stroke="${W.BRASS}" stroke-width="5" stroke-linecap="round"/>${HUD.T((p6b[0] + p10[0]) / 2 + 40, (p6b[1] + p10[1]) / 2 - 34, 'fall', { fam: 'Inter', size: 24, fill: W.BRASS_D })}</g>`;
          }
        }
        a += verdict(t, tNoSense, 1080, 850, false, 'Pie of weeks: not parts of a whole', {
          size: 30,
        });
        a += HUD.timedPill(t, 1450, 260, 'Week 3 is not a slice of anything', tWeek3, {
          tone: 'red',
          size: 26,
        });
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      // slide 3: screen time and sleep, one point per student
      const k3 = W.fadeIn(t, tS3, 0.5);
      if (k3 > 0) {
        const o = {
          x: 1170,
          y: 720,
          w: 620,
          h: 400,
          xmin: 1,
          xmax: 8,
          ymin: 5,
          ymax: 9.5,
          xtick: 1,
          ytick: 1,
          zig: true,
          xTitle: 'Screen time (hours per day)',
          yTitle: 'Sleep (hours)',
        };
        let a = HUD.T(1080, 170, 'Screen time and sleep (20 students)', {
          anchor: 'start',
          size: 32,
          fill: W.INK,
        });
        a += ink(t, tTwo, 1080, 214, 'Two measurements of the same people', {
          size: 26,
          fill: W.INK2,
        });
        a += Ch.scatterAxes(o, W.fadeIn(t, tTwo + 0.4, 0.5));
        a += Ch.scatter(o, SP, (i) => W.fadeIn(t, tOne + 0.2 + i * 0.12, 0.3)).svg;
        a += HUD.timedPill(t, 1610, 300, 'more screen time, less sleep', tLink + 0.6, {
          tone: 'brass',
          size: 26,
        });
        a += verdict(t, tOne, 1080, 862, true, 'Scatter graph: one point each, not joined', {
          size: 30,
        });
        s += `<g opacity="${k3.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
