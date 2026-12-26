// Scene 2, the idea, on the playground from above: 1 m squares; a triangle is cut off the left end
// and slides to the right end; a rectangle 10 by 3 with the same area; area = base x height; the
// height is perpendicular, the sloping side is not.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Gd;
  const { court: Ct } = D;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tSq = S.said('Every small square'),
        tHard = S.said('Counting is hard'),
        tTry = S.said('So try this'),
        tCut = S.said('Cut a triangle'),
        tSlide = S.said('Slide it across'),
        tFit = S.said('It fits'),
        tRect = S.said('Now we have'),
        tSame = S.said('So the area is the same'),
        tLong = S.said('ten metres long'),
        tHigh = S.said('three metres high'),
        tThat = S.said('That is the base'),
        tSo = S.said('So the area of a'),
        tBh = S.said('base times height'),
        tLet = S.said('In letters'),
        tWarn = S.said('One warning'),
        tPerp = S.said('The height must'),
        tMeet = S.said('it meets the base'),
        tNot = S.said('The sloping side does not');
      const { b, h, lean } = Ct;
      const F = Gd.frame(120, 830, 120);
      let s = Gd.tarmac();
      const back = K.ease.io(K.prog(t, tThat, 1.4)); // the triangle goes home again
      const go = K.ease.io(K.prog(t, tSlide, 1.8)) * (1 - back);
      const cut = W.fadeIn(t, tCut, 0.5);
      s += Gd.poly(F, Gd.shape(b, h, lean), {
        fo: 0.12 + 0.88 * (1 - cut),
        op: 1,
        sw: cut ? 4 : 8,
        dash: cut ? '18 14' : null,
      });
      if (cut > 0) {
        // the part that stays, and the triangle that moves
        s += Gd.poly(F, [
          [lean, 0],
          [b, 0],
          [b + lean, h],
          [lean, h],
        ]);
        const d = b * go;
        s += Gd.poly(
          F,
          [
            [d, 0],
            [lean + d, 0],
            [lean + d, h],
          ],
          { fill: Gd.CUT },
        );
      }
      s += Gd.grid(F, 0, 0, b + lean, h, W.fadeIn(t, tSq - 0.3, 0.6));
      const kq = W.fadeIn(t, tSq + 0.3, 0.4) * (1 - W.fadeIn(t, tCut, 0.4));
      s += `<rect x="${F.X(7)}" y="${F.Y(2)}" width="120" height="120" fill="${Gd.LIGHT}" stroke="#FFFFFF" stroke-width="6" opacity="${kq.toFixed(3)}"/>`;
      s += `<g opacity="${kq.toFixed(3)}">${HUD.T(F.X(7.5), F.Y(1.5) + 14, '1 m²', { size: 44, fill: Gd.OUT })}</g>`;
      if (t < tCut) {
        const red = { col: '#FF8585', sw: 14 };
        s += Gd.seg(t, tHard + 0.6, F, [0, 0], [lean, h], red);
        s += Gd.seg(t, tHard + 0.6, F, [b, 0], [b + lean, h], red);
      }
      // the rectangle's outline and measures
      const kr = W.fadeIn(t, tRect, 0.4) * (1 - W.fadeIn(t, tThat, 0.3));
      if (kr > 0)
        s += `<rect x="${F.X(lean)}" y="${F.Y(h)}" width="${b * F.u}" height="${h * F.u}" fill="none" stroke="${Gd.LIGHT}" stroke-width="14" opacity="${kr.toFixed(3)}"/>`;
      if (t < tThat) {
        s += Gd.under(t, tLong, F, lean, lean + b, `${b} m`, { size: 56 });
        s += Gd.label(t, tHigh, F.X(lean) - 90, 650, `${h} m`, 'plain', 56);
      } else {
        s += Gd.under(t, tThat, F, 0, b, `base ${b} m`, { size: 56 });
        s += Gd.seg(t, tThat + 0.8, F, [lean, 0], [lean, h], { dash: '26 18' });
        s += Gd.label(t, tThat + 1, F.X(lean) + 200, 640, `height ${h} m`, 'plain', 56);
      }
      s += Gd.right(t, tMeet, F, lean, 0, { size: 52, sw: 11 });
      if (t > tNot) s += Gd.seg(t, tNot, F, [0, 0], [lean, h], { col: '#FF8585', sw: 16 });
      s += Gd.label(t, tNot + 0.3, 250, 560, 'sloping side ✗', 'red', 50);
      // the sky card: one idea at a time
      s += Gd.card(1, 380);
      const mid = (a, y, text, size, col, out) =>
        ink(t, a, 960, y, text, { anchor: 'middle', ...J(size, col), out });
      const o1 = tTry - 0.2,
        o2 = tRect - 0.2,
        o3 = tSo - 0.2;
      s += mid(0.3, 170, 'The shape from above', 84, W.INK, o1);
      s += mid(tSq, 290, '1 small square = 1 m²', 68, W.SKY_D, o1);
      s += mid(tCut, 160, '1.  Cut a triangle off the left end.', 68, W.INK, o2);
      s += mid(tSlide, 260, '2.  Slide it to the right end.', 68, W.INK, o2);
      s += mid(tFit, 355, 'It fits exactly.', 60, W.GREEN_D, o2);
      s += mid(tRect, 170, 'Parallelogram  →  rectangle', 84, W.INK, o3);
      s += mid(tSame, 300, 'The area is the same.', 72, W.GREEN_D, o3);
      s += mid(tSo, 122, 'Area of a parallelogram', 58, W.INK2);
      s += mid(tBh, 226, 'Area = base × height', 92, W.INK);
      s += mid(tLet, 344, 'A = b × h', 100, W.RED_D, tWarn + 1.6);
      s += mid(tWarn + 1.9, 344, 'perpendicular = at a right angle (90°)', 68, W.RED_D);
      return s;
    },
  });
})();
