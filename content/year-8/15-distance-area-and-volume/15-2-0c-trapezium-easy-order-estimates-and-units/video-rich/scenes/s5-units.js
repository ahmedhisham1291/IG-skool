// Scene 5, the mistake: a paper boat with sides in centimetres and a height in millimetres. 40 used as
// it is gives 280 cm2; 40 mm is 4 cm, and the area is 28 cm2.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Hall;
  const { paper: Pa, paperWrong } = D;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tP = S.said('The parallel sides'),
        t9 = S.said('and nine'),
        tH = S.said('The height is forty'),
        tW = S.said('Mahmoud works'),
        tSays = S.said('He says two'),
        tPage = S.said('That is almost'),
        tWrong = S.said('What went'),
        tLook = S.said('Look at the units'),
        tTwo = S.said('Two are in'),
        tMm = S.said('but the height is in'),
        t10 = S.said('Ten millimetres'),
        t4 = S.said('So forty'),
        tSame = S.said('Now all'),
        t7 = S.said('Half of fourteen'),
        t28 = S.said('Seven times');
      let s = Board.board(t, { label: 'Mistake: different units' });
      s += `<path d="M 890 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const F = Hall.frame(275, 700, 74);
      const { a, b, h, lean, sum, half, area } = Pa;
      s += Hall.poly(F, Hall.trap(a, b, h), { stroke: W.INK, sw: 6, fill: '#F7F1DF' });
      s += `<path d="M ${F.X(1.2)} ${F.Y(h)} L ${F.X(b / 2)} ${F.Y(h + 2.1)} L ${F.X(b - 1.2)} ${F.Y(h)} Z" fill="#FFFFFF" stroke="${W.INK}" stroke-width="6" stroke-linejoin="round"/>`;
      const hot = W.fadeIn(t, tTwo) * (1 - W.fadeIn(t, tSame, 0.4));
      s +=
        Hall.label(t, tP + 0.6, F.X(b / 2), F.Y(0), `${b} cm`, 'brass', 58) +
        Hall.label(t, t9, F.X(b / 2), F.Y(h), `${a} cm`, 'sky', 58);
      s +=
        Hall.seg(t, tH, F, [0, 0], [0, h], { col: W.INK, sw: 7, dash: '20 14' }) +
        Hall.right(t, tH, F, 0, 0, { col: W.INK, sw: 6, size: 34 });
      s += Hall.label(
        t,
        tH + 0.4,
        F.X(0) + 120,
        F.Y(h * 0.5),
        '40 mm',
        hot > 0 ? 'red' : 'plain',
        58,
        t4 + 0.6,
      );
      s += Hall.label(t, t4 + 0.8, F.X(0) + 110, F.Y(h * 0.5), `${h} cm`, 'green', 58);
      // a ruler against the height: 40 small millimetres, 4 centimetres
      const kr = W.fadeIn(t, t10, 0.5);
      if (kr > 0) {
        const x = 90,
          u = F.u;
        let g = `<rect x="${x}" y="${F.Y(h) - 24}" width="96" height="${h * u + 48}" rx="10" fill="#FBE9BF" stroke="${W.INK}" stroke-width="4"/>`;
        for (let i = 0; i <= h * 10; i++) {
          const y = F.Y(i / 10);
          g += `<path d="M ${x + 96} ${y.toFixed(1)} h ${i % 10 ? (i % 5 ? -18 : -28) : -40}" stroke="${W.INK}" stroke-width="${i % 10 ? 2 : 4}"/>`;
          if (i % 10 === 0) g += HUD.T(x + 28, y + 12, String(i / 10), { size: 36, fill: W.INK });
        }
        g += `<path d="M ${x + 100} ${F.Y(h)} H ${F.X(lean)} M ${x + 100} ${F.Y(0)} H ${F.X(0)}" stroke="${W.BRASS_D}" stroke-width="4" stroke-dasharray="12 10"/>`;
        s += `<g opacity="${kr.toFixed(3)}">${g}</g>`;
      }
      const X = 950;
      const L = (at, y, text, size, col = W.INK, out, x = X) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      const o = tSame - 0.1;
      s +=
        L(tW, 190, `✗  ½ × ${sum} × 40`, 74, W.RED_D) +
        L(tSays, 290, `= ${paperWrong} cm²`, 74, W.RED_D, null, X + 66);
      s += L(tPage, 390, 'almost half a page?!', 56, W.INK2, tLook - 0.1);
      s += L(tLook, 410, 'Look at the units:', 58, W.INK2, o);
      s +=
        L(tTwo, 500, `${b} cm  and  ${a} cm`, 62, W.SKY_D, o) +
        L(tMm, 590, 'but  40 mm', 62, W.RED_D, o);
      s +=
        L(t10, 700, '10 mm = 1 cm', 66, W.INK, o) + L(t4, 800, `40 mm = ${h} cm`, 76, W.GREEN_D, o);
      s += L(tSame, 430, '✓  all in cm', 70, W.GREEN_D);
      s +=
        L(tSame + 0.5, 540, `½ × ${sum} × ${h}`, 74) +
        L(t7, 650, `½ × ${sum} = ${half} cm`, 74) +
        L(t28, 800, `A = ${half} × ${h} = ${area} cm²`, 86, W.GREEN_D);
      s += Board.kid(t, 'mahmoud', P('oops', 'oops', -20), {
        x: 1760,
        y: 940,
        h: 230,
        a: tPage,
        out: t10,
      });
      return s;
    },
  });
})();
