// Scene 4, two more with the student, on the board: a chocolate bar in mixed units (6 x 12 = 72 cm3)
// and a trough in litres (150 x 40 = 6000 cm3 = 6 litres).
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Camp;
  const { bar: Br, trough: Tr } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tB = S.said('The triangle has a base'),
        tH = S.said('and a height of three'),
        tL = S.said('The bar is'),
        tCare = S.said('Careful'),
        tCm = S.said('One hundred and twenty millimetres is'),
        s1 = S.said('Step one'),
        s2 = S.said('Step two'),
        n2 = S.said('Next one'),
        tT = S.said('A water trough'),
        tAc = S.said('It is twenty'),
        tDp = S.said('fifteen centimetres deep'),
        tLn = S.said('and forty centimetres'),
        tHow = S.said('How many litres'),
        q1 = S.said('Step one', n2),
        q2 = S.said('Step two', n2),
        tLit = S.said('One litre is'),
        tDiv = S.said('So divide'),
        tSix = S.said('The trough holds');
      let s = Board.board(t, { label: 'With me' });
      const kA = 1 - W.fadeIn(t, n2 + 1.7, 0.3),
        kB = W.fadeIn(t, n2 + 2, 0.4);
      const X = 1040;
      const L = (at, y, text, size = 70, col = W.INK, x = X, out) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      const line = `<path d="M 990 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      const blue = { col: '#1C6FB7', sw: 9 };
      if (kA > 0) {
        const F = Camp.frame(140, 790, 69);
        let a = line + L(0.4, 170, 'A chocolate bar', 58, W.INK2, 100);
        a += Camp.prism(F, Camp.tri(Br.b, Br.h), 0, Br.l, { front: '#A9714B', side: '#7D4E30' });
        // the pieces of the bar
        for (let z = 2; z < Br.l; z += 2)
          a += Camp.seg(9, 0, F, [Br.b, 0, z], [Br.b / 2, Br.h, z], { col: '#5E3820', sw: 5 });
        a += Camp.seg(t, tB, F, [0, 0, 0], [Br.b, 0, 0], blue);
        a += Camp.label(t, tB + 0.2, F, [Br.b / 2, 0], 0, 58, `${Br.b} cm`, 'plain', 54);
        a += Camp.seg(t, tH, F, [Br.b / 2, 0, 0], [Br.b / 2, Br.h, 0], {
          col: '#FFFFFF',
          sw: 7,
          dash: '16 12',
        });
        a += Camp.right(t, tH + 0.3, F, Br.b / 2, 0, { col: '#FFFFFF', size: 26 });
        a += Camp.label(t, tH + 0.2, F, [0, Br.h * 0.7], 10, -30, `${Br.h} cm`, 'plain', 54);
        a += Camp.seg(t, tL, F, [Br.b, 0, 0], [Br.b, 0, Br.l], blue);
        const lp = [Br.b, 0, Br.l / 2];
        a += Camp.label(t, tL + 0.4, F, lp, 100, 62, `${Br.mm} mm`, 'plain', 54, tCm + 0.8);
        a += Camp.label(t, tCm + 1, F, lp, 100, 62, `${Br.l} cm`, 'brass', 54);
        a += L(tCare, 180, 'Different units!', 66, W.RED_D);
        a += L(tCm, 290, `${Br.mm} mm = ${Br.l} cm`, 78, W.BRASS_D);
        a += L(s1, 420, 'Step 1: the triangle', 52, W.INK2);
        a += L(s1 + 1, 520, `½ × ${Br.b} × ${Br.h} = ${Br.area} cm²`, 78);
        a += L(s2, 660, 'Step 2: times the length', 52, W.INK2);
        a += L(s2 + 1, 780, `${Br.area} × ${Br.l} = ${Br.volume} cm³`, 94, W.GREEN_D);
        s += `<g opacity="${kA.toFixed(3)}">${a}</g>`;
      }
      if (kB > 0) {
        const F = Camp.frame(125, 850, 17.4);
        const V = [
          [Tr.b / 2, 0],
          [Tr.b, Tr.h],
          [0, Tr.h],
        ];
        let a = line + L(tT, 170, 'A water trough', 58, W.INK2, 100);
        const water = t > tHow;
        a += Camp.prism(F, V, 0, Tr.l, {
          front: '#C3CEDA',
          side: ['#93A3B5', water ? '#7CC4F2' : '#E3E9F0', '#93A3B5'],
        });
        a += Camp.seg(t, tAc, F, [0, Tr.h, 0], [Tr.b, Tr.h, 0], blue);
        a += Camp.label(t, tAc + 0.2, F, [Tr.b / 2, Tr.h], -40, -52, `${Tr.b} cm`, 'plain', 54);
        a += Camp.seg(t, tDp, F, [Tr.b / 2, Tr.h, 0], [Tr.b / 2, 0, 0], {
          col: W.INK,
          sw: 7,
          dash: '16 12',
        });
        a += Camp.right(t, tDp + 0.2, F, Tr.b / 2, Tr.h, { col: W.INK, size: 26, down: true });
        a += Camp.label(t, tDp + 0.2, F, [0, 3], 60, 0, `${Tr.h} cm`, 'plain', 54);
        a += Camp.seg(t, tLn, F, [Tr.b / 2, 0, 0], [Tr.b / 2, 0, Tr.l], blue);
        a += Camp.label(
          t,
          tLn + 0.2,
          F,
          [Tr.b / 2, 0, Tr.l / 2],
          110,
          48,
          `${Tr.l} cm`,
          'plain',
          54,
        );
        a += L(q1, 160, 'Step 1: the triangle', 52, W.INK2);
        a += L(q1 + 1, 260, `½ × ${Tr.b} × ${Tr.h} = ${Tr.area} cm²`, 72);
        a += L(q2, 390, 'Step 2: times the length', 52, W.INK2);
        a += L(q2 + 1, 490, `${Tr.area} × ${Tr.l} = ${Tr.volume} cm³`, 72);
        a += L(tLit, 640, '1 litre = 1000 cm³', 72, W.BRASS_D);
        a += L(tDiv, 750, `${Tr.volume} ÷ 1000`, 72);
        a += L(tSix, 880, `${Tr.litres} litres`, 112, W.GREEN_D);
        s += `<g opacity="${kB.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
