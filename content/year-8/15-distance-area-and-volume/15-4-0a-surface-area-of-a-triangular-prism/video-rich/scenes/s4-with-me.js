// Scene 4, two more with the student, on the board: a piece of cheese, 12-16-20 ends, 5 long: 192 + 60 +
// 80 + 100 = 432; a tent with no floor: 6 + 20 = 26 m2.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Wrap;
  const { cheese: Ch, tent: Tn } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tL = S.said('five centimetres long'),
        tEnds = S.said('Its ends are'),
        tP = S.said('with sides of'),
        t1 = S.said('First, the triangles'),
        t1a = S.said('A half, times'),
        t1b = S.said('Two of them make'),
        t2 = S.said('Now three different'),
        r1 = S.said('Twelve times five'),
        r2 = S.said('Sixteen times five'),
        r3 = S.said('Twenty times five'),
        tAdd = S.said('Add them all'),
        tSA = S.said('The surface area is'),
        n2 = S.said('Next one'),
        tNo = S.said('A tent has no floor'),
        tB = S.said('Each end has'),
        tH = S.said('and a height of two'),
        tE = S.said('The sloping sides are'),
        tTl = S.said('and the tent is'),
        tHow = S.said('How much fabric'),
        q1 = S.said('Two triangles make'),
        q2 = S.said('Two sloping rectangles'),
        q3 = S.said('There is no floor'),
        q4 = S.said('Six plus twenty');
      let s = Board.board(t, { label: 'With me' });
      const kA = 1 - W.fadeIn(t, n2 + 1.8, 0.3),
        kB = W.fadeIn(t, n2 + 2.1, 0.4);
      const X = 960;
      const L = (at, y, text, size = 64, col = W.INK, x = X) =>
        ink(t, at, x, y, text, J(size, col));
      const line = `<path d="M 910 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const lit = (a, z, list) => {
        const k = W.fadeIn(t, a, 0.3) * (1 - W.fadeIn(t, z, 0.3));
        return k <= 0 ? '' : Wrap.face(list, '#FF8585', { fo: 0.55 * k, sw: 6 });
      };
      if (kA > 0) {
        const { p, q, e, l } = Ch;
        const F = Wrap.frame(170, 780, 34);
        let a = line + L(0.4, 170, 'A piece of cheese', 58, W.INK2, 100);
        a += Wrap.prism(F, Wrap.tri(q, p, 0), 0, l, {
          hidden: true,
          front: '#FFE08A',
          side: '#F0C04C',
        });
        for (const [x, y, z] of [
          [2, 6, 14],
          [4.6, 3, 20],
          [1.8, 2, 11],
          [8, 1.8, 13],
        ]) {
          const [cx, cy] = F.P(x, y);
          a += `<circle cx="${cx}" cy="${cy}" r="${z}" fill="#E0AE3A"/>`;
        }
        a += lit(
          t1,
          t2,
          Wrap.tri(q, p, 0).map((v) => F.P(...v, 0)),
        );
        a += lit(r1, r2, [F.P(0, 0), F.P(0, p), F.P(0, p, l), F.P(0, 0, l)]);
        a += lit(r2, r3, [F.P(0, 0), F.P(q, 0), F.P(q, 0, l), F.P(0, 0, l)]);
        a += lit(r3, tAdd, [F.P(q, 0), F.P(0, p), F.P(0, p, l), F.P(q, 0, l)]);
        a += Wrap.right(t, tEnds, F, 0, 0, { size: 36 });
        a += Wrap.label(t, tP + 0.6, F, [0, p / 2], -6, 0, `${p} cm`, 'plain', 56);
        a += Wrap.label(t, tP + 1.1, F, [q / 2, 0], 0, 58, `${q} cm`, 'plain', 56);
        a += Wrap.label(t, tP + 1.6, F, [q / 2, p / 2], -24, 14, `${e} cm`, 'plain', 56);
        a += Wrap.label(t, tL, F, [q, 0, l / 2], 6, 66, `${l} cm`, 'plain', 56);
        a += L(t1, 120, '2 triangles', 50, W.SKY_D);
        a +=
          L(t1a, 200, `½ × ${p} × ${q} = ${Ch.end} cm²`, 66) +
          L(t1b, 286, `2 × ${Ch.end} = ${Ch.ends} cm²`, 66);
        a += L(t2, 380, '3 different rectangles', 50, W.BRASS_D);
        a += L(r1, 460, `${p} × ${l} = ${Ch.rects[0]} cm²`, 66);
        a += L(r2, 542, `${q} × ${l} = ${Ch.rects[1]} cm²`, 66);
        a += L(r3, 624, `${e} × ${l} = ${Ch.rects[2]} cm²`, 66);
        a += L(tAdd, 740, `${Ch.ends} + ${Ch.rects.join(' + ')}`, 66);
        a += L(tSA, 870, `= ${Ch.total} cm²`, 112, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${a}</g>`;
      }
      if (kB > 0) {
        const { b, h, e, l } = Tn;
        const F = Wrap.frame(110, 790, 132);
        let a = line + L(tNo, 170, 'A tent with no floor', 58, W.INK2, 100);
        const T = Wrap.tri(b, h);
        a += Wrap.prism(F, T, 0, l, { front: '#F3B562', side: '#D98A3D' });
        a += lit(
          q1,
          q2,
          T.map((v) => F.P(...v, 0)),
        );
        a += lit(q2, q3, [F.P(b, 0), F.P(b / 2, h), F.P(b / 2, h, l), F.P(b, 0, l)]);
        const fl = W.fadeIn(t, q3, 0.4);
        if (fl > 0)
          a += Wrap.face([F.P(0, 0), F.P(b, 0), F.P(b, 0, l), F.P(0, 0, l)], '#FFFFFF', {
            fo: 0.35 * fl,
            stroke: '#C23B3B',
            dash: '20 14',
            sw: 8,
          });
        a += Wrap.label(t, tB + 0.8, F, [b / 2, 0], 0, 56, `${b} m`, 'plain', 56);
        a += Wrap.seg(t, tH, F, [b / 2, 0, 0], [b / 2, h, 0], { col: W.INK, sw: 8, dash: '20 14' });
        a += Wrap.right(t, tH + 0.3, F, b / 2, 0);
        a += Wrap.label(t, tH + 0.3, F, [b / 2, h * 0.36], 74, 0, `${h} m`, 'plain', 52);
        a += Wrap.label(t, tE + 0.5, F, [b / 4, h / 2], -20, -50, `${e} m`, 'plain', 52);
        a += Wrap.label(t, tTl, F, [b, 0, l / 2], 80, 50, `${l} m`, 'plain', 56);
        a += Wrap.pill(t, q3 + 0.3, 560, 900, 'no floor  ✗', 'red', 50);
        a += L(tHow, 130, 'How much fabric?', 60, W.INK2);
        a += L(q1, 250, `2 × ½ × ${b} × ${h} = ${Tn.ends} m²`, 72);
        a += L(q2, 390, `2 × ${e} × ${l} = ${Tn.sides} m²`, 72);
        a += L(q3, 530, `floor ${b} × ${l}: leave it out`, 62, W.RED_D);
        a += L(q4, 690, `${Tn.ends} + ${Tn.sides}`, 84);
        a += L(q4 + 1, 840, `= ${Tn.fabric} m²`, 124, W.GREEN_D);
        s += `<g opacity="${kB.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
