// Scene 3, worked example on the board: a gift box, V = 240, 8 cm long, base 10 cm: area 240 / 8 = 30,
// then 5 x h = 30, h = 6 cm; and the check.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Beach;
  const { gift: Gf } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tV = S.said('Its volume is'),
        tL = S.said('It is eight'),
        tB = S.said('The base of the triangle'),
        tHow = S.said('How high is'),
        t1 = S.said('Step one'),
        tVl = S.said('Volume divided by length'),
        t30 = S.said('Two hundred and forty divided'),
        t2 = S.said('Step two'),
        tEq = S.said('A half, times ten, times h'),
        tFive = S.said('Half of ten'),
        tFh = S.said('So five times'),
        t6 = S.said('h is six'),
        tAns = S.said('The height is six'),
        tChk = S.said('Now check'),
        tC1 = S.said('A half, times', tChk),
        tC2 = S.said('Thirty times eight'),
        tGood = S.said('Good', tChk);
      const { b, h, l, area, volume } = Gf;
      let s = Board.board(t, { label: 'Worked example' });
      const F = Beach.frame(110, 780, 50);
      const lit = W.fadeIn(t, t1, 0.4);
      s += ink(t, 0.4, 100, 170, 'A gift box', J(58, W.INK2));
      s += Beach.prism(F, Beach.tri(b, h), 0, l, { front: '#F4B9C4', side: '#D9707C' });
      s += Beach.face(
        [
          F.P(b, 0, l * 0.42),
          F.P(b, 0, l * 0.58),
          F.P(b / 2, h, l * 0.58),
          F.P(b / 2, h, l * 0.42),
        ],
        '#FFE08A',
        { sw: 4 },
      );
      if (lit > 0)
        s += Beach.face(
          Beach.tri(b, h).map((p) => F.P(...p, 0)),
          '#FFE08A',
          { fo: 0.8 * lit },
        );
      const blue = { col: '#1C6FB7', sw: 9 };
      s += Beach.callout(
        t,
        tV,
        F,
        [b * 0.6, h * 0.8, l * 0.3],
        330,
        290,
        `V = ${volume} cm³`,
        'plain',
        58,
      );
      s += Beach.seg(t, tL, F, [b, 0, 0], [b, 0, l], blue);
      s += Beach.label(t, tL + 0.2, F, [b, 0, l / 2], 70, 60, `${l} cm`, 'plain', 56);
      s += Beach.seg(t, tB, F, [0, 0, 0], [b, 0, 0], blue);
      s += Beach.label(t, tB + 0.3, F, [b / 2, 0], 0, 58, `${b} cm`, 'plain', 56);
      s += Beach.seg(t, tHow, F, [b / 2, 0, 0], [b / 2, h, 0], {
        col: W.INK,
        sw: 8,
        dash: '20 14',
      });
      s += Beach.right(t, tHow + 0.4, F, b / 2, 0);
      s += Beach.label(t, tHow, F, [b / 2, h * 0.4], -92, 0, 'h = ?', 'red', 54, t6);
      s += Beach.label(t, t6, F, [b / 2, h * 0.4], -92, 0, `${h} cm`, 'green', 54);
      s += Beach.label(t, t30 + 1.5, F, [b / 2, h * 0.4], 104, 34, `${area} cm²`, 'brass', 44);
      const X = 1010;
      const L = (a, y, text, size = 66, col = W.INK, x = X) => ink(t, a, x, y, text, J(size, col));
      s += `<path d="M 960 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      s += L(t1, 120, 'Step 1: the area of the triangle', 50, W.INK2);
      s += L(tVl, 212, 'A = V ÷ l', 72);
      s += L(t30, 306, `A = ${volume} ÷ ${l} = ${area} cm²`, 72, W.BRASS_D);
      s += L(t2, 414, 'Step 2: use the triangle', 50, W.INK2);
      s += L(tEq, 506, `½ × ${b} × h = ${area}`, 72);
      s += L(tFh, 600, `${b / 2} × h = ${area}`, 72);
      s += L(t6, 716, `h = ${h} cm`, 104, W.GREEN_D);
      s += L(tFive, 600, `½ × ${b} = ${b / 2}`, 50, W.INK2, 1520);
      s += L(tC1, 830, `Check: ½ × ${b} × ${h} = ${area} cm²`, 56, W.INK2);
      s += L(tC2, 900, `${area} × ${l} = ${volume} cm³`, 56, W.INK2, 1188);
      s += L(tGood, 900, '✓', 64, W.GREEN_D, 1660);
      s += Board.kid(t, 'hana', P('present', 'happy', -20), {
        x: 860,
        y: 942,
        h: 210,
        a: 0.6,
        out: tL,
      });
      if (t > tAns && t < tChk)
        s += `<rect x="${X - 20}" y="626" width="440" height="122" rx="30" fill="none" stroke="${W.GREEN_D}" stroke-width="6"/>`;
      return s;
    },
  });
})();
