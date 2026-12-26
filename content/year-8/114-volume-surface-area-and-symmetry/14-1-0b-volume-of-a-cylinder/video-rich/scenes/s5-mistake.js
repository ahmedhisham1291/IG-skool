// Scene 5, the common mistake: a lip balm, radius 4 mm and height 10 cm. With 4 and 10 the answer is
// 502.7 cm3, a cylinder as big as the mug; drawn beside it at the same scale. 4 mm is 0.4 cm: 5.0 cm3.
(() => {
  const W = Work;
  const { P, by } = St;
  const { balm: Q, mug: M } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tB = S.said('Ahmed has'),
        tR = S.said('Its radius'),
        tH = S.said('and its height'),
        tW = S.said('He writes'),
        tV = S.said('Five hundred and two'),
        tWait = S.said('Wait'),
        tMug = S.said('That is almost'),
        tIn = S.said('In a lip'),
        tLook = S.said('Look at'),
        tMm = S.said('He used'),
        tCm = S.said('and centimetres'),
        tC = S.said('Four millimetres is'),
        tNow = S.said('Now try'),
        tOk = S.said('Pi, times nought'),
        t5 = S.said('Five point zero'),
        tFit = S.said('That fits'),
        tEnd = S.said('Before you start');
      let s = Board.board(t, { label: 'A common mistake' }) + Tin.split;
      const u = 33,
        y = 730;
      // the lip balm, true size beside the others
      const bx = 150,
        hh = Q.h * u;
      s += Tin.cyl(bx, y, Q.r * u, hh, 'green', { sw: 4 });
      s += `<rect x="${bx - Q.r * u - 3}" y="${y - hh + 90}" width="${Q.r * u * 2 + 6}" height="10" fill="#0A5A43"/>`;
      s += Tin.pill(t, tB, bx + 35, y + 80, 'lip balm', 'plain', 44);
      s += Tin.pill(t, tR + 0.8, bx + 50, y - hh - 70, 'radius 4 mm', 'plain', 44, tC);
      s += Tin.pill(t, tC + 0.6, bx + 50, y - hh - 70, `radius ${Q.r} cm`, 'green', 44);
      s += Tin.dim(t, tH, 92, y, 92, y - hh);
      s += Tin.pill(t, tH + 0.4, bx - 60, y + 160, `${Q.h} cm`, 'sky', 44);
      // what 4 and 10 really describe: a cylinder of radius 4 CENTIMETRES
      const kw = W.fadeIn(t, tV, 0.5) * (1 - 0.72 * W.fadeIn(t, tC, 0.5));
      const wx = 372;
      s += Tin.grp(kw, Tin.cyl(wx, y, Q.mm * u, hh, 'red'));
      s += Tin.pill(t, tV + 0.6, wx, y - 120, `${Q.wrong} cm³?`, 'red', 46);
      const km = W.fadeIn(t, tMug, 0.5) * (1 - 0.6 * W.fadeIn(t, tC, 0.5));
      const mr = M.r * u,
        mx = 662,
        mh = M.h * u;
      s += Tin.grp(
        km,
        `<g transform="translate(${mx},${y})"><path d="M ${mr - 6} ${-mh + 80} C ${mr + 90} ${-mh + 60} ${mr + 90} -70 ${mr - 6} -80" fill="none" stroke="#0A1A30" stroke-width="34"/><path d="M ${mr - 6} ${-mh + 80} C ${mr + 90} ${-mh + 60} ${mr + 90} -70 ${mr - 6} -80" fill="none" stroke="#5AA9DD" stroke-width="25"/>${Tin.cyl(0, 0, mr, mh, 'mug')}</g>`,
      );
      s += Tin.pill(t, tMug + 0.5, mx, y - 120, `mug: ${M.volume} cm³`, 'plain', 42, tC);
      const L = Tin.lines(t, 950);
      s += L(tW, 160, `✗  π × ${Q.mm}² × ${Q.h}`, 76, W.RED_D);
      s += L(tV, 262, `= ${Q.wrong} cm³`, 82, W.RED_D);
      s += L(tMug, 350, `the whole mug: ${M.volume} cm³!`, 54, W.INK2);
      s += L(tMm, 460, 'circle: millimetres', 58, W.RED_D);
      s += L(tCm, 530, 'height: centimetres', 58, W.RED_D);
      s += L(tC, 640, `4 mm = ${Q.r} cm`, 78, W.BRASS_D);
      s += L(tOk, 760, `✓  π × ${Q.r}² × ${Q.h}`, 76, W.GREEN_D);
      s += L(t5, 870, `= ${Q.volume} cm³`, 100, W.GREEN_D);
      s += Tin.pill(t, tEnd, 1380, 60 + 20, 'every length in the same unit', 'dark', 50);
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('present', 'happy', -20)],
          [tWait, P('oops', 'surprised', -20)],
          [tIn, P('shrug', 'puzzled', -20)],
          [tFit, P('thumbsUp', 'proud', -10)],
        ]),
        { x: 1760, y: 938, h: 270, a: tB, out: tLook },
      );
      s += Board.kid(t, 'ahmed', P('thumbsUp', 'proud', -10), { x: 1760, y: 938, h: 270, a: tFit });
      return s;
    },
  });
})();
