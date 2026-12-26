// Scene 3, worked example: 16, 15, 17 and 20 on the solid; then the net with each area as it is worked
// out: 2 x 120, 16 x 20 = 320, 2 x 340; total 1240 cm2, 40 more than one sheet.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { box: Bx, sheet, short } = D;
  const N = { x: 340, y: 640, u: 16.3 };
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tB = S.said('The triangle has'),
        tH = S.said('and a height of'),
        tE = S.said('The two sloping'),
        tL = S.said('The box is twenty'),
        tTri = S.said('Start with the triangles'),
        tHalf = S.said('A half, times'),
        t2 = S.said('There are two'),
        tBase = S.said('Now the rectangle'),
        tBase2 = S.said('Sixteen times twenty'),
        tSl = S.said('Next, the sloping'),
        tSl2 = S.said('Seventeen times'),
        tSl3 = S.said('There are two', tSl2),
        tAdd = S.said('Now add'),
        tSum = S.said('One thousand two hundred and forty'),
        tSheet = S.said('One sheet is'),
        tNot = S.said('It is not enough'),
        tShort = S.said('They are forty');
      const { b, h, e, l } = Bx;
      const F = Wrap.frame(140, 790, 26);
      const k = K.ease.io(K.prog(t, tTri - 0.6, 1.5));
      let s = Wrap.table();
      const pulse = (a, z) => W.fadeIn(t, a, 0.3) * (1 - W.fadeIn(t, z, 0.3));
      s += Wrap.box(F, Bx, N, k, {
        on: (n) =>
          ({
            front: pulse(tTri + 0.8, tBase),
            back: pulse(t2, tBase),
            base: pulse(tBase, tSl),
            left: pulse(tSl, tAdd),
            right: pulse(tSl, tAdd),
          })[n],
      });
      const gone = tTri - 0.7;
      const lab = (a, p, dx, dy, text) => Wrap.label(t, a, F, p, dx, dy, text, 'plain', 56, gone);
      s += lab(tB + 0.8, [b / 2, 0], 0, 54, `${b} cm`);
      if (t < gone)
        s += Wrap.seg(t, tH, F, [b / 2, 0, 0], [b / 2, h, 0], {
          col: Wrap.OUT,
          dash: '22 16',
          sw: 8,
        });
      if (t < gone) s += Wrap.right(t, tH + 0.4, F, b / 2, 0);
      s += lab(tH + 0.5, [b / 2, h * 0.34], 92, 0, `${h} cm`);
      s += lab(tE + 0.5, [b / 4, h / 2], -70, -40, `${e} cm`);
      s += lab(tL + 0.3, [b, 0, l / 2], 100, 54, `${l} cm`);
      const P = Wrap.faces(F, Bx, N, 1);
      const at = (n, a, text, dy = 0, size = 48, tone = 'plain') => {
        const [x, y] = Wrap.mid(P, n);
        return HUD.timedPill(t, x, y + dy, text, a, { size, tone });
      };
      // on the net: the lengths first, the area when it is worked out
      const edge = (a, x, y, text) =>
        Wrap.pill(t, a, N.x + x * N.u, N.y - y * N.u, text, 'plain', 38);
      if (t > tTri + 0.9) {
        s += `<path d="M ${N.x + 8 * N.u} ${N.y} v ${15 * N.u}" stroke="${Wrap.OUT}" stroke-width="6" stroke-dasharray="14 11"/>`;
        s += edge(tTri + 0.9, 8, 0, `${b} cm`) + edge(tTri + 1.1, 8, -11.6, `${h} cm`);
        s += edge(tBase, b + e, 16.5, `${l} cm`);
        s += edge(tSl, -8.5, 0, `${e} cm`) + edge(tSl, 24.5, 0, `${e} cm`);
      }
      s +=
        at('front', tHalf + 2.4, `${Bx.end} cm²`, 0, 38, 'sky') +
        at('back', t2, `${Bx.end} cm²`, 0, 38, 'sky');
      s += at('base', tBase2 + 1.4, `${Bx.base} cm²`, 0, 46, 'brass');
      s +=
        at('left', tSl2 + 1.6, `${Bx.side} cm²`, 0, 46, 'brass') +
        at('right', tSl3, `${Bx.side} cm²`, 0, 46, 'brass');
      s += Wrap.card(1, 1110, 30, 770, 890);
      const x = 1150;
      const L = (a, y, text, size, col = W.INK, xx = x, o2) =>
        ink(t, a, xx, y, text, { ...J(size, col), out: o2 });
      const M = (a, y, name, v) =>
        L(a, y, name, 62, W.INK2, x, gone) + L(a, y, `${v} cm`, 76, W.INK, 1560, gone);
      s += M(tB, 200, 'base', b) + M(tH, 330, 'height', h);
      s += M(tE, 460, 'sloping sides', e) + M(tL, 590, 'length', l);
      s += L(tTri, 104, '2 triangles', 50, W.SKY_D);
      s += L(tHalf, 184, `½ × ${b} × ${h} = ${Bx.end} cm²`, 62);
      s += L(t2 + 0.6, 262, `2 × ${Bx.end} = ${Bx.ends} cm²`, 62);
      s += L(tBase, 344, '1 rectangle on the base', 50, W.BRASS_D);
      s += L(tBase2, 422, `${b} × ${l} = ${Bx.base} cm²`, 62);
      s += L(tSl, 504, '2 sloping rectangles', 50, W.BRASS_D);
      s += L(tSl2, 582, `${e} × ${l} = ${Bx.side} cm²`, 62);
      s += L(tSl3 + 0.6, 660, `2 × ${Bx.side} = ${Bx.sides} cm²`, 62);
      s += `<path d="M ${x} 690 H 1840" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, tAdd).toFixed(3)}"/>`;
      s += L(tAdd, 762, `${Bx.ends} + ${Bx.base} + ${Bx.sides}`, 62);
      s += L(tSum, 872, `= ${Bx.total} cm²`, 98, W.GREEN_D);
      if (t > tSheet) {
        const kk = W.fadeIn(t, tSheet, 0.4);
        s += `<g opacity="${kk.toFixed(3)}">${Wrap.card(1, 90, 330, 940, 330)}</g>`;
        s += L(tSheet, 440, `1 sheet: ${sheet} cm²`, 76, W.INK, 140);
        s += L(tNot, 530, 'not enough  ✗', 70, W.RED_D, 140);
        s += L(tShort, 624, `${Bx.total} − ${sheet} = ${short} cm² short`, 62, W.RED_D, 140);
      }
      return s;
    },
  });
})();
