// Scene 6, with me: the side of a plant pot, 3.9 cm, 6.2 cm and 80 mm. Units first, then an estimate of
// 40 cm2, then the exact 40.4 cm2, and the check that the two are close.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { pot: Po, potAbout: Ab } = D;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tP = S.said('The parallel sides'),
        t6 = S.said('and six point two'),
        tH = S.said('The height is eighty'),
        tQ = S.said('What do we check'),
        tU = S.said('The units.'),
        t8 = S.said('Eighty millimetres'),
        tE = S.said('Now make an'),
        e1 = S.said('Four plus six'),
        eQ = S.said('What do we halve'),
        e2 = S.said('Eight is easy'),
        e3 = S.said('Ten times four'),
        e4 = S.said('So, about'),
        tX = S.said('Now the exact'),
        x1 = S.said('Three point nine plus'),
        x2 = S.said('Ten point one times'),
        tC = S.said('Is it close'),
        tY = S.said('Yes.');
      let s = Board.board(t, { label: 'With me' });
      s += `<path d="M 890 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const F = Hall.frame(300, 800, 62);
      const { a, b, h, lean, sum, halfH, area } = Po;
      // the plant, then the pot
      s += `<path d="M ${F.X(b / 2)} ${F.Y(h)} v -90" stroke="#3F8F5F" stroke-width="12" stroke-linecap="round"/><ellipse cx="${F.X(b / 2) - 46}" cy="${F.Y(h) - 88}" rx="52" ry="24" fill="#5FB37F" stroke="${W.INK}" stroke-width="4" transform="rotate(24 ${F.X(b / 2) - 46} ${F.Y(h) - 88})"/><ellipse cx="${F.X(b / 2) + 46}" cy="${F.Y(h) - 96}" rx="52" ry="24" fill="#5FB37F" stroke="${W.INK}" stroke-width="4" transform="rotate(-24 ${F.X(b / 2) + 46} ${F.Y(h) - 96})"/>`;
      s += Hall.poly(F, Hall.trap(a, b, h), { stroke: W.INK, sw: 6, fill: '#E2A27A' });
      s +=
        Hall.label(t, tP + 0.7, F.X(b / 2), F.Y(0) + 56, `${b} cm`, 'brass', 58) +
        Hall.label(t, t6, F.X(b / 2), F.Y(h), `${a} cm`, 'sky', 58);
      s +=
        Hall.seg(t, tH, F, [0, 0], [0, h], { col: W.INK, sw: 7, dash: '20 14' }) +
        Hall.right(t, tH, F, 0, 0, { col: W.INK, sw: 6, size: 34 });
      s += Hall.label(t, tH + 0.4, F.X(0) + 122, F.Y(h * 0.5), '80 mm', 'plain', 58, t8 + 0.7);
      s += Hall.label(t, t8 + 0.9, F.X(0) + 115, F.Y(h * 0.5), `${h} cm`, 'green', 58);
      const X = 950;
      const L = (at, y, text, size, col = W.INK, out, x = X) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      s +=
        L(tQ, 170, 'What do we check first?', 58, W.INK2, tU - 0.05) +
        L(tU, 170, '1.  Units', 60, W.INK2);
      s += L(t8, 170, `80 mm = ${h} cm`, 66, W.GREEN_D, null, X + 300);
      s +=
        L(tE, 280, '2.  Estimate', 60, W.INK2) + L(e1, 370, `${Ab.b} + ${Ab.a} = ${Ab.sum} cm`, 64);
      s +=
        L(eQ, 460, 'What do we halve?', 56, W.INK2, e2 - 0.05) +
        L(e2, 460, `½ × ${Ab.h} = ${Ab.halfH} cm`, 64);
      s +=
        L(e3, 550, `${Ab.sum} × ${Ab.halfH}`, 64) +
        L(e4, 550, `≈ ${Ab.area} cm²`, 76, W.GREEN_D, null, X + 260);
      s += L(tX, 670, '3.  Exact', 60, W.INK2) + L(x1, 760, `${b} + ${a} = ${sum} cm`, 64);
      s += L(x2, 860, `${sum} × ${halfH} = ${area} cm²`, 76, W.GREEN_D);
      s +=
        L(tC, 670, `close to ${Ab.area} cm²?`, 56, W.INK2, null, X + 400) +
        L(tY, 670, '✓', 76, W.GREEN_D, null, X + 810);
      return s;
    },
  });
})();
