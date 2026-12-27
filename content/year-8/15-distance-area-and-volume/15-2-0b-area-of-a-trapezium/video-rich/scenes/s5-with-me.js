// Scene 5, with me: a lampshade piece, 5 and 9 cm, height 6 cm: 42 cm2. A garden with four numbers,
// 4, 10, 8 and a sloping 10 m, to scale: the parallel sides and the right angle pick them, 56 m2.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { shade: Sh, garden: Ga } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tP = S.said('The parallel sides'),
        t9 = S.said('and nine centimetres'),
        tH = S.said('The height is six'),
        tWhat = S.said('What do we write'),
        tF = S.said('The formula'),
        tPut = S.said('Now put in'),
        tNum = S.said('A half, times five'),
        tFirst = S.said('What comes first'),
        tBr = S.said('The bracket'),
        t14 = S.said('Five plus nine is'),
        t7 = S.said('Half of fourteen'),
        t42 = S.said('Seven times six'),
        n2 = S.said('One more'),
        g4 = S.said('Four metres'),
        g10 = S.said('ten metres', g4),
        g8 = S.said('eight metres', g10),
        gS = S.said('and another ten'),
        tWhich = S.said('Which two sides'),
        tFour = S.said('Four and this'),
        tWh = S.said('Which one is the'),
        tLook = S.said('Look for the right'),
        tE = S.said('Eight.', tLook),
        tNo = S.said('So we do not'),
        u14 = S.said('Four plus ten'),
        u7 = S.said('Half of fourteen', u14),
        u56 = S.said('Seven times eight');
      let s = Board.board(t, { label: 'With me' });
      const kA = 1 - W.fadeIn(t, n2 + 0.3, 0.3),
        kB = W.fadeIn(t, n2 + 0.6, 0.4);
      const X = 960;
      const L = (at, y, text, size = 72, col = W.INK, out, x = X) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      const line = `<path d="M 900 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const st = { stroke: W.INK, sw: 6 };
      const dash = { col: W.INK, sw: 7, dash: '20 14' };
      if (kA > 0) {
        const F = Hall.frame(150, 800, 72);
        let g = line + L(0.3, 170, 'A lampshade piece', 58, W.INK2, null, 110);
        g += Hall.poly(F, Hall.trap(Sh.a, Sh.b, Sh.h), { ...st, fill: '#FBE9BF' });
        g += Hall.label(t, tP + 0.8, F.X(Sh.b / 2), F.Y(Sh.h), `${Sh.a} cm`, 'sky', 58);
        g += Hall.label(t, t9, F.X(Sh.b / 2), F.Y(0), `${Sh.b} cm`, 'brass', 58);
        g +=
          Hall.seg(t, tH, F, [Sh.lean, 0], [Sh.lean, Sh.h], dash) +
          Hall.right(t, tH, F, Sh.lean, 0, { col: W.INK, sw: 6, size: 36 });
        g += Hall.label(
          t,
          tH + 0.4,
          F.X(Sh.lean) + 110,
          F.Y(Sh.h * 0.6),
          `${Sh.h} cm`,
          'plain',
          58,
        );
        g += L(tWhat, 190, 'What do we write first?', 60, W.INK2, tF - 0.05);
        g += L(tF, 190, 'A = ½ × (a + b) × h', 76, W.RED_D);
        g += L(tNum, 320, `A = ½ × (${Sh.a} + ${Sh.b}) × ${Sh.h}`, 76);
        g += L(tFirst, 440, 'What comes first?', 60, W.INK2, tBr - 0.05);
        g += L(tBr, 440, 'The bracket.', 60, W.RED_D, t14 - 0.05);
        g += L(t14, 450, `A = ½ × ${Sh.sum} × ${Sh.h}`, 76);
        g += L(t7, 580, `A = ${Sh.sum / 2} × ${Sh.h}`, 76);
        g += L(t42, 760, `A = ${Sh.area} cm²`, 116, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${g}</g>`;
      }
      if (kB > 0) {
        const F = Hall.frame(130, 830, 62);
        const { a, b, h, slope, sum, area } = Ga;
        let g = line + L(n2 + 0.6, 170, 'A garden: four numbers', 58, W.INK2, null, 110);
        g += Hall.poly(F, Hall.trap(a, b, h, 0), { ...st, fill: '#CDE8D4' });
        const hi = (at, p, q, col) => Hall.seg(t, at, F, p, q, { col, sw: 16 });
        g += hi(tFour, [0, h], [a, h], '#1C6FB7') + hi(tFour + 0.7, [0, 0], [b, 0], '#C9A35B');
        g += Hall.right(t, tLook, F, 0, 0, { col: '#C23B3B', sw: 9, size: 50 });
        g += hi(tE, [0, 0], [0, h], '#0E7A5B');
        g += Hall.label(t, g4, F.X(a / 2), F.Y(h), `${a} m`, 'sky', 58);
        g += Hall.label(t, g10, F.X(b / 2), F.Y(0), `${b} m`, 'brass', 58);
        g += Hall.label(t, g8, F.X(0) + 90, F.Y(h / 2), `${h} m`, 'plain', 58);
        g += Hall.label(t, gS, F.X(7) + 75, F.Y(4) - 40, `${slope} m`, 'plain', 58, tNo - 0.1);
        g += Hall.label(t, tNo, F.X(7) + 75, F.Y(4) - 40, `${slope} m  ✗`, 'red', 58);
        g += L(tWhich, 180, 'Which sides are parallel?', 60, W.INK2, tFour - 0.05);
        g += L(tFour, 180, `parallel: ${a} m and ${b} m`, 66, W.SKY_D);
        g += L(tWh, 280, 'Which one is the height?', 60, W.INK2, tE - 0.05);
        g += L(tE, 280, `height: ${h} m, at the right angle`, 60, W.GREEN_D);
        g += L(tNo, 370, 'sloping side: not needed', 56, W.RED_D);
        g += L(u14, 500, `A = ½ × ${sum} × ${h}`, 76);
        g += L(u7, 620, `A = ${sum / 2} × ${h}`, 76);
        g += L(u56, 790, `A = ${area} m²`, 116, W.GREEN_D);
        s += `<g opacity="${kB.toFixed(3)}">${g}</g>`;
      }
      return s;
    },
  });
})();
