// Scene 4, two more with the student, on the board: a badge with the height in millimetres (6 x 3.5 =
// 21 cm2), then a garden with a known area (65 = b x 5, b = 13 m).
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Gd;
  const { badge: Bg, garden: Gn } = D;
  const NAVY = { col: W.INK, sw: 7 };
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tB = S.said('The base is six'),
        tH = S.said('and the height is'),
        tCare = S.said('Careful'),
        tCm = S.said('Thirty-five millimetres is'),
        tMul = S.said('Now multiply'),
        tSix = S.said('Six times'),
        tA = S.said('The area is twenty-one'),
        n2 = S.said('Next one'),
        tKnow = S.said('This time'),
        tG = S.said('A garden is'),
        tArea = S.said('Its area is'),
        tGh = S.said('and its height is five'),
        tHow = S.said('How long is'),
        tPut = S.said('Put the numbers'),
        tEq = S.said('Sixty-five equals'),
        tDiv = S.said('To find b'),
        tQ = S.said('Sixty-five divided'),
        tAns = S.said('The base is thirteen'),
        tChk = S.said('Check'),
        tGood = S.said('Good', tChk);
      let s = Board.board(t, { label: 'With me' });
      const kA = 1 - W.fadeIn(t, n2 + 1.7, 0.3),
        kB = W.fadeIn(t, n2 + 2, 0.4);
      const X = 1080;
      const L = (a, y, text, size = 76, col = W.INK, x = X) => ink(t, a, x, y, text, J(size, col));
      const line = `<path d="M 1010 120 V 900" stroke="${W.LINE}" stroke-width="4"/>`;
      if (kA > 0) {
        const F = Gd.frame(110, 720, 106);
        let a = line;
        a += L(0.4, 170, 'A badge', 64, W.INK2, 110);
        a += Gd.poly(F, Gd.shape(Bg.b, Bg.h, Bg.lean), { fill: '#BFE3F7', stroke: W.INK, sw: 6 });
        a += Gd.under(t, tB, F, 0, Bg.b, `${Bg.b} cm`, { col: W.INK, size: 60, gap: 60 });
        a += Gd.seg(t, tH, F, [Bg.lean, 0], [Bg.lean, Bg.h], { ...NAVY, dash: '22 16' });
        a += Gd.right(t, tH + 0.3, F, Bg.lean, 0, { col: W.INK, sw: 6 });
        const hy = 560,
          hx = F.X(Bg.lean) + 165;
        a += Gd.label(t, tH + 0.4, hx, hy, `${Bg.mm} mm`, 'plain', 60, tCm + 0.8);
        a += Gd.label(t, tCm + 1, hx, hy, `${Bg.h} cm`, 'brass', 60);
        a += L(tCare, 200, 'Different units!', 68, W.RED_D);
        a += L(tCm, 320, `${Bg.mm} mm = ${Bg.h} cm`, 80, W.BRASS_D);
        a += L(tMul, 470, 'A = b × h', 80);
        a += L(tSix, 600, `A = ${Bg.b} × ${Bg.h}`, 80);
        a += L(tA, 760, `A = ${Bg.area} cm²`, 108, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${a}</g>`;
      }
      if (kB > 0) {
        const F = Gd.frame(90, 700, 54);
        let a = line;
        a += L(tG, 170, 'A garden', 64, W.INK2, 110);
        a += Gd.poly(F, Gd.shape(Gn.b, Gn.h, 3), {
          fill: '#CDE8D4',
          stroke: W.INK,
          sw: 6,
          op: W.fadeIn(t, tKnow, 0.4),
        });
        a += Gd.label(t, tArea, F.X(9.6), 565, `${Gn.area} m²`, 'green', 72);
        a += Gd.seg(t, tGh, F, [3, 0], [3, Gn.h], { ...NAVY, dash: '22 16' });
        a += Gd.right(t, tGh + 0.3, F, 3, 0, { col: W.INK, sw: 6 });
        a += Gd.label(t, tGh + 0.4, F.X(3) + 95, 565, `${Gn.h} m`, 'plain', 60);
        const ub = { col: W.INK, size: 64, gap: 64 };
        a += t < tAns ? Gd.under(t, tHow, F, 0, Gn.b, 'b = ?', { ...ub, tone: 'red' }) : '';
        a += Gd.under(t, tAns, F, 0, Gn.b, `b = ${Gn.b} m`, { ...ub, tone: 'green' });
        a += L(tPut, 200, 'A = b × h', 80);
        a += L(tEq, 330, `${Gn.area} = b × ${Gn.h}`, 88);
        a += L(tDiv, 470, `b = ${Gn.area} ÷ ${Gn.h}`, 88, W.SKY_D);
        a += L(tAns, 630, `b = ${Gn.b} m`, 108, W.GREEN_D);
        a += L(tChk, 780, `Check: ${Gn.b} × ${Gn.h} = ${Gn.area} m²`, 60, W.INK2);
        a += L(tGood, 780, '✓', 66, W.GREEN_D, 1776);
        s += `<g opacity="${kB.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
