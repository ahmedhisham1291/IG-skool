// Scene 4, two more with the student, on the board: a lampshade piece, 6 and 9 with height 8, halving
// the 8 (15 x 4 = 60); then a missing height, 63 = 9 x h, h = 7.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { shade: Sh, missing: Ms } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tSides = S.said('One piece has'),
        t9 = S.said('and nine centimetres'),
        tH = S.said('The height is eight'),
        tAdd = S.said('Six plus nine'),
        tHalf = S.said('Half of fifteen'),
        tWay = S.said('That works, but'),
        tHv = S.said('Halve the eight'),
        t4 = S.said('Half of eight is'),
        tA = S.said('Fifteen times four'),
        tAny = S.said('You can halve'),
        tOnce = S.said('But only halve'),
        n2 = S.said('Next one'),
        tAr = S.said('A trapezium has an area'),
        tPs = S.said('Its parallel sides are eight'),
        t10 = S.said('and ten centimetres'),
        tWhat = S.said('What is its height'),
        tSum = S.said('Eight plus ten'),
        tNine = S.said('Half of eighteen'),
        tEq = S.said('So sixty-three'),
        tDiv = S.said('Sixty-three divided'),
        tAns = S.said('The height is seven');
      let s = Board.board(t, { label: 'With me' });
      const kA = 1 - W.fadeIn(t, n2 - 0.35, 0.3),
        kB = W.fadeIn(t, n2, 0.4);
      const X = 900;
      const L = (at, y, text, size = 72, col = W.INK, x = X, out) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      const line = `<path d="M 830 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const fig = (q, F, fill, at, ta, tb, th, hText, tone, th2) => {
        const lean = (q.b - q.a) / 2;
        let g = Hall.poly(F, Hall.trap(q.a, q.b, q.h), {
          fill,
          stroke: W.INK,
          sw: 6,
          op: W.fadeIn(t, at, 0.4),
        });
        g += Hall.label(t, ta, F.X(q.b / 2), F.Y(q.h), `${q.a} cm`, 'sky', 58);
        g += Hall.label(t, tb, F.X(q.b / 2), F.Y(0), `${q.b} cm`, 'brass', 58);
        g += Hall.seg(t, th, F, [lean, 0], [lean, q.h], { col: W.INK, sw: 7, dash: '20 14' });
        g += Hall.right(t, th, F, lean, 0, { col: W.INK, sw: 6, size: 36 });
        return g + Hall.label(t, th, F.X(lean) + 110, F.Y(q.h * 0.62), hText, tone, 58, th2);
      };
      if (kA > 0) {
        const F = Hall.frame(155, 820, 62);
        let a = line + L(0.4, 170, 'A lampshade piece', 58, W.INK2, 110);
        a += fig(Sh, F, '#FBE9BF', 0.3, tSides + 0.8, t9, tH, `${Sh.h} cm`, 'plain');
        a += L(tAdd, 170, `${Sh.a} + ${Sh.b} = ${Sh.sum}`, 76);
        a += L(tHalf, 282, `½ × ${Sh.sum} = ${Sh.sum / 2}`, 72, W.INK2);
        a += L(tWay, 282, 'works, but…', 56, W.INK2, 1420);
        a += `<path d="M ${X} 330 H 1820" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, tHv).toFixed(3)}"/>`;
        a += L(tHv, 420, `Easier: halve the ${Sh.h}`, 66, W.BRASS_D);
        a += L(t4, 530, `½ × ${Sh.h} = ${Sh.h / 2}`, 76);
        a += L(tA, 670, `A = ${Sh.sum} × ${Sh.h / 2} = ${Sh.area} cm²`, 88, W.GREEN_D);
        a += L(tAny, 800, 'Halve at any step you like.', 62);
        a += L(tOnce, 890, 'Only halve once.', 62, W.RED_D);
        s += `<g opacity="${kA.toFixed(3)}">${a}</g>`;
      }
      if (kB > 0) {
        const F = Hall.frame(135, 800, 62);
        let a = line + L(n2, 170, 'A missing height', 58, W.INK2, 110);
        a += fig(Ms, F, '#D9ECF8', n2, tPs + 0.8, t10, tWhat, 'h = ?', 'red', tAns);
        a += Hall.label(t, tAns, F.X(1) + 160, F.Y(Ms.h * 0.62), `h = ${Ms.h} cm`, 'green', 58);
        a += Hall.label(t, tAr + 0.8, F.X(6.6), F.Y(1.9), `${Ms.area} cm²`, 'plain', 66);
        a += L(tAr, 170, 'A = ½ × (a + b) × h', 76, W.INK2);
        a += L(tSum, 300, `${Ms.a} + ${Ms.b} = ${Ms.a + Ms.b}`, 76);
        a += L(tNine, 410, `½ × ${Ms.a + Ms.b} = ${Ms.half}`, 76);
        a += L(tEq, 540, `${Ms.area} = ${Ms.half} × h`, 92);
        a += L(tDiv, 680, `h = ${Ms.area} ÷ ${Ms.half}`, 92, W.SKY_D);
        a += L(tAns, 840, `h = ${Ms.h} cm`, 116, W.GREEN_D);
        s += `<g opacity="${kB.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
