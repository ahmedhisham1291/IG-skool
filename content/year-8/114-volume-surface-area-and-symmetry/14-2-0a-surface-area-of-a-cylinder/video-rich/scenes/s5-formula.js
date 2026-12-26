// Scene 5, the formula from the net: 2 pi r squared + 2 pi r h = 2 pi r (r + h), tested on the tin
// (402.1 cm2); then a cylinder whose height is 11 times its radius: 24 pi r squared.
(() => {
  const W = Work;
  const { tin: Q, trick: Z } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tR = S.said('Use r'),
        tH = S.said('and h for'),
        t2 = S.said('Two circles'),
        tRe = S.said('The rectangle is'),
        tAdd = S.said('Add them'),
        tF1 = S.said('Surface area equals'),
        tLook = S.said('Both parts'),
        tTake = S.said('Take it'),
        tF2 = S.said('Surface area equals', tTake),
        tTest = S.said("Let's test"),
        tT1 = S.said('Two, times pi'),
        tTv = S.said('Four hundred'),
        tSame = S.said('The same answer'),
        tTr = S.said('And here is'),
        tSup = S.said('Suppose'),
        tW = S.said('Write eleven'),
        tS = S.said('r plus eleven'),
        tE = S.said('Two pi r, times twelve');
      const u = 29,
        x = 455,
        y = 484,
        r = Q.r * u,
        h = Q.h * u,
        len = 2 * Math.PI * r;
      let s = Board.board(t, { label: 'One formula' }) + Tin.split;
      const kn = 1 - W.fadeIn(t, tTr, 0.4);
      let g = Tin.net(x, y, u, Q, {
        hot: t > t2 && t < tRe ? 'circles' : t > tRe && t < tAdd ? 'rect' : null,
      });
      g +=
        Tin.radius(t, tR, x, y - h / 2 - r, r) +
        Tin.mid(t, tR + 0.4, x + r / 2, y - h / 2 - r - 16, 'r', 56);
      g += Tin.dim(t, tH, x - len / 2 + 34, y + h / 2 - 8, x - len / 2 + 34, y - h / 2 + 8);
      g += Tin.mid(t, tH + 0.4, x - len / 2 + 72, y + 16, 'h', 60, W.SKY_D);
      g += Tin.dim(t, tRe, x - len / 2, y + h / 2 - 26, x + len / 2, y + h / 2 - 26, {
        col: W.RED_D,
      });
      g += Tin.mid(t, tRe + 0.5, x + 20, y + h / 2 - 50, '2πr', 60, W.RED_D);
      g += Tin.mid(t, t2 + 0.6, x, y + h / 2 + r + 20, 'πr²', 58, W.BRASS_D);
      g += Tin.mid(t, t2 + 0.6, x, y - h / 2 - r + 66, 'πr²', 58, W.BRASS_D);
      g += Tin.mid(t, tRe + 1.4, x + 20, y - 20, '2πr × h', 74);
      s += Tin.grp(kn, g);
      // the tall cylinder: 11 radii high
      if (t > tTr) {
        const v = 56,
          bx = 470,
          by = 840;
        let c = Tin.shadow(bx, by + 4, v) + Tin.cyl(bx, by, v, Z.k * v, 'plain');
        c +=
          Tin.radius(t, tSup, bx, by - Z.k * v, v) +
          St.ink(t, tSup, bx + v + 18, by - Z.k * v + 16, 'r', Tin.J(60));
        const n = Math.min(Z.k, Math.floor((t - tSup) / 0.16));
        for (let i = 0; i < n; i++)
          c += `<path d="M ${bx - v - 40} ${by - i * v - 4} V ${by - (i + 1) * v + 4}" stroke="${i % 2 ? W.SKY_D : W.BRASS}" stroke-width="14"/>`;
        c += Tin.mid(t, tW, bx - 190, by - 5.5 * v, `h = ${Z.k}r`, 68, W.SKY_D);
        s += Tin.grp(W.fadeIn(t, tTr + 0.2, 0.4), c);
      }
      const L = Tin.lines(t, 950),
        o = tTr - 0.1;
      s +=
        L(t2, 140, '2 circles:', 56, W.INK2, o) +
        St.ink(t, t2 + 1.2, 1330, 140, '2πr²', { ...Tin.J(76, W.BRASS_D), out: o });
      s +=
        L(tRe, 240, '1 rectangle:', 56, W.INK2, o) +
        St.ink(t, tRe + 1.2, 1330, 240, '2πr × h', { ...Tin.J(76, W.SKY_D), out: o });
      s += L(tF1, 370, 'S = 2πr² + 2πrh', 88, W.INK, o);
      if (t > tLook) {
        const k = W.fadeIn(t, tLook + 0.6) * (1 - W.fadeIn(t, o, 0.3));
        s += Tin.grp(
          k,
          `<path d="M 1100 392 h 118 M 1372 392 h 118" stroke="${W.RED_D}" stroke-width="10" stroke-linecap="round"/>`,
        );
      }
      s += L(tTake, 456, 'both have 2πr: take it out', 50, W.RED_D, o);
      s += Tin.box(t, tF2, 940, 496, 880, 150);
      s += Tin.mid(t, tF2, 1380, 602, 'S = 2πr(r + h)', 100);
      s += L(tT1, 740, `2 × π × ${Q.r} × (${Q.r} + ${Q.h})`, 72, W.INK, o);
      s += L(tTv, 860, `= ${Q.total} cm²`, 96, W.GREEN_D, o);
      s += St.ink(t, tSame, 1480, 860, '✓ the same', { ...Tin.J(56, W.GREEN_D), out: o });
      s += L(tSup, 170, `the height is ${Z.k} times the radius`, 56, W.INK2);
      s += L(tW, 290, `h = ${Z.k}r`, 84, W.SKY_D);
      s += L(tS, 410, `r + ${Z.k}r = ${Z.sum}r`, 84);
      s += L(tE, 760, `S = 2πr × ${Z.sum}r`, 84);
      s += L(tE + 2, 880, `= ${Z.coef}πr²`, 108, W.GREEN_D);
      return s;
    },
  });
})();
