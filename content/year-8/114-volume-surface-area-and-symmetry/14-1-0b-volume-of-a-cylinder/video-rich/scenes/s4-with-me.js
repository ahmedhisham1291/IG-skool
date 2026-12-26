// Scene 4, two with the student. A cheese with diameter 14 cm and height 3 cm: 461.8 cm3. Then
// backwards: a mug of 500 cm3, 9 cm high; r squared is 17.68, so the radius is 4.2 cm.
(() => {
  const W = Work;
  const { cheese: Q, mug: M } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tD = S.said('A round cheese'),
        tH = S.said('It is three'),
        tNeed = S.said('What do we'),
        tR = S.said('The radius.'),
        tHalf = S.said('Half of fourteen'),
        tSq = S.said('Now square'),
        tM = S.said('Pi, times forty-nine'),
        tV = S.said('That is four'),
        n2 = S.said("Next, let's"),
        mug = S.said('A mug holds'),
        mH = S.said('It is nine'),
        mQ = S.said('What is its'),
        mF = S.said('Write the formula'),
        mP = S.said('Five hundred equals'),
        mU = S.said('Undo the pi'),
        mD = S.said('Five hundred, divided'),
        mR2 = S.said('That is seventeen'),
        mIs = S.said('Is that the'),
        mNot = S.said('Not yet'),
        mSq = S.said('It is r squared'),
        mW = S.said('What undoes'),
        mRt = S.said('The square root'),
        mA = S.said('The radius is four');
      let s = Board.board(t, { label: 'With me' }) + Tin.split;
      const kA = 1 - W.fadeIn(t, n2 - 0.1, 0.3),
        kB = W.fadeIn(t, n2 + 0.3, 0.4);
      const L = Tin.lines(t, 950);
      if (kA > 0) {
        const u = 48,
          r = Q.r * u,
          x = 465,
          y = 640,
          top = y - Q.h * u;
        let a = `<ellipse cx="${x}" cy="${y + 26}" rx="${r + 40}" ry="${r * 0.3}" fill="#D9C2A0" stroke="#8A5A2A" stroke-width="5"/>`;
        a += Tin.cyl(x, y, r, Q.h * u, 'cheese');
        a += Tin.dim(t, tD + 1, x - r, top, x + r, top, { col: W.INK });
        a += Tin.pill(t, tD + 1.6, x, top - 150, `diameter ${Q.d} cm`, 'plain', 58, tHalf);
        a += Tin.radius(t, tHalf, x, top, r, { col: W.RED_D, sw: 12 });
        a += Tin.pill(t, tHalf + 0.6, x, top - 150, `radius ${Q.r} cm`, 'red', 58);
        a += Tin.dim(t, tH, x - r - 32, y, x - r - 32, top);
        a += Tin.pill(t, tH + 0.4, 190, y + 150, `height ${Q.h} cm`, 'sky', 54);
        a += L(tNeed, 180, 'First: the radius?', 66, W.INK2);
        a += L(tR + 0.8, 300, `r = ${Q.d} ÷ 2 = ${Q.r} cm`, 82, W.RED_D);
        a += L(tSq, 440, `${Q.r}² = ${Q.r ** 2}`, 82);
        a += L(tM, 600, `V = π × ${Q.r ** 2} × ${Q.h}`, 82);
        a += L(tV, 760, `= ${Q.volume} cm³`, 112, W.GREEN_D);
        s += Tin.grp(kA, a);
      }
      if (kB > 0) {
        const u = 56,
          r = M.r * u,
          x = 440,
          y = 820,
          top = y - M.h * u;
        let b = `<path d="M ${x + r - 6} ${top + 110} C ${x + r + 150} ${top + 90} ${x + r + 150} ${y - 90} ${x + r - 6} ${y - 100}" fill="none" stroke="#0A1A30" stroke-width="46"/><path d="M ${x + r - 6} ${top + 110} C ${x + r + 150} ${top + 90} ${x + r + 150} ${y - 90} ${x + r - 6} ${y - 100}" fill="none" stroke="#5AA9DD" stroke-width="36"/>`;
        b += Tin.cyl(x, y, r, M.h * u, 'mug');
        b += Tin.pill(t, mug + 0.6, x, y - 220, `${M.volume} cm³`, 'plain', 66);
        b += Tin.dim(t, mH, 150, y, 150, top);
        b += Tin.pill(t, mH + 0.4, 150, y - 250, `${M.h} cm`, 'sky', 54);
        b += Tin.radius(t, mQ, x, top, r, { col: '#FFFFFF' });
        b += Tin.pill(t, mQ + 0.3, x + 60, top - 110, 'radius = ?', 'plain', 56, mA);
        b += Tin.pill(t, mA + 0.4, x + 60, top - 110, `radius ${M.r} cm`, 'green', 56);
        b += L(mF, 150, 'V = πr²h', 76, W.INK2);
        b += L(mP, 256, `${M.volume} = π × r² × ${M.h}`, 76);
        b += L(mU, 340, `undo × π and × ${M.h}: divide`, 50, W.SKY_D);
        b += L(mD, 440, `r² = ${M.volume} ÷ π ÷ ${M.h}`, 76);
        b += L(mR2, 540, `r² = ${M.r2}…`, 76, W.BRASS_D);
        b += L(mIs, 640, 'Is that the radius?', 54, W.INK2);
        b += St.ink(t, mNot, 1430, 640, 'Not yet: r²', Tin.J(54, W.RED_D));
        b += L(mW, 746, 'undo “squared”:', 54, W.INK2);
        b += St.ink(t, mRt, 1370, 746, 'square root', Tin.J(54, W.SKY_D));
        b += L(mA, 880, `r = √${M.r2}… = ${M.r} cm`, 78, W.GREEN_D);
        if (t > mSq && t < mW)
          b += `<rect x="930" y="474" width="${330}" height="90" rx="20" fill="none" stroke="${W.RED_D}" stroke-width="5"/>`;
        s += Tin.grp(kB, b);
      }
      return s;
    },
  });
})();
