// Scene 3, worked example on the net: base 900, one triangle 375, four 1500, total 2400 cm2: 8 bags.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Pyr;
  const { model: Md, bag: Bg } = D;
  const N = { x: 330, y: 616, u: 10.6 };
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const t1 = S.said('Step one'),
        t1a = S.said('Thirty times thirty'),
        t2 = S.said('Step two'),
        t2a = S.said('A half, times'),
        t375 = S.said('is three hundred and seventy-five'),
        t3 = S.said('Step three'),
        t3a = S.said('Four times three'),
        tAdd = S.said('Now add'),
        tSum = S.said('Nine hundred plus'),
        tSA = S.said('The surface area is'),
        tBag = S.said('One bag covers'),
        tDiv = S.said('Two thousand four hundred divided'),
        tEight = S.said('They need');
      const { a, h } = Md;
      let s = Pyr.table();
      const pulse = (x, y) => W.fadeIn(t, x, 0.3) * (1 - W.fadeIn(t, y, 0.3));
      s += Pyr.solid(Pyr.frame(0, 0, 1), Md, N, 1, {
        on: (n) =>
          n === 'base'
            ? pulse(t1, t2)
            : Math.max(n === 'front' ? pulse(t2, t3) : 0, pulse(t3, tAdd)),
      });
      const G = Pyr.faces(Pyr.frame(0, 0, 1), Md, N, 1);
      const at = (n, tm, text, tone, dx = 0, dy = 0, size = 40) => {
        const [x, y] = Pyr.mid(G, n);
        return HUD.timedPill(t, x + dx, y + dy, text, tm, { size, tone });
      };
      const X = N.x + (a / 2) * N.u;
      s += Pyr.pill(t, 0.6, X, N.y, `${a} cm`, 'plain', 40);
      s += Pyr.pill(t, 0.9, N.x, N.y - 58, `${a} cm`, 'plain', 40);
      if (t > t2)
        s += `<path d="M ${X} ${N.y + 34} V ${N.y + h * N.u}" stroke="#C23B3B" stroke-width="8" stroke-dasharray="16 11" opacity="${W.fadeIn(t, t2).toFixed(3)}"/>`;
      s += Pyr.pill(t, t2 + 0.3, X, N.y + 178, `${h} cm`, 'red', 38);
      s += at('base', t1a + 1.2, `${Md.base} cm²`, 'brass', 0, 0, 50);
      s += at('front', t375, `${Md.tri} cm²`, 'sky', 0, -4, 38);
      ['right', 'back', 'left'].forEach(
        (n, i) =>
          (s += at(n, t3 + 0.4 + i * 0.3, `${Md.tri} cm²`, 'sky', n === 'left' ? -26 : 0, 0, 38)),
      );
      s += Pyr.card(1, 1110, 30, 770, 890);
      const x = 1150;
      const L = (tm, y, text, size, col = W.INK) => ink(t, tm, x, y, text, J(size, col));
      s += L(t1, 104, 'Step 1: the square base', 50, W.BRASS_D);
      s += L(t1a, 186, `${a} × ${a} = ${Md.base} cm²`, 66);
      s += L(t2, 280, 'Step 2: one triangle', 50, W.SKY_D);
      s +=
        L(t2a, 362, `½ × ${a} × ${h}`, 62) + ink(t, t375, x + 376, 362, `= ${Md.tri} cm²`, J(62));
      s += L(t3, 456, 'Step 3: four triangles', 50, W.SKY_D);
      s += L(t3a, 538, `4 × ${Md.tri} = ${Md.four} cm²`, 66);
      s += `<path d="M ${x} 572 H 1840" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, tAdd).toFixed(3)}"/>`;
      s += L(tSum, 644, `${Md.base} + ${Md.four}`, 62);
      s += L(tSA, 746, `= ${Md.total} cm²`, 98, W.GREEN_D);
      s += ink(t, tBag, x, 826, `1 bag: ${Bg.covers} cm²`, { ...J(56, W.INK2), out: tDiv - 0.1 });
      s += L(tDiv, 826, `${Md.total} ÷ ${Bg.covers} = ${Bg.need} bags`, 62, W.SKY_D);
      s += Pyr.bags(t, tEight, Bg.need, 1190, 910, 58, 84);
      return s;
    },
  });
})();
