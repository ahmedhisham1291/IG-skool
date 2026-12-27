// Scene 4, estimate first: a sail of 2.7 m, 8.1 m and 4.3 m, each rounded to one significant figure,
// is about 22 m2. The calculator gives 23.22 m2, close. Eslam's 46.44 m2 is about double: no half.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Hall;
  const { sail: Sa, sailAbout: Ab } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tP = S.said('Its parallel sides'),
        tH = S.said('The height is four'),
        tNot = S.said('Those are not'),
        tEst = S.said('make an estimate'),
        tQuick = S.said('is a quick answer'),
        tRound = S.said('We round every'),
        tR1 = S.said('Find the first'),
        tR2 = S.said('Then look at'),
        tR3 = S.said('If it is five'),
        tR4 = S.said('If it is less'),
        n1 = S.said('Two point seven', tR4),
        n1b = S.said('so we round up'),
        n2 = S.said('Eight point one', n1),
        n2b = S.said('so it stays'),
        n3 = S.said('Four point three', n2),
        n3b = S.said('That is four'),
        e1 = S.said('Three plus eight'),
        e2 = S.said('Half of four'),
        e3 = S.said('Eleven times'),
        e4 = S.said('So the area is about'),
        tC = S.said('Now use a'),
        c2 = S.said('Half of that is five'),
        c3 = S.said('Five point four times'),
        c4 = S.said('That is close to', c3),
        tE = S.said('Eslam gets'),
        tQ = S.said('Is that close'),
        tNo = S.said('No.', tQ),
        tDbl = S.said('It is about double'),
        tForgot = S.said('The half.'),
        tCaught = S.said('The estimate caught');
      let s = Board.board(t, { label: 'Estimate first' });
      s += `<path d="M 890 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const F = Hall.frame(110, 720, 88);
      // the sail: a mast at its middle, the cloth, and the measures (rounded once they are rounded)
      s += `<rect x="${F.X(Sa.b / 2) - 9}" y="${F.Y(Sa.h) - 60}" width="18" height="${Sa.h * F.u + 150}" rx="8" fill="#9A6A3E" stroke="${W.INK}" stroke-width="4"/>`;
      s += Hall.poly(F, Hall.trap(Sa.a, Sa.b, Sa.h), { stroke: W.INK, sw: 6, fill: '#FFF7E3' });
      s += Hall.seg(t, tH, F, [Sa.lean, 0], [Sa.lean, Sa.h], { col: W.INK, sw: 7, dash: '20 14' });
      s += Hall.right(t, tH, F, Sa.lean, 0, { col: W.INK, sw: 6, size: 34 });
      const rough = (at, x, y, v, r, tone, on) =>
        Hall.label(t, at, x, y, `${v} m`, tone, 56, on - 0.1) +
        Hall.label(t, on, x, y, `≈ ${r} m`, tone, 56, tC - 0.1) +
        Hall.label(t, tC, x, y, `${v} m`, tone, 56);
      const mx = F.X(Sa.b / 2);
      s += rough(tP + 0.7, mx, F.Y(Sa.h), Sa.a, Ab.a, 'sky', n1b + 0.6);
      s += rough(tP + 2.2, mx + 45, F.Y(0), Sa.b, Ab.b, 'brass', n2b + 0.4);
      s += rough(tH + 0.5, F.X(Sa.lean) + 122, F.Y(Sa.h * 0.55), Sa.h, Ab.h, 'plain', n3b + 0.4);
      const X = 945;
      const L = (at, y, text, size, col = W.INK, out, x = X) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      const o1 = tR1 - 0.2,
        o2 = e1 - 0.2,
        o3 = tC - 0.2,
        o4 = tE - 0.2;
      s += L(tNot, 190, 'Not easy numbers.', 62, W.INK2, o1);
      s +=
        L(tEst, 340, 'estimate', 120, W.RED_D, o1) +
        L(tQuick, 430, 'a quick answer that is close', 60, W.INK2, o1);
      s +=
        L(tRound, 600, 'Round each number to', 64, W.INK, o1) +
        L(tRound + 1, 690, 'one significant figure (1 s.f.)', 64, W.INK, o1);
      s += L(tR1, 170, '1.  Find the first digit that is not zero.', 48, W.INK, o2);
      s += L(tR2, 246, '2.  Look at the digit to the right of it.', 48, W.INK, o2);
      s += L(tR3, 322, '5 or more:  round up', 50, W.SKY_D, o2, X + 60);
      s += L(tR4, 398, 'less than 5:  leave the digit', 50, W.BRASS_D, o2, X + 60);
      // each number with its two digits marked
      const row = (at, up, y, v, r, why, col) => {
        const [p, q] = String(v).split('.');
        const w1 = HUD.tw(p, 92),
          w2 = HUD.tw('.', 92);
        let g =
          ink(t, at, X, y, p, J(92, W.INK)) +
          ink(t, at, X + w1, y, '.', J(92)) +
          ink(t, at, X + w1 + w2, y, q, J(92, col));
        const k = W.fadeIn(t, at + 0.4) * (1 - W.fadeIn(t, o2, 0.3));
        g += `<path d="M ${X} ${y + 14} h ${w1}" stroke="${W.INK}" stroke-width="7" opacity="${k.toFixed(3)}"/>`;
        g += ink(t, at + 0.7, X + 210, y, why, { ...J(48, col), out: o2 });
        return g + ink(t, up, 1560, y, `≈ ${r} m`, J(80, W.GREEN_D));
      };
      if (t < o3 + 0.4) {
        let g = row(n1, n1b, 540, Sa.a, Ab.a, '7: round up', W.SKY_D);
        g +=
          row(n2, n2b, 660, Sa.b, Ab.b, '1: leave it', W.BRASS_D) +
          row(n3, n3b, 780, Sa.h, Ab.h, '3: leave it', W.BRASS_D);
        g +=
          ink(t, e1, X, 180, `${Ab.a} + ${Ab.b} = ${Ab.sum} m`, J(70)) +
          ink(t, e2, X, 280, `½ × ${Ab.h} = ${Ab.halfH} m`, J(70)) +
          ink(t, e3, X, 380, `${Ab.sum} × ${Ab.halfH} = ${Ab.area} m²`, J(70));
        g += ink(t, e4, X, 895, `area ≈ ${Ab.area} m²`, J(92, W.GREEN_D));
        s += `<g opacity="${(1 - W.fadeIn(t, o3, 0.35)).toFixed(3)}">${g}</g>`;
      }
      if (t > tC) {
        const k = W.fadeIn(t, tC, 0.4);
        s += `<g opacity="${k.toFixed(3)}">${ink(t, tC, X, 170, `estimate:  about ${Ab.area} m²`, J(58, W.INK2))}`;
        // a calculator: its display shows the last result
        const shown =
          t < c2
            ? String(Sa.sum)
            : t < c3 + 1
              ? String(Sa.half)
              : t < tE
                ? String(Sa.area)
                : String(Sa.all);
        s += `<rect x="1500" y="215" width="310" height="390" rx="28" fill="#26384F" stroke="${W.INK}" stroke-width="5"/><rect x="1526" y="243" width="258" height="92" rx="14" fill="#DDEBD9"/>${t > tC + 2 ? HUD.T(1770, 310, shown, { anchor: 'end', size: 62, fill: W.INK }) : ''}`;
        for (let i = 0; i < 12; i++)
          s += `<rect x="${1530 + (i % 4) * 65}" y="${362 + Math.floor(i / 4) * 76}" width="54" height="60" rx="12" fill="${i % 4 === 3 ? '#C9A35B' : '#5E7492'}"/>`;
        s += '</g>';
        s +=
          L(tC + 0.8, 290, `${Sa.a} + ${Sa.b} = ${Sa.sum} m`, 58, W.INK, o4) +
          L(c2, 390, `½ × ${Sa.sum} = ${Sa.half} m`, 58, W.INK, o4);
        s +=
          L(c3, 490, `${Sa.half} × ${Sa.h}`, 58, W.INK, o4) +
          L(c3 + 1.6, 590, `= ${Sa.area} m²`, 78, W.GREEN_D, o4);
        s += L(c4, 740, `${Sa.area} m² is close to ${Ab.area} m²  ✓`, 60, W.GREEN_D, o4);
        s += L(tE, 310, 'Eslam:', 58, W.INK2) + L(tE + 0.6, 420, `${Sa.all} m²`, 84, W.RED_D);
        s +=
          L(tQ, 560, `Close to ${Ab.area} m²?`, 58, W.INK2) +
          L(tNo, 560, 'No.', 56, W.RED_D, null, X + 445);
        s +=
          L(tDbl, 670, 'About double!', 68, W.RED_D) +
          L(tForgot, 780, 'He forgot the ½.', 68, W.RED_D);
        s += L(tCaught, 890, 'The estimate caught it.  ✓', 64, W.GREEN_D);
        s += Board.kid(t, 'eslam', P('oops', 'oops', -20), { x: 1775, y: 940, h: 230, a: tE });
      }
      return s;
    },
  });
})();
