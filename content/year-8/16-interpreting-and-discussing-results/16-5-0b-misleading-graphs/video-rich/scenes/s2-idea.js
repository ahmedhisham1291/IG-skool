// Scene 2, the idea: on a bar chart the length of a bar shows its value, so the axis starts at
// zero. The fair chart (from 0): 64 and 72 nearly level. Yassin's (from 60): every bar loses 60,
// leaving 4 and 12 units. A cut axis makes small differences look big. The rule is for bar
// charts: a time series graph may start above zero with the break marked by a zigzag.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const ST = D.stalls;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tLen = S.said('the length of each bar'),
        tZero = S.said('So the axis must start'),
        tFair = S.said('Here is the fair version'),
        tNearly = S.said('The bars are nearly'),
        tYv = S.said("Now Yassin's version"),
        tLoses = S.said('Every bar loses'),
        tLeftA = S.said('The eight A bar is left'),
        tLeftB = S.said('The eight B bar is left'),
        tSame = S.said('Same data'),
        tCut = S.said('A cut axis'),
        tRule = S.said('This rule is for bar charts'),
        tZig = S.said('A time series graph may');
      const poses = {
        layla: by(t, [
          [0, P('present', 'explaining', 55)],
          [tFair, P('stand', 'listening', 15)],
          [tLeftA, P('count', 'explaining', 15)],
          [tCut, P('armsFolded', 'determined', 15)],
        ]),
        yassin: by(t, [
          [0, P('armsFolded', 'listening', 10)],
          [tYv, P('handsOnHips', 'smug', 10)],
          [tSame, P('think', 'puzzled', 10)],
        ]),
        youssef: by(t, [
          [0, P('stand', 'listening', -20)],
          [tLoses, P('think', 'thinking', -20)],
          [tRule, P('stand', 'listening', -20)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.5, 1.42, -4.8], to: [-0.4, 1.4, -4.5] });
      s += W.sheet(980, 40, 880, 880, W.fadeIn(t, 0.2, 0.5));
      s += W.head(1020, 96, 'On a bar chart', 'Length of bar = value', W.fadeIn(t, tLen, 0.5), {
        size: 40,
      });
      s += ink(t, tZero, 1440, 144, 'so the axis starts at 0', {
        size: 30,
        fill: W.BRASS_D,
        fam: 'Jost',
        weight: 600,
      });
      const kTop = 1 - W.fadeIn(t, tRule, 0.5);
      // the fair chart, from zero
      const fair = {
        x: 1080,
        y: 720,
        w: 300,
        h: 480,
        max: 80,
        tick: 10,
        labels: ['8A', '8B'],
        ratio: 0.55,
        yTitle: 'Cups sold',
        yt: 56,
      };
      const kf = W.fadeIn(t, tFair, 0.5) * kTop;
      if (kf > 0) {
        let a = HUD.T(1230, 210, 'Fair: from 0', { size: 30, fill: W.GREEN_D });
        a += Ch.axes(fair, 1);
        a += Ch.bars(
          fair,
          [ST.a, ST.b],
          (i) => K.ease.io(K.prog(t, tFair + 1.2 + i * 0.4, 0.8)),
          (i) => Ch.COL[i],
        );
        // the 60 every bar loses on Yassin's chart
        const kl = W.fadeIn(t, tLoses, 0.6);
        if (kl > 0) {
          const y60 = Ch.yOf(fair, ST.start);
          a += `<g opacity="${kl.toFixed(3)}"><rect x="${fair.x + 2}" y="${y60}" width="${fair.w}" height="${fair.y - y60}" fill="${W.RED_D}" opacity="0.18"/><path d="M ${fair.x} ${y60} H ${fair.x + fair.w + 10}" stroke="${W.RED_D}" stroke-width="3" stroke-dasharray="10 6"/>`;
          a +=
            HUD.T(fair.x + fair.w + 14, (y60 + fair.y) / 2, 'lost:', {
              anchor: 'start',
              fam: 'Inter',
              weight: 600,
              size: 24,
              fill: W.RED_D,
            }) +
            HUD.T(fair.x + fair.w + 14, (y60 + fair.y) / 2 + 30, '60', {
              anchor: 'start',
              fam: 'Inter',
              weight: 600,
              size: 24,
              fill: W.RED_D,
            }) +
            '</g>';
        }
        a += ink(t, tNearly + 0.4, 1230, 820, 'nearly the same height', {
          anchor: 'middle',
          size: 24,
          fill: W.INK2,
        });
        s += `<g opacity="${kf.toFixed(3)}">${a}</g>`;
      }
      // Yassin's chart, from 60
      const cut = {
        x: 1590,
        y: 720,
        w: 250,
        h: 480,
        min: ST.start,
        max: 74,
        tick: 2,
        labels: ['8A', '8B'],
        ratio: 0.55,
      };
      const kc = W.fadeIn(t, tYv, 0.5) * kTop;
      if (kc > 0) {
        let a = HUD.T(1715, 210, "Yassin's: from 60", { size: 30, fill: W.RED_D });
        a += Ch.axes(cut, 1);
        a += Ch.bars(
          cut,
          [ST.a, ST.b],
          (i) => K.ease.io(K.prog(t, tYv + 1.0 + i * 0.4, 0.8)),
          (i) => Ch.COL[i],
        );
        const slot = cut.w / 2;
        [
          [0, tLeftA, `${ST.a} − ${ST.start} = ${ST.seenA}`],
          [1, tLeftB, `${ST.b} − ${ST.start} = ${ST.seenB}`],
        ].forEach(([i, at, txt]) => {
          const v = [ST.a, ST.b][i];
          const x = cut.x + slot * i + slot / 2;
          s += '';
          a += ink(t, at + 0.5, x, Ch.yOf(cut, v) - 18, txt, {
            anchor: 'middle',
            fam: 'Jost',
            weight: 600,
            size: 23,
            fill: W.INK,
          });
        });
        a += ink(t, tSame, 1715, 820, 'same data, new picture', {
          anchor: 'middle',
          size: 24,
          fill: W.RED_D,
        });
        s += `<g opacity="${kc.toFixed(3)}">${a}</g>`;
      }
      s += HUD.timedPill(t, 1420, 880, 'A cut axis makes small differences look big', tCut, {
        tone: 'brass',
        size: 28,
        out: tRule,
      });
      // the rule is for bar charts: a time series graph may start above zero with a zigzag
      const kz = W.fadeIn(t, tRule, 0.5);
      if (kz > 0) {
        const o = {
          x: 1180,
          y: 760,
          w: 560,
          h: 400,
          min: 20,
          max: 34,
          tick: 2,
          yTitle: 'Temperature (°C)',
          yt: 60,
          xTitle: 'Month',
          xt: 40,
        };
        let a = ink(t, tRule, 1020, 220, 'The zero rule is for bar charts.', {
          fam: 'Jost',
          weight: 600,
          size: 34,
        });
        a += ink(
          t,
          tZig,
          1020,
          266,
          'A time series graph may start above 0, with the break marked:',
          { size: 24, fill: W.INK2 },
        );
        a += Ch.axes(o, W.fadeIn(t, tZig, 0.5));
        a += Ch.line(o, [24, 26, 29, 31, 33, 32, 30, 27], K.ease.io(K.prog(t, tZig + 0.6, 2.0)), {
          pad: true,
        }).svg;
        const kk = W.fadeIn(t, S.said('zigzag'), 0.5);
        a += `<g opacity="${kk.toFixed(3)}"><path d="M ${o.x - 10} ${o.y - 10} l 20 -8 l -20 -8 l 20 -8" fill="none" stroke="${W.INK}" stroke-width="3"/><circle cx="${o.x}" cy="${o.y - 22}" r="30" fill="none" stroke="${W.BRASS}" stroke-width="4"/></g>`;
        s += `<g opacity="${kz.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
