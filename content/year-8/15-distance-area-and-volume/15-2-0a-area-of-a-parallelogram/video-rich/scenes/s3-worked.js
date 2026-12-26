// Scene 3, worked example on the playground: base 10 m, perpendicular height 3 m (right angle), the
// sloping 5 m is not needed; A = 10 x 3 = 30 m2; 30 / 5 = 6 pots. Then the top is pushed along: same
// base, same height, same area.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Gd;
  const { court: Ct, pot: Pt } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tWhat = S.said('What is the area'),
        tB = S.said('First, find'),
        tB1 = S.said('Ten metres'),
        tH = S.said('Next, find'),
        tR = S.said('Look for the right'),
        tH1 = S.said('Three metres'),
        tSl = S.said('The five metres'),
        tNo = S.said('We do not need'),
        tF = S.said('A equals'),
        tM = S.said('Ten times three'),
        tA = S.said('So the area is'),
        tPot = S.said('One pot covers'),
        tDiv = S.said('Thirty divided'),
        tSix = S.said('Six pots'),
        tPush = S.said('Now push'),
        tLean = S.said('It leans more'),
        tBase = S.said('But the base'),
        tHt = S.said('and the height is still'),
        tStill = S.said('So the area is still'),
        tEnd = S.said('Leaning over');
      const { b, h, slope } = Ct;
      const F = Gd.frame(110, 850, 100);
      // the top slides from 4 to 7 metres along
      const k = Ct.lean + 3 * K.ease.io(K.prog(t, tPush + 0.4, tBase - tPush - 0.6));
      const push = W.fadeIn(t, tPush, 0.4);
      let s = Gd.tarmac();
      if (push > 0)
        s += `<path d="M 60 ${F.Y(h)} H 1860 M 60 ${F.Y(0)} H 1860" stroke="${Gd.LIGHT}" stroke-width="5" stroke-dasharray="18 16" opacity="${push.toFixed(3)}"/>`;
      s += Gd.poly(F, Gd.shape(b, h, k));
      s += Gd.seg(t, tB, F, [0, 0], [b, 0]);
      s += Gd.under(t, tB1, F, 0, b, `${b} m`, { size: 56 });
      s += Gd.seg(t, tH, F, [k, 0], [k, h], { dash: '26 18' });
      s += Gd.right(t, tR, F, k, 0, { size: 50, sw: 11 });
      s += Gd.label(t, tH1, F.X(k) + 100, 690, `${h} m`, 'plain', 56);
      s += Gd.label(t, 0.4, 210, 640, `${slope} m`, 'plain', 56, tNo);
      s += Gd.label(t, tNo, 250, 630, `${slope} m  ✗`, 'red', 56, tPush);
      s += Gd.label(t, tA, F.X(k + 4.4), 690, `${Ct.area} m²`, 'green', 72);
      if (push > 0)
        s += Gd.label(t, tPush + 0.3, F.X(k) + 90, F.Y(h) - 60, 'push  →', 'brass', 48, tBase);
      s += Gd.card(1, 400);
      const go = 1 - W.fadeIn(t, tPush + 1.7, 0.3);
      const L = (a, y, text, size = 66, col = W.INK) => ink(t, a, 120, y, text, J(size, col));
      if (go > 0) {
        let a = ink(t, tWhat, 120, 118, 'What is the area?', J(58, W.INK2));
        a += L(tB, 212, 'base', 60, W.INK2) + ink(t, tB1, 330, 212, `${b} m`, J(66));
        a +=
          L(tH, 302, 'height', 60, W.INK2) +
          ink(t, tH1, 330, 302, `${h} m`, J(66)) +
          ink(t, tR, 480, 302, '(at the right angle)', J(44, W.RED_D));
        a += L(tSl, 392, `sloping side ${slope} m: `, 50, W.INK2);
        a += ink(t, tNo, 590, 392, 'not needed', J(50, W.RED_D));
        const R = (x, y, at, text, size, col, out) =>
          ink(t, at, x, y, text, { ...J(size, col), out });
        const x = 1000;
        a += `<path d="M 940 80 V 390" stroke="${W.LINE}" stroke-width="4"/>`;
        a += R(x, 130, tF, 'A = b × h', 76, W.INK, tPot - 0.2);
        a += R(x, 240, tM, `A = ${b} × ${h}`, 76, W.INK, tPot - 0.2);
        a += R(x, 360, tA, `A = ${Ct.area} m²`, 90, W.GREEN_D, tPot - 0.2);
        a += R(x, 130, tPot, `1 pot covers ${Pt.covers} m²`, 64, W.INK2);
        a += R(x, 240, tDiv, `${Ct.area} ÷ ${Pt.covers} = ${Pt.need} pots`, 82, W.GREEN_D);
        a += Gd.pots(t, tSix, Pt.need, 1050, 400, 92, 118, 0.12);
        s += `<g opacity="${go.toFixed(3)}">${a}</g>`;
      }
      const mid = (a, y, text, size, col) =>
        ink(t, a, 960, y, text, { anchor: 'middle', ...J(size, col) });
      s += mid(tPush + 2, 120, 'Push the top along: it leans more', 62, W.INK2);
      s += ink(t, tBase, 330, 236, `Same base: ${b} m`, J(66));
      s += ink(t, tHt, 1010, 236, `Same height: ${h} m`, J(66));
      s += mid(tStill, 364, `Same area: ${b} × ${h} = ${Ct.area} m²`, 86, W.GREEN_D);
      s += Board.kid(t, 'hadeer', St.P('thumbsUp', 'happy', -20), {
        x: 1740,
        y: 945,
        h: 200,
        a: tEnd,
      });
      return s;
    },
  });
})();
