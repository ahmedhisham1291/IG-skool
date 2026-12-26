// Scene 7, summary on the board: cut and slide to a rectangle, A = b x h with the perpendicular
// height, and the four reminders; then the payoff on the playground: six pots did it, Youssef has four
// spare pots and blue shoes.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Gd;
  const { court: Ct, pot: Pt } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tCut = S.said('Cut off'),
        tSl = S.said('slide it across'),
        tRec = S.said('and a parallelogram'),
        tA = S.said('So the area is'),
        tR = S.said('Look for the right'),
        t1 = S.said('Do not use'),
        t2 = S.said('and do not halve'),
        t3 = S.said('Make the units'),
        t4 = S.said('And to find'),
        tSix = S.said('Six pots'),
        tBut = S.said('But Youssef'),
        tNow = S.said('So now there'),
        tShoe = S.said('and one very');
      const SW = tSix - 0.3;
      const { b, h, lean } = Ct;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        const F = Gd.frame(100, 440, 80);
        const go = b * K.ease.io(K.prog(t, tSl, tRec - tSl + 0.4));
        s += Gd.poly(F, Gd.shape(b, h, lean), {
          fill: '#EAF4FB',
          stroke: '#9FB2C8',
          sw: 4,
          dash: '14 11',
        });
        s += Gd.poly(
          F,
          [
            [lean, 0],
            [b, 0],
            [b + lean, h],
            [lean, h],
          ],
          { stroke: W.INK, sw: 5 },
        );
        s += Gd.poly(
          F,
          [
            [go, 0],
            [lean + go, 0],
            [lean + go, h],
          ],
          { fill: t > tCut ? Gd.CUT : Gd.PAINT, stroke: W.INK, sw: 5 },
        );
        s += Gd.right(t, tR, F, lean, 0, { col: W.INK, sw: 7, size: 36 });
        s += ink(t, tA + 0.8, F.X(lean) + 60, 335, 'h', J(76, '#FFFFFF'));
        s += ink(t, tA + 0.8, F.X(lean + b / 2), 512, 'b', J(76));
        s += ink(t, tA, 1300, 270, 'A = b × h', J(120, W.RED_D));
        s += ink(t, tR, 1300, 372, 'h: perpendicular', J(62, W.INK2));
        const tile = (x, y, a, end, l1, l2, col) => {
          const k = W.fadeIn(t, a, 0.4),
            on = t < end;
          return k <= 0
            ? ''
            : `<rect x="${x}" y="${y}" width="870" height="172" rx="26" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS : W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>` +
                ink(t, a, x + 40, y + 76, l1, J(60, col)) +
                ink(t, a + 0.4, x + 40, y + 144, l2, J(50, W.INK2));
        };
        s += tile(80, 546, t1, t2, '✗  the sloping side', 'It is not the height.', W.RED_D);
        s += tile(970, 546, t2, t3, '✗  a half', 'That is for a triangle.', W.RED_D);
        s += tile(80, 742, t3, t4, '✓  same units first', '35 mm = 3.5 cm', W.GREEN_D);
        s += tile(970, 742, t4, SW, '✓  missing length: divide', 'b = A ÷ h', W.GREEN_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      // the painted shape on the playground
      let a = Gd.school(t, 262) + Gd.ground(262);
      const F = Gd.frame(330, 650, 90);
      a += Gd.poly(F, Gd.shape(b, h, lean), { sw: 12 });
      a += HUD.T(F.X(7), F.Y(1.5) + 36, `${Ct.area} m²`, { size: 110, fill: '#FFFFFF' });
      a += HUD.timedPill(t, 960, 110, `${Pt.need} pots did the job`, tSix, {
        size: 66,
        tone: 'green',
        out: tNow - 0.2,
      });
      a += HUD.timedPill(t, 960, 110, `${Pt.wrong} − ${Pt.need} = ${Pt.spare} spare pots`, tNow, {
        size: 66,
        tone: 'dark',
      });
      a += Gd.pots(t, tBut, Pt.spare, 1130, 925, 120, 140, 0.15);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 940, h: 240, a: SW });
      a += kid('yassin', 330, [
        [0, P('celebrate', 'happy', 15)],
        [tBut, P('stand', 'listening', 30)],
        [tShoe, P('stand', 'laughing', 30)],
      ]);
      a += kid('hadeer', 620, [
        [0, P('thumbsUp', 'happy', 15)],
        [tBut, P('present', 'explaining', 30)],
        [tShoe, P('stand', 'laughing', 30)],
      ]);
      // Youssef, with paint on his shoes
      const sh = Cast.get('youssef').outfit.shoes,
        own = sh.color;
      if (t > tShoe) sh.color = '#2F8FD8';
      if (t > tShoe)
        a += `<ellipse cx="930" cy="934" rx="${(110 * K.fade(t, tShoe, 0.6)).toFixed(1)}" ry="14" fill="${Gd.PAINT}"/>`;
      a += kid('youssef', 930, [
        [0, P('stand', 'happy', 15)],
        [tBut, P('shrug', 'worried', 20)],
        [tShoe, P('oops', 'oops', 10)],
      ]);
      sh.color = own;
      return s + `<g opacity="${k.toFixed(3)}">${a}</g>`;
    },
  });
})();
