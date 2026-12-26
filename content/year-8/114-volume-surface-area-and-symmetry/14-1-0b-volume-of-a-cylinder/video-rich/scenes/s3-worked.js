// Scene 3, the worked example on the stack: r = 4 cm, h = 11 cm. One circle, 50.27 cm2; one biscuit,
// about 50 cm3; eleven biscuits, 552.9 cm3. Then the short way to write it: V = pi r squared h.
(() => {
  const W = Work;
  const { tin: Q } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tR = S.said('The radius of the circle'),
        tH = S.said('The tin is eleven'),
        tC = S.said('First, one circle'),
        tF = S.said('The area of a circle'),
        tSub = S.said('Pi times four squared'),
        tSq = S.said('Four squared is'),
        tKey = S.said('Press the pi'),
        tA = S.said('is fifty point'),
        tTh = S.said('Each biscuit is'),
        tOne = S.said('so one biscuit'),
        tN = S.said('There are eleven'),
        tMul = S.said('So multiply'),
        tKeep = S.said('Keep the whole'),
        tV = S.said('Five hundred'),
        tWay = S.said('Now the short'),
        tW1 = S.said('Volume equals area'),
        tW2 = S.said('Volume equals pi'),
        tW3 = S.said('V equals');
      const u = 52,
        r = Q.r * u,
        n = Q.h,
        x = 480,
        y = 850,
        top = y - n * u;
      let s = Board.board(t, { label: 'Worked example' });
      const count = t > tN ? Math.floor((t - tN) / 0.14) : -1;
      s += Tin.stack(x, y, r, u, n, {
        lit: (i) => (t > tC && t < tN ? i === n - 1 : count >= 0 && t < tWay && i <= count),
      });
      s += Tin.radius(t, tR + 1, x, top, r);
      s += Tin.pill(t, tR + 1.4, x + 60, top - 100, `radius ${Q.r} cm`, 'plain', 56);
      s += Tin.dim(t, tH, 196, y, 196, top);
      s += Tin.pill(t, tH + 0.6, 196, y - (n * u) / 2, `${n} cm`, 'sky', 56);
      s += Tin.dim(t, tTh, 728, top + u, 728, top, { col: W.RED_D });
      s += Tin.pill(t, tTh + 0.4, 790, top + 100, '1 cm', 'red', 50, tWay);
      s += Tin.split;
      const L = Tin.lines(t, 950),
        o = tWay - 0.1;
      s += L(tC, 140, 'One circle', 56, W.INK2, o);
      s += L(tF, 226, 'area = πr²', 76, W.INK, o);
      s += L(tSub, 316, `= π × ${Q.r}²`, 76, W.INK, o);
      s += St.ink(t, tSq, 1310, 316, `= π × ${Q.r ** 2}`, { ...Tin.J(76), out: o });
      s += L(tA, 412, `= ${Q.area} cm²`, 82, W.BRASS_D, o);
      s += St.ink(t, tA + 1.6, 1440, 412, '(2 d.p.)', { ...Tin.J(52, W.INK2), out: o });
      // the pi key of a calculator
      const kk = W.fadeIn(t, tKey, 0.4) * (1 - W.fadeIn(t, tTh, 0.4));
      const press = 1 - 0.1 * Math.sin(Math.PI * K.prog(t, tKey + 0.8, 0.5));
      s += Tin.grp(
        kk,
        `<g transform="translate(1720,176) scale(${press.toFixed(3)})"><rect x="-88" y="-70" width="176" height="140" rx="26" fill="${W.INK}" stroke="${W.BRASS}" stroke-width="7"/>${HUD.T(0, 32, 'π', Tin.J(100, '#FFFFFF'))}</g>`,
      );
      s += L(tOne, 526, '1 biscuit ≈ 50 cm³', 72, W.GREEN_D, o);
      s += L(tN, 640, `${n} biscuits`, 56, W.INK2, o);
      s += L(tMul, 726, `π × ${Q.r ** 2} × ${n}`, 76, W.INK, o);
      s += L(tKeep, 800, 'round only at the end', 48, W.SKY_D, o);
      s += L(tV, 896, `= ${Q.volume} cm³`, 100, W.GREEN_D, o);
      s += L(tW1, 190, 'Volume', 78, W.INK2);
      s += L(tW1 + 1, 290, '= area of the circle × height', 66, W.INK);
      s += L(tW2, 430, '= πr² × h', 96, W.BRASS_D);
      s += Tin.formula(t, tW3, 950, 520, 860, 'V = πr²h', 130);
      s += L(tW3 + 1.4, 860, `our tin: ${Q.volume} cm³`, 72, W.GREEN_D);
      return s;
    },
  });
})();
