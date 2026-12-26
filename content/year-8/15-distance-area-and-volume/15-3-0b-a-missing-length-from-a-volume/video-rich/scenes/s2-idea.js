// Scene 2, the idea, on the beach: V = area x length; 9 litres = 9000 cm3; the triangle is 150 cm2, so
// every centimetre of wall uses 150 cm3; 9000 / 150 = 60. The wall grows as the sand is used.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Beach;
  const { wall: Wl } = D;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tV = S.said('The volume of a prism'),
        t1 = S.said('First, the volume'),
        tL1 = S.said('One litre'),
        tL9 = S.said('So nine litres'),
        t2 = S.said('Next, the area'),
        tA = S.said('A half, times'),
        tA150 = S.said('is one hundred and fifty square'),
        tEach = S.said('So every centimetre'),
        tMany = S.said('How many centimetres'),
        tSee = S.said('See how many'),
        tDiv = S.said('Nine thousand divided'),
        tIs = S.said('is sixty', tDiv),
        t60 = S.said('The wall is sixty'),
        tRule = S.said('So to find');
      const { b, h, l, area, volume } = Wl;
      const F = Beach.frame(90, 800, 15.6);
      let s = Beach.land(t, 400);
      const grow = K.ease.io(K.prog(t, tSee, tIs + 0.3 - tSee));
      const len = 1 + (l - 1) * grow;
      s += Beach.wall(F, b, h, l, { op: 0.35 * (1 - W.fadeIn(t, tEach, 0.4)), fo: 0.5 });
      if (t > tEach) {
        s += Beach.wall(F, b, h, len, {});
        // a mark every 10 cm on the finished part
        for (let z = 10; z < len; z += 10)
          s += Beach.seg(9, 0, F, [b, 0, z], [b / 2, h, z], { col: '#8E642E', sw: 4 });
      }
      // the first slice, to scale: 1 cm of the length, with ticks for its thickness
      if (t > tEach) {
        const k1 = W.fadeIn(t, tEach, 0.4);
        s += Beach.wall(F, b, h, 1, { front: '#FFE08A', side: '#0E7A5B', op: k1 });
        const [p, q] = [F.P(b, 0, 0), F.P(b, 0, 1)];
        const kt = k1 * (1 - W.fadeIn(t, tSee, 0.3));
        s += `<path d="M ${p[0]} ${p[1] + 6} l 12 26 M ${q[0]} ${q[1] + 6} l 12 26" stroke="${Beach.OUT}" stroke-width="5" opacity="${kt.toFixed(3)}"/>`;
      }
      const lit = W.fadeIn(t, t2, 0.4);
      s += Beach.face(
        Beach.tri(b, h).map((p) => F.P(...p, 0)),
        t > tEach ? '#FFE08A' : '#E3B76E',
        { fo: lit },
      );
      s += Beach.label(t, t2 + 0.6, F, [b / 2, 0], 0, 50, `${b} cm`, 'plain', 54);
      if (t > t2)
        s += Beach.seg(t, t2 + 0.8, F, [b / 2, 0, 0], [b / 2, h, 0], {
          col: Beach.OUT,
          dash: '20 14',
          sw: 8,
        });
      s += Beach.right(t, t2 + 1.2, F, b / 2, 0);
      s += Beach.label(t, t2 + 1, F, [b / 2, h * 0.42], 82, 0, `${h} cm`, 'plain', 48, tA150 - 0.1);
      // the area sits on the triangle; the volume points at the first slice, 1 cm thick, in green
      s += Beach.label(t, tA150, F, [b / 2, h * 0.3], 0, 0, `${area} cm²`, 'brass', 46);
      s += Beach.callout(
        t,
        tEach + 0.5,
        F,
        [b / 2 + 0.6, h * 0.94, 0.6],
        244,
        428,
        `1 cm slice: ${area} cm³`,
        'green',
        42,
      );
      s += Beach.label(t, tEach + 1, F, [b, 0, 0], 62, 62, '1 cm', 'plain', 46, tSee);
      if (t > tSee && t < t60 - 0.05) {
        const [x, y] = F.P(b, 0, len / 2);
        s += HUD.pill(x + 90, y + 56, `${Math.floor(len)} cm`, 1, { size: 54 });
      }
      s += Beach.label(t, t60, F, [b, 0, l / 2], 90, 56, `${l} cm`, 'green', 64);
      s += HUD.timedPill(t, 540, 90, 'Cross-section: the shape of every slice', tV + 1.4, {
        size: 44,
        tone: 'dark',
        out: tEach - 0.2,
      });
      s += Beach.card(1);
      const x = 1130;
      const L = (a, y, text, size, col = W.INK, out) =>
        ink(t, a, x, y, text, { ...J(size, col), out });
      const out = tRule + 1.9;
      s += L(tV, 116, 'V = area × length', 72, W.INK, out);
      s += L(t1, 214, 'Volume', 52, W.INK2, out);
      s += ink(t, tL1, 1350, 214, '1 litre = 1000 cm³', { ...J(50, W.BRASS_D), out });
      s += L(tL9, 300, `${Wl.litres} litres = ${volume} cm³`, 68, W.INK, out);
      s += L(t2, 400, 'Area of the triangle', 52, W.INK2, out);
      s += L(tA, 490, `½ × ${b} × ${h} = ${area} cm²`, 64, W.INK, out);
      s += L(tEach, 600, `1 cm of wall: ${area} cm³ of sand`, 48, W.GREEN_D, out);
      s += L(tMany, 700, 'How many centimetres?', 56, W.INK2, out);
      s += L(tDiv, 820, `${volume} ÷ ${area}`, 70, W.GREEN_D, out);
      s += ink(t, tIs, x + 402, 820, `= ${l} cm`, { ...J(70, W.GREEN_D), out });
      s += L(out + 0.3, 170, 'To find the length:', 68, W.INK2);
      s += L(out + 0.6, 330, 'divide', 100, W.RED_D);
      s += L(out + 1.2, 480, 'l = V ÷ A', 132, W.RED_D);
      s +=
        L(out + 1.2, 620, 'volume ÷ area of', 60, W.INK2) +
        L(out + 1.2, 690, 'the cross-section', 60, W.INK2);
      s += L(out + 1.8, 830, `${volume} ÷ ${area} = ${l} cm`, 68, W.GREEN_D);
      return s;
    },
  });
})();
