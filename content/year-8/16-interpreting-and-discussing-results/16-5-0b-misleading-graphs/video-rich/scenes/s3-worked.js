// Scene 3, worked example (exam level): how many times as tall does the 8B bar look? 72 - 60 = 12,
// 64 - 60 = 4, 12 / 4 = 3; really 72 / 64 = 1.125, about 1.1 (8 more cups). Then backwards:
// 50 and 65, the 65 bar looks exactly 4 times as tall: 65 - s = 4(50 - s), 3s = 135, s = 45;
// check 20 = 4 x 5.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const ST = D.stalls,
    B = D.back;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tQ = S.said('Now the exam question'),
        tEach = S.said('Each bar starts at sixty'),
        tTaller = S.said('The taller bar is twelve'),
        tShorter = S.said('The shorter bar is four'),
        tTwelve = S.said('Twelve divided by four'),
        tTruth = S.said('Now the truth'),
        tAbout = S.said('About one point one'),
        tMore = S.said('Eight B sold eight more'),
        tBack = S.said('Exam questions also run'),
        tShows = S.said('A bar chart shows fifty'),
        tWhere = S.said('Where does the axis start'),
        tCall = S.said('Call the start s'),
        tOne = S.said('One is four times'),
        tThat = S.said('That is two hundred'),
        tAdd = S.said('Add four s'),
        tSo = S.said('So s is forty-five'),
        tCheck = S.said('Check: sixty-five');
      const poses = {
        layla: by(t, [
          [0, H('marker', 'determined', 50)],
          [tTruth, P('present', 'explaining', 55)],
          [tBack, P('armsFolded', 'listening', 15)],
          [tCheck, P('stand', 'smug', 15)],
        ]),
        yassin: by(t, [
          [0, P('armsFolded', 'listening', 10)],
          [tTwelve, P('handsOnHips', 'smug', 10)],
          [tTruth, P('stand', 'oops', 10)],
          [tBack, P('think', 'thinking', 10)],
          [tSo, P('stand', 'listening', 10)],
        ]),
        youssef: by(t, [
          [0, P('think', 'thinking', -20)],
          [tMore, P('stand', 'deadpan', -20)],
          [tCall, H('marker', 'determined', -20)],
          [tCheck, P('count', 'explaining', -20)],
        ]),
      };
      let s = St.room(t, S, poses);
      s += W.sheet(1020, 40, 840, 880, W.fadeIn(t, 0.2, 0.5));
      // part 1: how many times as tall does it look?
      const k1 = 1 - W.fadeIn(t, tBack - 0.2, 0.5);
      if (k1 > 0) {
        const o = {
          x: 1660,
          y: 520,
          w: 160,
          h: 300,
          min: ST.start,
          max: 74,
          tick: 2,
          labels: ['8A', '8B'],
          ratio: 0.6,
          ts: 18,
        };
        let a = W.head(1060, 96, 'Exam practice', '', 1);
        a += ink(t, tQ, 1060, 150, 'The axis starts at 60. How many times as tall as', {
          size: 28,
        });
        a += ink(t, tQ, 1060, 188, 'the shorter bar does the taller bar look?', { size: 28 });
        a += Ch.axes(o, W.fadeIn(t, tQ, 0.5));
        a += Ch.bars(
          o,
          [ST.a, ST.b],
          () => W.fadeIn(t, tQ, 0.5),
          (i) => Ch.COL[i],
        );
        a += ink(t, tEach, 1060, 270, 'Measure the parts you can see:', { size: 26, fill: W.INK2 });
        a += ink(t, tTaller, 1060, 330, `taller:   ${ST.b} − ${ST.start} = ${ST.seenB} units`, {
          fam: 'Jost',
          weight: 600,
          size: 38,
        });
        a += ink(t, tShorter, 1060, 390, `shorter:  ${ST.a} − ${ST.start} = ${ST.seenA} units`, {
          fam: 'Jost',
          weight: 600,
          size: 38,
        });
        a += ink(
          t,
          tTwelve,
          1060,
          460,
          `${ST.seenB} ÷ ${ST.seenA} = ${ST.looks}:  looks ${ST.looks} times as tall`,
          { fam: 'Jost', weight: 600, size: 38, fill: W.RED_D },
        );
        a += `<path d="M 1060 520 H 1820" stroke="${W.LINE}" stroke-width="2" opacity="${W.fadeIn(t, tTruth).toFixed(3)}"/>`;
        a += ink(t, tTruth, 1060, 590, `Really:  ${ST.b} ÷ ${ST.a} = ${ST.really}`, {
          fam: 'Jost',
          weight: 600,
          size: 40,
          fill: W.GREEN_D,
        });
        a += ink(t, tAbout, 1060, 650, `about ${Math.round(ST.really * 10) / 10} times as many`, {
          size: 30,
          fill: W.GREEN_D,
        });
        a += ink(t, tMore, 1060, 730, `8B sold ${ST.more} more cups, not 3 times as many.`, {
          size: 30,
          fill: W.INK,
        });
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      // part 2: backwards, find where the axis starts
      const k2 = W.fadeIn(t, tBack, 0.5);
      if (k2 > 0) {
        let a = W.head(1060, 96, 'Exam practice: backwards', '', 1);
        a += ink(
          t,
          tShows,
          1060,
          150,
          `A bar chart shows ${B.lo} and ${B.hi}. The bar for ${B.hi} looks`,
          { size: 28 },
        );
        a += ink(
          t,
          tShows,
          1060,
          188,
          `exactly ${B.times} times as tall. Where does the axis start?`,
          { size: 28 },
        );
        const L = [
          [tCall, 'Call the start s.', 'Inter'],
          [tCall + 1.4, `bars:  ${B.hi} − s  and  ${B.lo} − s`, 'Jost'],
          [tOne, `${B.hi} − s = ${B.times}(${B.lo} − s)`, 'Jost'],
          [tThat, `${B.hi} − s = ${B.rhs} − ${B.times}s`, 'Jost'],
          [tAdd, `3s = ${B.s3}`, 'Jost'],
          [tSo, `s = ${B.s}`, 'Jost'],
        ];
        L.forEach(([at, txt, fam], i) => {
          a += ink(t, at, 1100, 270 + i * 74, txt, {
            fam,
            weight: fam === 'Jost' ? 600 : 500,
            size: fam === 'Jost' ? 40 : 28,
            fill: i === 5 ? W.SKY_D : W.INK,
          });
        });
        a += ink(t, tAdd + 0.3, 1500, 566, '(+4s, then −65)', { size: 24, fill: W.INK2 });
        a += ink(
          t,
          tCheck,
          1100,
          760,
          `Check:  ${B.hi} − ${B.s} = ${B.seenHi},  ${B.lo} − ${B.s} = ${B.seenLo},  ${B.seenHi} = ${B.times} × ${B.seenLo}  ✓`,
          { size: 28, fill: W.GREEN_D },
        );
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
