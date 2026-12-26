// Scene 3, the worked example on the net: radius 4 cm, height 12 cm. Circle 50.27 cm2, length 25.13
// cm, rectangle 301.56 cm2; two circles and one rectangle: 402.1 cm2.
(() => {
  const W = Work;
  const { tin: Q } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tAc = S.said('The tin is eight'),
        tR = S.said('so the radius'),
        t1 = S.said('Piece one'),
        tC = S.said('Pi times four squared'),
        tCv = S.said('is fifty'),
        t2 = S.said('Piece two'),
        tCi = S.said('The circumference is'),
        tL = S.said('Pi times eight'),
        tLv = S.said('is twenty-five'),
        tMore = S.said('That is more'),
        tA = S.said('Now the area'),
        tAm = S.said('Twenty-five point one three times'),
        tAv = S.said('is three hundred'),
        tAdd = S.said('Last'),
        tTwo = S.said('Two circles'),
        tSum = S.said('Two times fifty'),
        tTot = S.said('Four hundred and two'),
        tKeep = S.said('We kept');
      const u = 29,
        x = 455,
        y = 484,
        r = Q.r * u,
        h = Q.h * u,
        len = 2 * Math.PI * r;
      let s = Board.board(t, { label: 'Worked example' }) + Tin.split;
      const hot = t > tAdd ? null : t > tA ? 'rect' : t > t2 ? null : t > t1 ? 'top' : null;
      s += Tin.net(x, y, u, Q, {
        hot: t > tTwo && t < tSum ? 'circles' : hot,
      });
      s += Tin.radius(t, tR, x, y - h / 2 - r, r);
      s += St.ink(t, tR + 0.4, x + r + 20, y - h / 2 - r + 18, `radius ${Q.r} cm`, Tin.J(52));
      s += St.ink(t, tAc, x - r - 20, y - h / 2 - r + 18, `${Q.d} cm across`, {
        ...Tin.J(44, W.INK2),
        anchor: 'end',
      });
      s += Tin.mid(t, tCv, x, y - h / 2 - r - 26, `${Q.circle} cm²`, 40, W.BRASS_D);
      s += Tin.mid(t, tTwo + 0.4, x, y + h / 2 + r + 14, `${Q.circle} cm²`, 40, W.BRASS_D);
      s += Tin.dim(t, tLv, x - len / 2, y + h / 2 - 28, x + len / 2, y + h / 2 - 28, {
        col: W.RED_D,
      });
      s += Tin.mid(t, tLv + 0.4, x, y + h / 2 - 50, `${Q.around} cm`, 56, W.RED_D);
      s += Tin.mid(t, tA + 0.4, x - len / 2 + 86, y, `${Q.h} cm`, 52, W.SKY_D);
      s += Tin.mid(t, tAv, x + 40, y - 40, `${Q.side} cm²`, 64, W.INK);
      // Mahmoud's piece of paper, 8 cm wide, three times along the rectangle
      const km = 1 - K.fade(t, tA, 0.4);
      if (t > tMore && km > 0)
        for (let i = 0; i < 3; i++)
          s += Tin.grp(
            K.fade(t, tMore + i * 0.5, 0.3) * km,
            `<rect x="${x - len / 2 + i * Q.d * u}" y="${y - h / 2}" width="${Q.d * u}" height="${h - 120}" fill="${Tin.BLUE}" fill-opacity="0.8" stroke="${Tin.OUT}" stroke-width="4"/>${HUD.T(x - len / 2 + (i + 0.5) * Q.d * u, y - 60, `${Q.d} cm`, Tin.J(48, '#FFFFFF'))}`,
          );
      const L = Tin.lines(t, 950);
      s += L(t1, 130, '1.  one circle', 52, W.INK2);
      s += L(tC, 216, `π × ${Q.r}² = ${Q.circle} cm²`, 74, W.BRASS_D);
      s += L(t2, 322, '2.  the length: circumference', 52, W.INK2);
      s += L(tCi, 408, 'π × d', 74);
      s += St.ink(t, tL, 1130, 408, `= π × ${Q.d}`, Tin.J(74));
      s += St.ink(t, tLv, 1390, 408, `= ${Q.around} cm`, Tin.J(74, W.RED_D));
      s += L(tA, 514, '3.  the rectangle', 52, W.INK2);
      s += L(tAm, 600, `${Q.around} × ${Q.h} = `, 70);
      s += St.ink(t, tAv, 1370, 600, `${Q.side} cm²`, Tin.J(74, W.SKY_D));
      s += L(tAdd, 706, 'Add: 2 circles + 1 rectangle', 52, W.INK2);
      s += L(tSum, 790, `2 × ${Q.circle} + ${Q.side}`, 70);
      s += L(tTot, 896, `= ${Q.total} cm²`, 104, W.GREEN_D);
      s += St.ink(t, tTot + 2.4, 1580, 896, '(1 d.p.)', Tin.J(50, W.INK2));
      if (t > tKeep)
        s += `<rect x="1180" y="738" width="560" height="76" rx="20" fill="none" stroke="${W.BRASS}" stroke-width="5" opacity="${W.fadeIn(t, tKeep).toFixed(3)}"/>`;
      return s;
    },
  });
})();
