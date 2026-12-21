// Scene 3, worked example (exam level): how many times as tall does the 8B bar look? 72 - 60 = 12,
// 64 - 60 = 4, 12 / 4 = 3; really 72 / 64 = 1.125, about 1.1 (8 more cups). Then backwards:
// 50 and 65, the 65 bar looks exactly 4 times as tall: 65 - s = 4(50 - s), 3s = 135, s = 45;
// check 20 = 4 x 5. Each line appears when the voice says it, and earlier lines stay.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const ST = D.stalls,
    B = D.back;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  // A brass bracket beside a bar from value v0 to v1, with its length written next to it.
  function bracket(o, x, v0, v1, text, k) {
    if (k <= 0) return '';
    const y0 = Ch.yOf(o, v0),
      y1 = Ch.yOf(o, v1);
    return `<g opacity="${k.toFixed(3)}"><path d="M ${x - 10} ${y0} H ${x} V ${y1} H ${x - 10}" fill="none" stroke="${W.BRASS_D}" stroke-width="5"/>${HUD.T(x + 14, (y0 + y1) / 2 + 18, text, { anchor: 'start', size: 52, fill: W.BRASS_D })}</g>`;
  }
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
        tCall = S.said('Call the start s'),
        tOne = S.said('One is four times'),
        tThat = S.said('That is two hundred'),
        tAdd = S.said('Add four s'),
        tSo = S.said('So s is forty-five'),
        tCheck = S.said('Check: sixty-five');
      let s = Board.board(t, { label: 'Exam practice' });
      // part 1: how many times as tall does it look?
      const k1 = 1 - W.fadeIn(t, tBack - 0.2, 0.5);
      if (k1 > 0) {
        const o = { ...Ch.BIG, x: 250, y: 820, w: 520, h: 500, min: ST.start, max: 74, tick: 2 };
        o.labels = ['8A', '8B'];
        o.ratio = 0.6;
        let a = ink(
          t,
          tQ,
          88,
          160,
          'The axis starts at 60. How many times as tall as the shorter bar',
          {
            size: 44,
          },
        );
        a += ink(t, tQ, 88, 218, 'does the taller bar look?', { size: 44 });
        a += Ch.axes(o, W.fadeIn(t, tQ, 0.5));
        a += Ch.bars(
          o,
          [ST.a, ST.b],
          () => W.fadeIn(t, tQ, 0.5),
          (i) => Ch.COL[i],
        );
        a += bracket(o, 476, ST.start, ST.a, String(ST.seenA), W.fadeIn(t, tShorter, 0.4));
        a += bracket(o, 736, ST.start, ST.b, String(ST.seenB), W.fadeIn(t, tTaller, 0.4));
        const X = 920;
        a += ink(t, tEach, X, 330, 'Measure the parts you can see:', { size: 40, fill: W.INK2 });
        a += ink(t, tTaller, X, 420, `taller:   ${ST.b} − ${ST.start} = ${ST.seenB} units`, J(56));
        a += ink(t, tShorter, X, 500, `shorter:  ${ST.a} − ${ST.start} = ${ST.seenA} units`, J(56));
        a += ink(t, tTwelve, X, 590, `${ST.seenB} ÷ ${ST.seenA} = ${ST.looks}`, J(64, W.RED_D));
        a += ink(t, tTwelve + 0.5, X + 370, 590, `looks ${ST.looks} times as tall`, J(48, W.RED_D));
        a += `<path d="M ${X} 630 H 1830" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, tTruth).toFixed(3)}"/>`;
        a += ink(t, tTruth, X, 712, `Really:  ${ST.b} ÷ ${ST.a} = ${ST.really}`, J(60, W.GREEN_D));
        a += ink(t, tAbout, X, 784, `about ${Math.round(ST.really * 10) / 10} times as many`, {
          size: 44,
          fill: W.GREEN_D,
        });
        a += ink(t, tMore, X, 870, `8B sold ${ST.more} more cups, not 3 times as many.`, {
          size: 40,
        });
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      // part 2: backwards, find where the axis starts
      const k2 = W.fadeIn(t, tBack, 0.5);
      if (k2 > 0) {
        let a = ink(
          t,
          tShows,
          88,
          160,
          `A bar chart shows ${B.lo} and ${B.hi}. The bar for ${B.hi} looks exactly`,
          { size: 44 },
        );
        a += ink(t, tShows, 88, 218, `${B.times} times as tall. Where does the axis start?`, {
          size: 44,
        });
        const L = [
          [tCall, 'Call the start s.', { size: 44 }],
          [tCall + 1.4, `bars:  ${B.hi} − s  and  ${B.lo} − s`, J(56)],
          [tOne, `${B.hi} − s = ${B.times}(${B.lo} − s)`, J(64)],
          [tThat, `${B.hi} − s = ${B.rhs} − ${B.times}s`, J(64)],
          [tAdd, `3s = ${B.s3}`, J(64)],
          [tSo, `s = ${B.s}`, J(72, W.SKY_D)],
        ];
        L.forEach(([at, txt, st], i) => (a += ink(t, at, 140, 320 + i * 92, txt, st)));
        a += ink(t, tAdd + 0.3, 520, 688, '(+4s, then −65)', { size: 40, fill: W.INK2 });
        a += ink(
          t,
          tCheck,
          88,
          905,
          `Check:  ${B.hi} − ${B.s} = ${B.seenHi},   ${B.lo} − ${B.s} = ${B.seenLo},   ${B.seenHi} = ${B.times} × ${B.seenLo}  ✓`,
          { size: 44, fill: W.GREEN_D },
        );
        // the chart of the question: the axis start unknown until s is found
        const o = { ...Ch.BIG, x: 1300, y: 780, w: 480, h: 480, min: B.s, max: B.hi, tick: 5 };
        o.labels = ['A', 'B'];
        o.ratio = 0.55;
        o.noNumbers = t < tSo;
        const kc = W.fadeIn(t, tShows + 0.6, 0.5);
        if (kc > 0) {
          let c = Ch.axes(o, 1);
          c += Ch.bars(
            o,
            [B.lo, B.hi],
            () => 1,
            (i) => Ch.COL[i],
          );
          const slot = o.w / 2;
          [B.lo, B.hi].forEach((v, i) => {
            c += HUD.T(o.x + slot * i + slot / 2, Ch.yOf(o, v) - 20, String(v), {
              size: 52,
              fill: W.INK,
            });
          });
          if (t < tSo)
            c += HUD.T(o.x - 20, o.y + 16, 's = ?', { anchor: 'end', size: 48, fill: W.SKY_D });
          else
            c += `<rect x="${o.x - 78}" y="${o.y - 32}" width="66" height="54" rx="16" fill="none" stroke="${W.SKY_D}" stroke-width="5" opacity="${W.fadeIn(t, tSo).toFixed(3)}"/>`;
          c += bracket(
            o,
            o.x + slot * 2 - 4,
            B.s,
            B.hi,
            String(B.seenHi),
            W.fadeIn(t, tCheck + 1.2, 0.4),
          );
          c += bracket(
            o,
            o.x + slot - 4,
            B.s,
            B.lo,
            String(B.seenLo),
            W.fadeIn(t, tCheck + 2.4, 0.4),
          );
          a += `<g opacity="${kc.toFixed(3)}">${c}</g>`;
        }
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      // one small kid at a time
      const yPose = by(t, [
        [0, P('handsOnHips', 'smug', -25)],
        [tTruth, P('stand', 'oops', -25)],
      ]);
      s += Board.kid(t, 'yassin', yPose, { x: 1830, h: 200, a: tTwelve, out: tMore + 2 });
      s += Board.kid(t, 'youssef', H('marker', 'determined', 25), {
        x: 1000,
        h: 210,
        a: tCall,
        out: tSo + 1.5,
      });
      return s;
    },
  });
})();
