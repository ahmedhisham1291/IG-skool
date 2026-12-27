// Scene 2, the idea: two boats make a parallelogram 13 m by 2 m, and we want half of it. Half the
// length, half the height, or half the whole area: 13 m2 every time. Take the half once.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Hall;
  const { boat: Bt } = D;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tTwo = S.said('Two identical'),
        t13 = S.said('Five plus eight'),
        t2 = S.said('And it is two'),
        tHalf = S.said('We want half'),
        m1 = S.said('Mahmoud cuts'),
        m2 = S.said('Six point five'),
        a1 = S.said('Aya cuts'),
        a2 = S.said('One times'),
        e1 = S.said('Eslam finds'),
        e2 = S.said('Thirteen times two'),
        e3 = S.said('Then he takes'),
        e4 = S.said('Thirteen again'),
        tWays = S.said('Three ways'),
        tSq = S.said('Thirteen square'),
        tAll = S.said('So they are all'),
        tAny = S.said('You can take'),
        tOnce = S.said('But only take');
      const { a, b, h, lean, sum, half, halfH, all, area } = Bt;
      const F = Hall.frame(330, 805, 109);
      let s = Hall.floor();
      s += Hall.boat(F, Bt, { plain: true });
      const push = K.ease.io(K.prog(t, tTwo, 1.4));
      s += Hall.copy(F, Bt, 1, push, { op: W.fadeIn(t, 0.6, 0.5), stroke: Hall.OUT });
      s += Hall.pair(F, Bt, W.fadeIn(t, tTwo + 1.5, 0.4));
      // the three cuts: the half that each one keeps
      const cut = (at, out, pts, col) => {
        const k = W.fadeIn(t, at, 0.5) * (1 - W.fadeIn(t, out, 0.3));
        return k <= 0
          ? ''
          : Hall.poly(F, pts, { fill: col, fo: 0.8, stroke: '#FFFFFF', sw: 10, op: k });
      };
      const up = (y) => (lean * y) / h;
      s += cut(
        m1 + 0.8,
        a1 - 0.1,
        [
          [0, 0],
          [half, 0],
          [half + lean, h],
          [lean, h],
        ],
        '#4DA3E0',
      );
      s += cut(
        a1 + 0.8,
        e1 - 0.1,
        [
          [0, 0],
          [sum, 0],
          [sum + up(halfH), halfH],
          [up(halfH), halfH],
        ],
        '#D9A441',
      );
      s += cut(
        e3,
        tAny + 60,
        [
          [0, 0],
          [b, 0],
          [lean + a, h],
          [lean, h],
        ],
        '#3FA37C',
      );
      const show = (at, out, x, y, text, tone) => Hall.label(t, at, x, y, text, tone, 58, out);
      const yB = F.Y(0) + 6,
        mid = F.Y(h / 2);
      s += show(t13 + 1, m1 + 0.6, F.X(sum / 2), yB, `${b} + ${a} = ${sum} m`, 'plain');
      s += show(t2, a1 + 0.6, F.X(-0.2), mid, `${h} m`, 'plain');
      s += show(m1 + 0.9, a1 - 0.1, F.X(half / 2), yB, `${half} m`, 'sky');
      s += show(a1 + 0.3, e1 - 0.1, F.X(sum / 2), yB, `${sum} m`, 'plain');
      s += show(a1 + 1, e1 - 0.1, F.X(-0.2), F.Y(halfH / 2) - 4, `${halfH} m`, 'brass');
      s +=
        show(e1, e3 - 0.1, F.X(sum / 2), yB, `${sum} m`, 'plain') +
        show(e1, e3 - 0.1, F.X(-0.2), mid, `${h} m`, 'plain');
      s += show(e2 + 1, e3 - 0.1, F.X(5.75), mid, `${all} m²`, 'plain');
      s += show(e4, tAny + 60, F.X(2.5), mid, `${area} m²`, 'green');
      s += Hall.card(1, 400);
      const L = (at, x, y, text, size, col = W.INK, out) =>
        ink(t, at, x, y, text, { ...J(size, col), out });
      const o1 = m1 - 0.2,
        o2 = tAny - 0.2;
      s += L(0.3, 120, 140, 'Two identical trapezia = one parallelogram', 66, W.INK2, o1);
      s += L(t13, 120, 250, `length ${sum} m,  height ${h} m`, 72, W.INK, o1);
      s += L(tHalf, 120, 360, 'We want half of it.', 72, W.RED_D, o1);
      s +=
        L(m1, 120, 130, 'half the length', 58, W.SKY_D, o2) +
        L(m2, 760, 130, `${half} × ${h} = ${area} m²`, 70, W.INK, o2);
      s +=
        L(a1, 120, 240, 'half the height', 58, W.BRASS_D, o2) +
        L(a2, 760, 240, `${sum} × ${halfH} = ${area} m²`, 70, W.INK, o2);
      s +=
        L(e1, 120, 350, 'all, then half', 58, W.GREEN_D, o2) +
        L(e2, 760, 350, `${sum} × ${h} = ${all} m²`, 70, W.INK, o2);
      s +=
        L(e3, 1290, 350, `½ × ${all}`, 70, W.INK, o2) +
        L(e4, 1545, 350, `= ${area} m²`, 70, W.INK, o2);
      s += L(tAll, 1400, 190, 'All right!  ✓', 74, W.GREEN_D, o2);
      s += ink(t, tAny, 960, 180, 'Take the half at any step.', {
        anchor: 'middle',
        ...J(92, W.GREEN_D),
      });
      s += ink(t, tOnce, 960, 330, 'But only once.', { anchor: 'middle', ...J(92, W.RED_D) });
      const kid = (id, at, out) =>
        Board.kid(t, id, P('present', 'explaining', -20), { x: 1790, y: 944, h: 190, a: at, out });
      s += kid('mahmoud', m1, a1 - 0.2) + kid('aya', a1, e1 - 0.2) + kid('eslam', e1, tWays);
      s += Hall.label(t, tSq, 960, 905, `${area} m² each time`, 'green', 56, tAny - 0.2);
      return s;
    },
  });
})();
