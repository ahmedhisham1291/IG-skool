// Scene 2, the idea on the stage itself: the front and back never meet (parallel), so the stage is a
// trapezium; the height is perpendicular. A second stage, turned upside down, joins the first
// along the sloping sides: a parallelogram, the shape whose area is known.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Hall;
  const { stage: Sg } = D;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tLook = S.said('Look at the front'),
        tLong = S.said('Make them longer'),
        tNever = S.said('They never meet'),
        tSame = S.said('They are always'),
        tPar = S.said('We call them parallel'),
        tShape = S.said('A shape with four'),
        tOnePair = S.said('and one pair'),
        tName = S.said('is called a trapezium'),
        tH = S.said('And this is the height'),
        t4 = S.said('Four metres'),
        tRight = S.said('and makes a right'),
        tPerp = S.said('We say it is'),
        tNot = S.said('We do not know how'),
        tLast = S.said('But last time'),
        tBh = S.said('Base times height'),
        tCan = S.said('So can we make'),
        tYes = S.said('Yes. Take'),
        tTurn = S.said('Turn it upside'),
        tSlide = S.said('Slide it next'),
        tFit = S.said('The sloping sides'),
        tTwo = S.said('Two stages make'),
        tZia = S.said('When we have more'),
        tSay = S.said('we say trapezia'),
        tId = S.said('So two identical');
      const { a, b, h, lean } = Sg;
      const mv = K.ease.io(K.prog(t, tCan, 1.2)),
        push = K.ease.io(K.prog(t, tSlide, 1.5)),
        turn = K.ease.io(K.prog(t, tTurn, 1.3));
      const F = Hall.frame(495 - 395 * mv + 100 * push, 815, 72 - 3.4 * mv);
      let s = Hall.floor();
      // the two sides made longer, across the whole hall: always the same distance apart
      const kl = K.ease.io(K.prog(t, tLong, 1.6)),
        kOut = 1 - W.fadeIn(t, tH - 0.2, 0.4);
      if (kl > 0 && kOut > 0) {
        const line = (y, x0, x1) => {
          const p = F.X(x0) + (30 - F.X(x0)) * kl,
            q = F.X(x1) + (1890 - F.X(x1)) * kl;
          return `<path d="M ${p.toFixed(1)} ${F.Y(y)} H ${q.toFixed(1)}" stroke="${Hall.LIGHT}" stroke-width="9" stroke-dasharray="30 18"/>`;
        };
        let g = line(0, 0, b) + line(h, lean, lean + a);
        const ks = W.fadeIn(t, tSame);
        for (const x of [180, 1740])
          g += `<g opacity="${ks.toFixed(3)}"><path d="M ${x} ${F.Y(h) + 10} V ${F.Y(0) - 10}" stroke="#FFFFFF" stroke-width="7"/><path d="M ${x - 16} ${F.Y(h) + 34} L ${x} ${F.Y(h) + 8} L ${x + 16} ${F.Y(h) + 34} M ${x - 16} ${F.Y(0) - 34} L ${x} ${F.Y(0) - 8} L ${x + 16} ${F.Y(0) - 34}" fill="none" stroke="#FFFFFF" stroke-width="7"/>${HUD.pill(x, (F.Y(0) + F.Y(h)) / 2, 'same', 1, { size: 44 })}</g>`;
        s += `<g opacity="${kOut.toFixed(3)}">${g}</g>`;
      }
      s += Hall.poly(F, Hall.trap(a, b, h));
      if (t < tH)
        s +=
          Hall.seg(t, tLook, F, [0, 0], [b, 0]) +
          Hall.seg(t, tLook + 0.7, F, [lean, h], [lean + a, h]);
      s += Hall.label(t, tLook + 0.4, F.X(b / 2), F.Y(0), 'front', 'brass', 52, tH - 0.2);
      s += Hall.label(t, tLook + 1.1, F.X(b / 2), F.Y(h), 'back', 'sky', 52, tH - 0.2);
      if (t < tYes) {
        s += Hall.seg(t, tH, F, [lean, 0], [lean, h], { col: Hall.OUT, dash: '22 16', sw: 10 });
        s += Hall.right(t, tRight, F, lean, 0, { col: Hall.OUT, size: 44 });
      }
      s += Hall.label(t, t4, F.X(lean) + 105, F.Y(h / 2), `${h} m`, 'plain', 56, tYes - 0.2);
      const kc = W.fadeIn(t, tYes + 0.5, 0.5);
      if (kc > 0) s += Hall.copy(F, Sg, turn, push, { op: kc });
      if (t > tFit && t < tTwo) s += Hall.seg(t, tFit, F, [b, 0], [lean + a, h], { sw: 16 });
      s += Hall.pair(F, Sg, W.fadeIn(t, tTwo, 0.4));
      s += Hall.card(1, 400);
      const mid = (at, y, text, size, col = W.INK, out) =>
        ink(t, at, 960, y, text, { anchor: 'middle', ...J(size, col), out });
      const o1 = tShape - 0.2,
        o2 = tH - 0.2,
        o3 = tNot - 0.2,
        o4 = tYes - 0.2,
        o5 = tZia - 0.2;
      s += mid(0.3, 150, 'What is this shape?', 80, W.INK, tLong - 0.1);
      s += mid(tLong, 130, 'Make them longer and longer…', 66, W.INK2, tNever - 0.1);
      s += mid(tNever, 130, 'They never meet.', 78, W.INK, o1);
      s += mid(tPar, 262, 'parallel', 112, W.RED_D, o1);
      s += mid(tPar + 0.5, 366, 'always the same distance apart', 62, W.INK2, o1);
      s += mid(tShape, 130, '4 sides', 72, W.INK, o2);
      s += mid(tOnePair, 230, 'one pair of parallel sides', 72, W.INK, o2);
      s += mid(tName, 362, 'trapezium', 116, W.RED_D, o2);
      s += mid(tH, 130, 'the height', 72, W.INK2, o3);
      s += mid(tPerp, 262, 'perpendicular', 112, W.RED_D, o3);
      s += mid(tPerp + 0.6, 366, 'at a right angle', 62, W.INK2, o3);
      s += mid(tNot, 130, 'Area of a trapezium:  ?', 72, W.INK, tCan - 0.2);
      // last lesson's shape, small, with its rule
      const kp = W.fadeIn(t, tLast) * (1 - W.fadeIn(t, o4, 0.35));
      if (kp > 0) {
        const G = Hall.frame(330, 380, 34);
        s += `<g opacity="${kp.toFixed(3)}">${Hall.poly(
          G,
          [
            [0, 0],
            [9, 0],
            [12, 4.4],
            [3, 4.4],
          ],
          { fill: '#CDE8D4', stroke: W.INK, sw: 6 },
        )}</g>`;
        s += ink(t, tLast + 0.5, 850, 270, 'parallelogram', { ...J(72, W.GREEN_D), out: o4 });
        s += ink(t, tBh, 850, 366, 'base × height', { ...J(78, W.GREEN_D), out: o4 });
      }
      s += mid(tCan, 130, 'Can we make this out of the stage?', 72, W.INK, o4);
      s += mid(tYes, 140, '1.  A second stage, the same', 70, W.INK, o5);
      s += mid(tTurn, 246, '2.  Turn it upside down', 70, W.INK, o5);
      s += mid(tSlide, 352, '3.  Slide it to the first one', 70, W.INK, o5);
      s += mid(tZia, 130, 'one trapezium, two …', 66, W.INK2, tId - 0.2);
      s += mid(tSay, 262, 'trapezia', 116, W.RED_D, tId - 0.2);
      s += mid(tId, 170, '2 identical trapezia', 84, W.INK);
      s += mid(tId + 1.2, 310, '= 1 parallelogram', 104, W.GREEN_D);
      return s;
    },
  });
})();
