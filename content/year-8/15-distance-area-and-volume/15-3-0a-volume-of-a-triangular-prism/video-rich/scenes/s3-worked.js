// Scene 3, worked example in two steps on the tent: the area of the triangle with its perpendicular
// height (the sloping 2.5 m not needed), then times the length: 12 cubic metres, 4 people.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Camp;
  const { tent: Tn } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const t1 = S.said('Step one'),
        tB = S.said('The base is three'),
        tH = S.said('The height is two'),
        tR = S.said('It meets the base'),
        tSl = S.said('The sloping side'),
        tNo = S.said('We do not need'),
        tA = S.said('A half, times'),
        t2 = S.said('Step two'),
        tM = S.said('Three times four'),
        tV = S.said('The volume is'),
        tE = S.said('Each person'),
        tD = S.said('Twelve divided'),
        tP = S.said('So the tent is');
      const { b, h, l, area, volume, slope } = Tn;
      const F = Camp.frame(90, 800, 170);
      let s = Camp.land(t, 400);
      const lit = W.fadeIn(t, t1, 0.4) * (1 - W.fadeIn(t, t2, 0.4)),
        full = W.fadeIn(t, tV, 0.5);
      s += Camp.tent(F, Tn, full > 0 ? { front: '#BFE8D2', side: '#7CC9A2' } : {});
      if (lit > 0)
        s += Camp.face(
          Camp.tri(b, h).map((p) => F.P(...p, 0)),
          Camp.LIGHT,
          { fo: 0.8 * lit, sw: 6 },
        );
      s += Camp.seg(t, tB, F, [0, 0, 0], [b, 0, 0], { col: '#1C6FB7' });
      s += Camp.label(t, tB + 0.2, F, [b / 2, 0], 0, 48, `${b} m`, 'plain', 54);
      s += Camp.seg(t, tH, F, [b / 2, 0, 0], [b / 2, h, 0], {
        col: Camp.OUT,
        dash: '22 16',
        sw: 9,
      });
      s += Camp.right(t, tR, F, b / 2, 0);
      s += Camp.label(t, tH + 0.2, F, [b / 2, h * 0.36], 78, 0, `${h} m`, 'plain', 54);
      s += Camp.label(t, tSl, F, [b / 4, h / 2], -58, -44, `${slope} m`, 'plain', 50, tNo);
      s += Camp.label(t, tNo, F, [b / 4, h / 2], -40, -60, `${slope} m  ✗`, 'red', 50);
      s += Camp.seg(t, t2, F, [b, 0, 0], [b, 0, l], { col: '#1C6FB7' });
      s += Camp.label(t, t2 + 0.4, F, [b, 0, l / 2], 84, 56, `${l} m`, 'plain', 54);
      s += Camp.callout(
        t,
        tV,
        F,
        [b * 0.62, h * 0.76, l * 0.45],
        330,
        250,
        `V = ${volume} m³`,
        'green',
        70,
      );
      s += Camp.card(1);
      const x = 1130;
      const L = (a, y, text, size, col = W.INK) => ink(t, a, x, y, text, J(size, col));
      s += L(t1, 120, 'Step 1: area of the triangle', 54, W.INK2);
      s += L(tB, 214, `A = ½ × b × h`, 70);
      s += L(tA, 316, `A = ½ × ${b} × ${h} = ${area} m²`, 70, W.BRASS_D);
      s += `<path d="M ${x} 366 H 1830" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, t2).toFixed(3)}"/>`;
      s += L(t2, 440, 'Step 2: times the length', 54, W.INK2);
      s += L(tM, 540, `V = ${area} × ${l}`, 78);
      s += L(tV, 650, `V = ${volume} m³`, 104, W.GREEN_D);
      s += `<path d="M ${x} 696 H 1830" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, tE).toFixed(3)}"/>`;
      s += L(tD, 782, `${volume} ÷ ${Tn.each} = ${Tn.people} people`, 72, W.SKY_D);
      s += ink(t, tE, x, 782, `1 person: ${Tn.each} m³`, { ...J(60, W.INK2), out: tD - 0.1 });
      s += Camp.people(t, tP, Tn.people, 1190, 896, { gap: 90, size: 1 });
      return s;
    },
  });
})();
