// Scene 2, the idea: on a bar chart the length of a bar shows its value, so the axis starts at
// zero. The fair chart (from 0): 64 and 72 nearly level. Yassin's (from 60): every bar loses 60,
// leaving 4 and 12 units. A cut axis makes small differences look big. The rule is for bar
// charts: a time series graph may start above zero with the break marked by a zigzag.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const ST = D.stalls;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
  const TEMPS = [24, 26, 29, 31, 33, 32, 30, 27];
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
      let s = Board.board(t, { label: 'Check 1: the axis' });
      const kTop = 1 - W.fadeIn(t, tRule, 0.5);
      if (kTop > 0) {
        let a = ink(t, Math.min(tLen, 0.3), 88, 170, 'On a bar chart: length of bar = value', {
          fam: 'Jost',
          weight: 600,
          size: 56,
        });
        a += ink(t, tZero, 1832, 170, 'so the axis starts at 0', {
          anchor: 'end',
          fam: 'Jost',
          weight: 600,
          size: 48,
          fill: W.BRASS_D,
        });
        // the fair chart, from zero
        const fair = { ...Ch.BIG, x: 250, y: 790, w: 560, h: 490, max: 80, tick: 10 };
        fair.labels = ['8A', '8B'];
        fair.ratio = 0.55;
        fair.yTitle = 'Cups sold';
        const kf = W.fadeIn(t, tFair, 0.5);
        if (kf > 0) {
          let c = HUD.T(530, 260, 'Fair: from 0', { size: 52, fill: W.GREEN_D });
          c += Ch.axes(fair, 1);
          c += Ch.bars(
            fair,
            [ST.a, ST.b],
            (i) => K.ease.io(K.prog(t, tFair + 1.2 + i * 0.4, 0.8)),
            (i) => Ch.COL[i],
          );
          // the 60 every bar loses on Yassin's chart
          const kl = W.fadeIn(t, tLoses, 0.6);
          if (kl > 0) {
            const y60 = Ch.yOf(fair, ST.start);
            c += `<g opacity="${kl.toFixed(3)}"><rect x="${fair.x + 2}" y="${y60}" width="${fair.w}" height="${fair.y - y60}" fill="${W.RED_D}" opacity="0.16"/><path d="M ${fair.x} ${y60} H ${fair.x + fair.w + 10}" stroke="${W.RED_D}" stroke-width="4" stroke-dasharray="12 8"/>`;
            c += HUD.T(fair.x + fair.w + 24, (y60 + fair.y) / 2 - 10, 'lost:', {
              anchor: 'start',
              size: 40,
              fill: W.RED_D,
            });
            c +=
              HUD.T(fair.x + fair.w + 24, (y60 + fair.y) / 2 + 50, '60', {
                anchor: 'start',
                size: 64,
                fill: W.RED_D,
              }) + '</g>';
          }
          c += ink(t, tNearly + 0.4, 530, 910, 'nearly the same height', {
            anchor: 'middle',
            size: 40,
            fill: W.INK2,
            out: tCut - 0.3,
          });
          // centred on the board until Yassin's chart comes in beside it
          const dx = 430 * (1 - W.fadeIn(t, tYv - 0.6, 0.8));
          a += `<g opacity="${kf.toFixed(3)}" transform="translate(${dx.toFixed(1)},0)">${c}</g>`;
        }
        // Yassin's chart, from 60
        const cut = { ...Ch.BIG, x: 1220, y: 790, w: 560, h: 490, min: ST.start, max: 74, tick: 2 };
        cut.labels = ['8A', '8B'];
        cut.ratio = 0.55;
        const kc = W.fadeIn(t, tYv, 0.5);
        if (kc > 0) {
          let c = HUD.T(1500, 260, "Yassin's: from 60", { size: 52, fill: W.RED_D });
          c += Ch.axes(cut, 1);
          c += Ch.bars(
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
            c += ink(t, at + 0.5, cut.x + slot * i + slot / 2, Ch.yOf(cut, v) - 22, txt, {
              anchor: 'middle',
              fam: 'Jost',
              weight: 600,
              size: 44,
            });
          });
          c += ink(t, tSame, 1500, 910, 'same data, new picture', {
            anchor: 'middle',
            size: 40,
            fill: W.RED_D,
            out: tCut - 0.3,
          });
          a += `<g opacity="${kc.toFixed(3)}">${c}</g>`;
        }
        a += HUD.timedPill(t, 960, 895, 'A cut axis makes small differences look big', tCut, {
          tone: 'brass',
          size: 44,
        });
        s += `<g opacity="${kTop.toFixed(3)}">${a}</g>`;
      }
      // the rule is for bar charts: a time series graph may start above zero with a zigzag
      const kz = W.fadeIn(t, tRule, 0.5);
      if (kz > 0) {
        const o = { ...Ch.BIG, x: 320, y: 790, w: 1440, h: 470, min: 20, max: 34, tick: 2 };
        o.yTitle = 'Temperature (°C)';
        o.xTitle = 'Month';
        o.xt = 116;
        let a = ink(t, tRule, 88, 160, 'The zero rule is for bar charts.', {
          fam: 'Jost',
          weight: 600,
          size: 56,
        });
        a += ink(
          t,
          tZig,
          88,
          226,
          'A time series graph may start above 0, with the break marked:',
          {
            size: 40,
            fill: W.INK2,
          },
        );
        a += Ch.axes(o, W.fadeIn(t, tZig, 0.5));
        const L = Ch.line(o, TEMPS, K.ease.io(K.prog(t, tZig + 0.6, 2.0)), {
          pad: true,
          sw: 6,
          r: 11,
        });
        a += L.svg;
        L.P.forEach(([x], i) => {
          a += ink(t, tZig + 0.4, x, o.y + 50, MONTHS[i], {
            anchor: 'middle',
            size: 34,
            fill: W.INK,
          });
        });
        const kk = W.fadeIn(t, S.said('zigzag'), 0.5);
        a += `<g opacity="${kk.toFixed(3)}"><path d="M ${o.x - 16} ${o.y - 12} l 32 -12 l -32 -12 l 32 -12" fill="none" stroke="${W.INK}" stroke-width="5"/><circle cx="${o.x}" cy="${o.y - 30}" r="34" fill="none" stroke="${W.BRASS}" stroke-width="5"/></g>`;
        s += `<g opacity="${kz.toFixed(3)}">${a}</g>`;
      }
      // one small kid at a time
      const yPose = by(t, [
        [0, P('handsOnHips', 'smug', -25)],
        [tSame, P('think', 'puzzled', -25)],
      ]);
      s += Board.kid(t, 'yassin', yPose, { x: 1830, h: 210, a: tYv + 0.6, out: tCut - 0.2 });
      s += Board.kid(t, 'layla', P('point', 'explaining', 25), {
        x: 150,
        a: tZig + 1,
        out: S.dur - 0.5,
      });
      return s;
    },
  });
})();
